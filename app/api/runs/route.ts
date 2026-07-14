/**
 * GET /api/runs — list runs with filtering, search, aggregates, and alerts.
 *
 * Query params: q, agent, task, status, since, until (epoch ms),
 * spikeMultiple (cost-spike threshold). Returns the filtered runs (metadata
 * only — spans stripped for payload size), plus aggregates and alerts computed
 * over the SAME filtered set so the dashboard numbers always match the view.
 */
import { NextResponse } from "next/server";
import { OBS_ENABLED, obsDisabled } from "@/lib/obs/enabled";
import { getRuns } from "@/lib/obs/store";
import { aggregate, computeAlerts, filterRuns, searchSpans, type RunFilter } from "@/lib/obs/query";
import type { Status } from "@/lib/obs/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!OBS_ENABLED) return obsDisabled();
  const url = new URL(req.url);
  const p = url.searchParams;
  const num = (k: string) => (p.get(k) != null ? Number(p.get(k)) : undefined);

  const filter: RunFilter = {
    q: p.get("q") ?? undefined,
    agent: p.get("agent") ?? undefined,
    task: p.get("task") ?? undefined,
    status: (p.get("status") as Status) ?? undefined,
    since: num("since"),
    until: num("until"),
  };

  const all = await getRuns();
  const runs = filterRuns(all, filter);
  const spikeMultiple = num("spikeMultiple");

  // metadata-only view rows (drop spans for list payload)
  const rows = runs.map(({ spans, ...meta }) => ({ ...meta, spanCount: spans.length }));

  return NextResponse.json({
    total: all.length,
    count: runs.length,
    filter,
    runs: rows,
    aggregates: aggregate(runs),
    alerts: computeAlerts(all, spikeMultiple ? { costSpikeMultiple: spikeMultiple } : {}),
    matches: filter.q ? searchSpans(runs, filter.q, 20) : [],
  });
}
