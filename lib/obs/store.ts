/**
 * Server-only run store.
 *
 * Runs come from two places, merged by id (ingested wins):
 *   1. SEED_RUNS — authentic historical deliberations committed with the repo.
 *   2. data/obs/ingested/<runId>.json — runs POSTed live to /api/traces by the
 *      agent runtime's observability plugin.
 *
 * This keeps the surface real (the endpoint actually persists what agents emit)
 * while guaranteeing the mentor always has past runs to open, with no database
 * to stand up.
 *
 * Server-only: imported exclusively from route handlers and server components
 * (it touches the filesystem). Never import this from a "use client" module.
 */
import { promises as fs } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import type { Run } from "./types";
import { normalizeRun } from "./query";
import { SEED_RUNS } from "./seed";

const INGEST_DIR = path.join(process.cwd(), "data", "obs", "ingested");

async function readIngested(): Promise<Run[]> {
  let files: string[];
  try {
    files = await fs.readdir(INGEST_DIR);
  } catch {
    return []; // dir doesn't exist yet — no live runs
  }
  const runs: Run[] = [];
  for (const f of files) {
    if (!f.endsWith(".json")) continue;
    try {
      const raw = await fs.readFile(path.join(INGEST_DIR, f), "utf8");
      runs.push(normalizeRun(JSON.parse(raw) as Run));
    } catch {
      // skip a corrupt file rather than fail the whole listing
    }
  }
  return runs;
}

/** All runs, newest first. */
export async function getRuns(): Promise<Run[]> {
  const ingested = await readIngested();
  const byId = new Map<string, Run>();
  for (const r of SEED_RUNS) byId.set(r.id, r);
  for (const r of ingested) byId.set(r.id, r); // ingested overrides seed
  return [...byId.values()].sort((a, b) => b.startedAt - a.startedAt);
}

export async function getRun(id: string): Promise<Run | null> {
  const runs = await getRuns();
  return runs.find((r) => r.id === id) ?? null;
}

/**
 * Accept an emitted run bundle. The body may carry full rollups or just spans;
 * either way we normalize and persist it. Returns the stored run.
 */
export async function ingestRun(input: Run): Promise<Run> {
  if (!input?.id || !Array.isArray(input.spans)) {
    throw new Error("ingest: body must include an `id` and a `spans` array");
  }
  const run = normalizeRun(input);
  await fs.mkdir(INGEST_DIR, { recursive: true });
  const safeId = run.id.replace(/[^a-zA-Z0-9_.-]/g, "_");
  const dest = path.join(INGEST_DIR, `${safeId}.json`);

  // Monotonic upsert: an emitter may POST the same run more than once (e.g. a
  // multi-session deliberation flushed by each agent as it finishes), and those
  // POSTs can arrive out of order. Runs only ever grow, so refuse to let an
  // older/smaller snapshot clobber a more complete one.
  try {
    const existing = JSON.parse(await fs.readFile(dest, "utf8")) as Run;
    const staler =
      existing.spanCount > run.spanCount ||
      (existing.spanCount === run.spanCount && existing.endedAt > run.endedAt);
    if (staler) return existing;
  } catch {
    // no existing run — first write
  }

  // Atomic write: temp file + rename so concurrent writers never interleave.
  const tmp = path.join(INGEST_DIR, `.${safeId}.${randomUUID()}.tmp`);
  await fs.writeFile(tmp, JSON.stringify(run, null, 2), "utf8");
  await fs.rename(tmp, dest);
  return run;
}
