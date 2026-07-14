/**
 * GET /api/runs/[id] — one full run: all spans, per-agent rollups, and the
 * handoff edges (who called whom). This is what a "pull up a specific run"
 * deep-link resolves to.
 */
import { NextResponse } from "next/server";
import { OBS_ENABLED, obsDisabled } from "@/lib/obs/enabled";
import { getRun } from "@/lib/obs/store";
import { handoffEdges, rollupByAgent } from "@/lib/obs/query";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!OBS_ENABLED) return obsDisabled();
  const { id } = await ctx.params;
  const run = await getRun(id);
  if (!run) return NextResponse.json({ error: `run ${id} not found` }, { status: 404 });
  return NextResponse.json({
    run,
    agents: rollupByAgent(run),
    handoffs: handoffEdges(run),
  });
}
