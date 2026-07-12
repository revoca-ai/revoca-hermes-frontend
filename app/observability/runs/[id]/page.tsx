import Link from "next/link";
import { notFound } from "next/navigation";
import { getRun, getRuns } from "@/lib/obs/store";
import RunDetail from "../../_components/RunDetail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = await getRun(id);
  if (!run) notFound();

  // sibling runs of the same task, for the "diff against" picker
  const siblings = (await getRuns())
    .filter((r) => r.id !== run.id && r.task === run.task)
    .map((r) => ({ id: r.id, title: r.title, status: r.status, startedAt: r.startedAt }));

  return (
    <div>
      <Link
        href="/observability"
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-body transition-colors hover:text-ink"
      >
        ← All runs
      </Link>
      <RunDetail run={run} siblings={siblings} now={Date.now()} />
    </div>
  );
}
