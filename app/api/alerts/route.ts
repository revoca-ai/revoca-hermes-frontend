/**
 * GET /api/alerts — active alerts across all runs: failures and cost spikes
 * (a run whose cost exceeds its task baseline by `spikeMultiple`×, default 3).
 * This is the feed a pager / Slack alert would consume.
 */
import { NextResponse } from "next/server";
import { OBS_ENABLED, obsDisabled } from "@/lib/obs/enabled";
import { getRuns } from "@/lib/obs/store";
import { computeAlerts } from "@/lib/obs/query";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!OBS_ENABLED) return obsDisabled();
  const p = new URL(req.url).searchParams;
  const mult = p.get("spikeMultiple") ? Number(p.get("spikeMultiple")) : undefined;
  const runs = await getRuns();
  const alerts = computeAlerts(runs, mult ? { costSpikeMultiple: mult } : {});
  return NextResponse.json({ count: alerts.length, alerts });
}
