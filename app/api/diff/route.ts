/**
 * GET /api/diff?a=<runId>&b=<runId> — align two runs step-by-step and report
 * where they diverged, with per-step cost/token deltas.
 */
import { NextResponse } from "next/server";
import { OBS_ENABLED, obsDisabled } from "@/lib/obs/enabled";
import { getRun } from "@/lib/obs/store";
import { diffRuns } from "@/lib/obs/query";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!OBS_ENABLED) return obsDisabled();
  const p = new URL(req.url).searchParams;
  const aId = p.get("a");
  const bId = p.get("b");
  if (!aId || !bId) return NextResponse.json({ error: "provide ?a= and ?b= run ids" }, { status: 400 });

  const [a, b] = await Promise.all([getRun(aId), getRun(bId)]);
  if (!a) return NextResponse.json({ error: `run ${aId} not found` }, { status: 404 });
  if (!b) return NextResponse.json({ error: `run ${bId} not found` }, { status: 404 });

  return NextResponse.json(diffRuns(a, b));
}
