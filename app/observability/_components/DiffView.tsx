"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import type { DiffRow, RunDiff, Span, Status } from "@/lib/obs/types";
import { fmtDuration, fmtTokens, fmtUsd, fmtUsdDelta, payloadToText } from "@/lib/obs/format";
import { agentColor, KindIcon, Metric, Pill, StatusDot } from "./ui";

interface Opt {
  id: string;
  title: string;
  task: string;
  status: Status;
  startedAt: number;
  costUsd: number;
}

const SELECT_CLS =
  "w-full rounded-lg border border-line bg-panel px-3 py-2 text-[13px] text-ink outline-none focus:border-line-strong";

export default function DiffView({
  options,
  aId,
  bId,
  diff,
}: {
  options: Opt[];
  aId: string;
  bId: string;
  diff: RunDiff | null;
}) {
  const router = useRouter();
  const nav = (a: string, b: string) => router.push(`/observability/diff?a=${a}&b=${b}`);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/observability" className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-body transition-colors hover:text-ink">
          ← All runs
        </Link>
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">Compare two runs</h1>
        <p className="mt-1 text-[14px] text-body">
          Align two runs step by step to pinpoint exactly where behavior diverged — the step whose
          output, status, or cost changed.
        </p>
      </div>

      {/* pickers */}
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <label className="block">
          <span className="mb-1 block font-mono text-[11px] uppercase tracking-[0.12em] text-faint">run A · baseline</span>
          <select className={SELECT_CLS} value={aId} onChange={(e) => nav(e.target.value, bId)}>
            <option value="">Select run A…</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.status === "error" ? "✗ " : "✓ "}
                {o.title}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => nav(bId, aId)}
          disabled={!aId || !bId}
          className="mb-0.5 rounded-lg border border-line px-3 py-2 text-[13px] text-body transition-colors hover:text-ink disabled:opacity-40"
          title="Swap A and B"
        >
          ⇄
        </button>
        <label className="block">
          <span className="mb-1 block font-mono text-[11px] uppercase tracking-[0.12em] text-faint">run B · candidate</span>
          <select className={SELECT_CLS} value={bId} onChange={(e) => nav(aId, e.target.value)}>
            <option value="">Select run B…</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.status === "error" ? "✗ " : "✓ "}
                {o.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!diff && (
        <div className="rounded-xl border border-line bg-panel px-4 py-10 text-center text-[13px] text-faint">
          Pick two runs to compare. Tip: diff a passing run against a failing one to find the
          regression.
        </div>
      )}

      {diff && <DiffBody diff={diff} />}
    </div>
  );
}

function DiffBody({ diff }: { diff: RunDiff }) {
  const { a, b, rows, divergenceIndex } = diff;
  const [openRows, setOpenRows] = useState<Set<string>>(
    () => new Set(divergenceIndex >= 0 ? [rows[divergenceIndex].key] : []),
  );
  const toggle = (k: string) =>
    setOpenRows((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const changedCount = rows.filter((r) => r.changed).length;
  const divergence = divergenceIndex >= 0 ? rows[divergenceIndex] : null;

  return (
    <div className="flex flex-col gap-4">
      {/* headline */}
      <div className="grid gap-3 md:grid-cols-4">
        <Metric label="Status A → B" value={
          <span className="flex items-center gap-2 text-[16px]">
            <StatusDot status={a.status} /> {a.status}
            <span className="text-faint">→</span>
            <StatusDot status={b.status} /> {b.status}
          </span>
        } />
        <Metric label="Cost Δ" value={fmtUsdDelta(diff.costDeltaUsd)} accent={diff.costDeltaUsd > 0 ? "#e5786d" : "#6fcf97"} sub={`${fmtUsd(a.costUsd)} → ${fmtUsd(b.costUsd)}`} />
        <Metric label="Token Δ" value={`${diff.tokenDelta >= 0 ? "+" : ""}${fmtTokens(diff.tokenDelta)}`} sub={`${fmtTokens(a.tokens.total)} → ${fmtTokens(b.tokens.total)}`} />
        <Metric label="Steps changed" value={`${changedCount} / ${rows.length}`} accent={changedCount ? "#f5c73d" : undefined} />
      </div>

      {/* divergence callout */}
      {divergence ? (
        <div className="rounded-xl border border-[#e5786d44] bg-[#e5786d0a] px-4 py-3">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#e5786d]">
            ⚑ first divergence · step {divergenceIndex + 1}
          </span>
          <p className="mt-1 text-[13px] text-body">
            <span className="font-medium text-ink">
              {divergence.agent ? `${divergence.agent} · ` : ""}
              {divergence.label}
            </span>{" "}
            differs ({divergence.changes.join(", ")}). Everything before this step matched — this is
            where the runs split.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[#6fcf9744] bg-[#6fcf970a] px-4 py-3 text-[13px] text-body">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6fcf97]">✓ no behavioral divergence</span>
          <span className="ml-2">Steps align on status and output; only cost/token deltas differ.</span>
        </div>
      )}

      {/* column headers */}
      <div className="grid grid-cols-[1fr_1fr] gap-3">
        <RunHead label="A · baseline" title={a.title} status={a.status} cost={a.costUsd} />
        <RunHead label="B · candidate" title={b.title} status={b.status} cost={b.costUsd} />
      </div>

      {/* aligned rows */}
      <div className="flex flex-col gap-2">
        {rows.map((row, i) => (
          <DiffRowView
            key={row.key}
            row={row}
            index={i}
            isDivergence={i === divergenceIndex}
            open={openRows.has(row.key)}
            onToggle={() => toggle(row.key)}
          />
        ))}
      </div>
    </div>
  );
}

function RunHead({ label, title, status, cost }: { label: string; title: string; status: Status; cost: number }) {
  return (
    <div className="rounded-lg border border-line bg-panel px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">{label}</div>
      <div className="mt-1 flex items-center gap-2">
        <StatusDot status={status} />
        <span className="truncate text-[13px] font-medium text-ink">{title}</span>
        <span className="ml-auto shrink-0 font-mono text-[12px]" style={{ color: "#f5c73d" }}>
          {fmtUsd(cost)}
        </span>
      </div>
    </div>
  );
}

function DiffRowView({
  row,
  index,
  isDivergence,
  open,
  onToggle,
}: {
  row: DiffRow;
  index: number;
  isDivergence: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const borderColor = isDivergence ? "#e5786d" : row.changed ? "#f5c73d55" : "var(--color-line)";
  const bg = isDivergence ? "#e5786d0a" : "transparent";

  return (
    <div className="overflow-hidden rounded-lg border" style={{ borderColor, background: bg }}>
      <button onClick={onToggle} className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-raise/40">
        <span className="w-6 shrink-0 text-center font-mono text-[11px] text-faint">{index + 1}</span>
        <KindIcon kind={row.kind} />
        {row.agent && (
          <span className="shrink-0 text-[11px] font-semibold" style={{ color: agentColor(row.agent) }}>
            {row.agent}
          </span>
        )}
        <span className="truncate text-[13px] font-medium text-ink">{row.label}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5">
          {isDivergence && <Pill tone="danger">divergence</Pill>}
          {row.changes.map((c) => (
            <Pill key={c} tone={c === "output" || c === "status" || c === "removed" || c === "added" ? "gold" : "neutral"}>
              {c}
            </Pill>
          ))}
          {Math.abs(row.costDeltaUsd) > 1e-6 && (
            <span className="font-mono text-[11px]" style={{ color: row.costDeltaUsd > 0 ? "#e5786d" : "#6fcf97" }}>
              {fmtUsdDelta(row.costDeltaUsd)}
            </span>
          )}
          <span className="w-3 text-center text-faint">{open ? "▾" : "▸"}</span>
        </span>
      </button>

      {open && (
        <div className="grid grid-cols-[1fr_1fr] gap-3 px-3 pb-3 pt-1">
          <SideCell span={row.a} />
          <SideCell span={row.b} />
        </div>
      )}
    </div>
  );
}

function SideCell({ span }: { span: Span | null }) {
  if (!span) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed border-line px-3 py-6 text-[12px] text-faint">
        — step not present —
      </div>
    );
  }
  const out = payloadToText(span.output ?? span.error);
  return (
    <div className="rounded-lg border border-line bg-canvas/60">
      <div className="flex items-center gap-2 border-b border-line px-3 py-1.5 font-mono text-[10px] text-faint">
        <StatusDot status={span.status} size={7} />
        {span.model && <span>{span.model}</span>}
        {span.tokens && <span>{fmtTokens(span.tokens.total)} tok</span>}
        {span.costUsd != null && span.costUsd > 0 && <span style={{ color: "#f5c73d" }}>{fmtUsd(span.costUsd)}</span>}
        <span className="ml-auto">{fmtDuration(span.endedAt - span.startedAt)}</span>
      </div>
      <pre className="max-h-[240px] overflow-auto whitespace-pre-wrap px-3 py-2.5 font-mono text-[12px] leading-[1.6] text-body">
        {out || "—"}
      </pre>
    </div>
  );
}
