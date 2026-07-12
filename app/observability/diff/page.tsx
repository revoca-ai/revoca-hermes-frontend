import { getRun, getRuns } from "@/lib/obs/store";
import { diffRuns } from "@/lib/obs/query";
import DiffView from "../_components/DiffView";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function DiffPage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const { a, b } = await searchParams;
  const all = await getRuns();
  const options = all.map((r) => ({
    id: r.id,
    title: r.title,
    task: r.task,
    status: r.status,
    startedAt: r.startedAt,
    costUsd: r.costUsd,
  }));

  let diff = null;
  if (a && b) {
    const [ra, rb] = await Promise.all([getRun(a), getRun(b)]);
    if (ra && rb) diff = diffRuns(ra, rb);
  }

  return <DiffView options={options} aId={a ?? ""} bId={b ?? ""} diff={diff} />;
}
