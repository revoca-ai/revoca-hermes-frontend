/**
 * POST /api/traces — the ingestion endpoint.
 *
 * The agent runtime's observability plugin POSTs a run bundle here when a run
 * finishes (or streams updates). The body is a Run: an `id`, run metadata, and a
 * `spans[]` array (parent-linked, with gen_ai token/model attributes). Rollups
 * are optional — the server recomputes cost/tokens/status if omitted.
 *
 * Accepts a single run object or `{ runs: Run[] }` for batch replay.
 *
 * GET /api/traces — a tiny liveness/echo endpoint documenting the contract.
 */
import { NextResponse } from "next/server";
import { OBS_ENABLED, obsDisabled } from "@/lib/obs/enabled";
import { ingestRun } from "@/lib/obs/store";
import type { Run } from "@/lib/obs/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!OBS_ENABLED) return obsDisabled();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const runs: Run[] = Array.isArray((body as { runs?: Run[] })?.runs)
    ? (body as { runs: Run[] }).runs
    : [body as Run];

  const stored: { id: string; spanCount: number; costUsd: number }[] = [];
  try {
    for (const r of runs) {
      const saved = await ingestRun(r);
      stored.push({ id: saved.id, spanCount: saved.spanCount, costUsd: saved.costUsd });
    }
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, ingested: stored.length, runs: stored }, { status: 202 });
}

export async function GET() {
  if (!OBS_ENABLED) return obsDisabled();
  return NextResponse.json({
    endpoint: "/api/traces",
    method: "POST",
    contentType: "application/json",
    body: "a Run object { id, title, task, spans: Span[] } or { runs: Run[] }",
    note: "spans are parent-linked; token/cost rollups are recomputed if omitted",
  });
}
