"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Run, Span, SpanKind } from "@/lib/obs/types";
import { buildTree, flattenTree, rollupByAgent } from "@/lib/obs/query";
import {
  fmtClock,
  fmtDuration,
  fmtTime,
  fmtTokens,
  fmtUsd,
  payloadToText,
} from "@/lib/obs/format";
import { AgentChip, agentColor, KIND_META, KindIcon, Metric, Pill, StatusDot } from "./ui";

const ALL_KINDS: SpanKind[] = ["agent", "llm", "retrieval", "tool", "handoff"];

interface Sibling {
  id: string;
  title: string;
  status: Run["status"];
  startedAt: number;
}

export default function RunDetail({
  run,
  siblings,
  now,
}: {
  run: Run;
  siblings: Sibling[];
  now: number;
}) {
  const tree = useMemo(() => flattenTree(buildTree(run)), [run]);
  const agents = useMemo(() => rollupByAgent(run), [run]);
  const dur = run.endedAt - run.startedAt;

  // per-turn cost/token rollup (sum of the turn's child llm spans)
  const turnCost = useMemo(() => {
    const m = new Map<string, { cost: number; tokens: number }>();
    for (const s of run.spans) {
      if (s.kind === "llm" && s.parentId) {
        const cur = m.get(s.parentId) ?? { cost: 0, tokens: 0 };
        cur.cost += s.costUsd ?? 0;
        cur.tokens += s.tokens?.total ?? 0;
        m.set(s.parentId, cur);
      }
    }
    return m;
  }, [run]);

  const agentTurns = useMemo(
    () => run.spans.filter((s) => s.kind === "agent").sort((a, b) => a.startedAt - b.startedAt),
    [run],
  );

  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [rawIds, setRawIds] = useState<Set<string>>(new Set());
  const [agentFilter, setAgentFilter] = useState<string | null>(null);
  const [shownKinds, setShownKinds] = useState<Set<SpanKind>>(new Set(ALL_KINDS));
  const [errorsOnly, setErrorsOnly] = useState(false);
  const [qWithin, setQWithin] = useState("");
  const rowsRef = useRef<HTMLDivElement>(null);

  const toggle = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) =>
    setter((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const toggleKind = (k: SpanKind) =>
    setShownKinds((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  // deep link: /runs/<id>#<spanId> auto-expands and scrolls to the step
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    if (run.spans.some((s) => s.id === hash)) {
      setExpanded((s) => new Set(s).add(hash));
      requestAnimationFrame(() => {
        document.getElementById(`span-${hash}`)?.scrollIntoView({ block: "center" });
      });
    }
  }, [run]);

  const visible = tree.filter(({ span }) => {
    if (span.kind === "session") return false;
    if (agentFilter && span.agent !== agentFilter) return false;
    if (!shownKinds.has(span.kind)) return false;
    if (errorsOnly && span.status !== "error") return false;
    if (qWithin) {
      const hay = `${span.name} ${payloadToText(span.input)} ${payloadToText(span.output)} ${span.error ?? ""}`.toLowerCase();
      if (!hay.includes(qWithin.toLowerCase())) return false;
    }
    return true;
  });

  const failing = run.status === "error";
  const totalLlm = run.spans.filter((s) => s.kind === "llm").length;
  const totalTools = run.spans.filter((s) => s.kind === "tool" || s.kind === "retrieval").length;

  return (
    <div className="flex flex-col gap-5">
      {/* header */}
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusDot status={run.status} size={11} />
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">{run.title}</h1>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[12px] text-faint">
          <Pill tone="neutral">{run.task}</Pill>
          <span>{run.surface}</span>
          <span>·</span>
          <span className="font-mono">{fmtClock(run.startedAt)}</span>
          <span>·</span>
          <span>{fmtDuration(dur)}</span>
          <span>·</span>
          <span className="font-mono text-[11px]">{run.id}</span>
        </div>
      </div>

      {/* outcome banner */}
      {run.outcome && (
        <div
          className="rounded-xl border px-4 py-3 text-[13px] leading-[1.6]"
          style={{
            borderColor: failing ? "#e5786d33" : "#6fcf9733",
            background: failing ? "#e5786d0a" : "#6fcf970a",
            color: "var(--color-body)",
          }}
        >
          <span
            className="mr-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em]"
            style={{ color: failing ? "#e5786d" : "#6fcf97" }}
          >
            {failing ? "outcome · failed" : "outcome · decision"}
          </span>
          {run.outcome}
        </div>
      )}

      {/* metrics */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        <Metric label="Cost" value={fmtUsd(run.costUsd)} accent="#f5c73d" />
        <Metric label="Tokens" value={fmtTokens(run.tokens.total)} sub={`${fmtTokens(run.tokens.prompt)} in / ${fmtTokens(run.tokens.completion)} out`} />
        <Metric label="Steps" value={run.spanCount} />
        <Metric label="Agents" value={run.agents.length} />
        <Metric label="LLM calls" value={totalLlm} />
        <Metric label="Tool calls" value={totalTools} />
      </div>

      {/* handoff flow — who called whom */}
      <div className="rounded-xl border border-line bg-panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[14px] font-semibold text-ink">Handoff trace · who called whom</h3>
          <span className="font-mono text-[11px] text-faint">{agentTurns.length} turns</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto">
          <span className="shrink-0 rounded-md border border-line px-2 py-1.5 font-mono text-[11px] text-faint">
            human · kickoff
          </span>
          <span className="shrink-0 text-faint">→</span>
          {agentTurns.map((t, i) => {
            const c = agentColor(t.agent);
            const tc = turnCost.get(t.id);
            return (
              <span key={t.id} className="flex shrink-0 items-center gap-1.5">
                <button
                  onClick={() => setAgentFilter(agentFilter === t.agent ? null : t.agent)}
                  className="flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition-colors"
                  style={{
                    borderColor: t.status === "error" ? "#e5786d" : `${c}55`,
                    background: agentFilter === t.agent ? `${c}1f` : `${c}0b`,
                  }}
                  title={`${t.agent} · turn ${i + 1}`}
                >
                  <span className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: c }}>
                    {t.status === "error" && <span style={{ color: "#e5786d" }}>⚠</span>}
                    {t.agent}
                  </span>
                  <span className="font-mono text-[10px] text-faint">
                    {tc ? `${fmtUsd(tc.cost)} · ${fmtTokens(tc.tokens)}` : "—"}
                  </span>
                </button>
                {i < agentTurns.length - 1 && <span className="shrink-0 text-faint">→</span>}
              </span>
            );
          })}
        </div>
        {/* per-agent totals */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
          {agents.map((a) => (
            <button
              key={a.agent}
              onClick={() => setAgentFilter(agentFilter === a.agent ? null : a.agent)}
              className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition-colors"
              style={{
                borderColor: agentFilter === a.agent ? agentColor(a.agent) : "var(--color-line)",
                background: agentFilter === a.agent ? `${agentColor(a.agent)}14` : "transparent",
              }}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: agentColor(a.agent) }} />
              <span className="text-[12px] font-medium text-ink">{a.agent}</span>
              <span className="font-mono text-[11px] text-faint">
                {fmtUsd(a.costUsd)} · {a.llmCalls} llm · {a.toolCalls} tool
              </span>
              {a.hasError && <span style={{ color: "#e5786d" }}>⚠</span>}
            </button>
          ))}
        </div>
      </div>

      {/* diff-against picker */}
      {siblings.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-panel px-4 py-2.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">diff against</span>
          {siblings.map((s) => (
            <Link
              key={s.id}
              href={`/observability/diff?a=${s.id}&b=${run.id}`}
              className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-[12px] text-body transition-colors hover:border-line-strong hover:text-ink"
            >
              <StatusDot status={s.status} size={7} />
              <span className="max-w-[220px] truncate">{s.title}</span>
              <span className="text-faint">{fmtTime(s.startedAt)}</span>
            </Link>
          ))}
        </div>
      )}

      {/* filter bar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[13px] text-faint">⌕</span>
            <input
              value={qWithin}
              onChange={(e) => setQWithin(e.target.value)}
              placeholder="Search within this run…"
              className="w-full rounded-lg border border-line bg-panel py-2 pl-8 pr-3 text-[13px] text-ink outline-none placeholder:text-faint focus:border-line-strong"
            />
          </div>
          {ALL_KINDS.map((k) => (
            <button
              key={k}
              onClick={() => toggleKind(k)}
              className="flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[12px] transition-colors"
              style={{
                borderColor: shownKinds.has(k) ? `${KIND_META[k].color}55` : "var(--color-line)",
                background: shownKinds.has(k) ? `${KIND_META[k].color}12` : "transparent",
                color: shownKinds.has(k) ? KIND_META[k].color : "var(--color-faint)",
              }}
            >
              <span className="font-mono">{KIND_META[k].glyph}</span>
              {KIND_META[k].label}
            </button>
          ))}
          <button
            onClick={() => setErrorsOnly((v) => !v)}
            className="rounded-lg border px-2.5 py-2 text-[12px] transition-colors"
            style={{
              borderColor: errorsOnly ? "#e5786d" : "var(--color-line)",
              background: errorsOnly ? "#e5786d14" : "transparent",
              color: errorsOnly ? "#e5786d" : "var(--color-faint)",
            }}
          >
            errors only
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {agentFilter && (
              <>
                <span className="font-mono text-[11px] text-faint">filtered to</span>
                <AgentChip agent={agentFilter} active onClick={() => setAgentFilter(null)} />
                <span className="text-[11px] text-faint">✕ clear</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 text-[12px]">
            <span className="text-faint">
              {visible.length} of {tree.length - 1} steps
            </span>
            <button
              onClick={() => setExpanded(new Set(visible.map((v) => v.span.id)))}
              className="rounded-md border border-line px-2 py-1 text-body transition-colors hover:text-ink"
            >
              expand all
            </button>
            <button
              onClick={() => setExpanded(new Set())}
              className="rounded-md border border-line px-2 py-1 text-body transition-colors hover:text-ink"
            >
              collapse
            </button>
          </div>
        </div>
      </div>

      {/* step tree */}
      <div ref={rowsRef} className="overflow-hidden rounded-xl border border-line bg-panel">
        {visible.length === 0 && (
          <div className="px-4 py-10 text-center text-[13px] text-faint">No steps match these filters.</div>
        )}
        {visible.map(({ span, depth }) => (
          <StepRow
            key={span.id}
            span={span}
            depth={agentFilter ? 0 : depth}
            open={expanded.has(span.id)}
            raw={rawIds.has(span.id)}
            onToggle={() => toggle(setExpanded, span.id)}
            onToggleRaw={() => toggle(setRawIds, span.id)}
            baseTime={run.startedAt}
          />
        ))}
      </div>
      <div className="pb-6 text-center font-mono text-[11px] text-faint">
        {run.spanCount} spans · trace {run.id} · compatible with OTel GenAI semantic conventions
      </div>
    </div>
  );
}

// --- one step row ---------------------------------------------------------

function StepRow({
  span,
  depth,
  open,
  raw,
  onToggle,
  onToggleRaw,
  baseTime,
}: {
  span: Span;
  depth: number;
  open: boolean;
  raw: boolean;
  onToggle: () => void;
  onToggleRaw: () => void;
  baseTime: number;
}) {
  const c = agentColor(span.agent);
  const dur = span.endedAt - span.startedAt;
  const hasBody = span.input != null || span.output != null || span.error != null || span.attributes;
  const indent = Math.min(depth, 8) * 18;

  return (
    <div id={`span-${span.id}`} className="border-b border-line last:border-b-0" style={{ scrollMarginTop: 80 }}>
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-raise/40"
        style={{ paddingLeft: 12 + indent }}
      >
        {/* tree rail */}
        {depth > 0 && <span className="shrink-0 font-mono text-[11px] text-faint">{"└"}</span>}
        <KindIcon kind={span.kind} />
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {span.agent && (
            <span className="shrink-0 text-[11px] font-semibold" style={{ color: c }}>
              {span.agent}
            </span>
          )}
          <span className="truncate text-[13px] font-medium text-ink">{span.name}</span>
          {span.status === "error" && <Pill tone="danger">error</Pill>}
          {span.handoffTo && (
            <span className="shrink-0 font-mono text-[11px]" style={{ color: agentColor(span.handoffTo) }}>
              → {span.handoffTo}
            </span>
          )}
        </span>
        {/* metrics */}
        <span className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-faint">
          {span.model && <span className="hidden text-body sm:inline">{span.model}</span>}
          {span.tokens && <span>{fmtTokens(span.tokens.total)} tok</span>}
          {span.costUsd != null && span.costUsd > 0 && (
            <span style={{ color: "#f5c73d" }}>{fmtUsd(span.costUsd)}</span>
          )}
          <span>{fmtDuration(dur)}</span>
          <span className="w-3 text-center text-faint">{open ? "▾" : "▸"}</span>
        </span>
      </button>

      {open && hasBody && (
        <div className="space-y-2.5 px-3 pb-3.5 pt-0.5" style={{ paddingLeft: 12 + indent + 30 }}>
          <div className="flex items-center gap-2 font-mono text-[10px] text-faint">
            <span>+{fmtDuration(span.startedAt - baseTime)} from start</span>
            <span>·</span>
            <span>{span.id}</span>
            {span.parentId && (
              <>
                <span>·</span>
                <span>parent {span.parentId}</span>
              </>
            )}
            <button onClick={onToggleRaw} className="ml-auto rounded border border-line px-1.5 py-0.5 hover:text-ink">
              {raw ? "hide raw" : "raw span"}
            </button>
          </div>

          {span.error && (
            <Payload label="error" tone="danger" value={span.error} />
          )}
          {span.input != null && (
            <Payload
              label={span.kind === "llm" ? "prompt" : span.kind === "retrieval" ? "query" : "input"}
              value={span.input}
            />
          )}
          {span.output != null && (
            <Payload
              label={span.kind === "llm" ? "completion" : span.kind === "retrieval" ? "result" : "output"}
              tone={span.kind === "llm" ? "gold" : "cyan"}
              value={span.output}
            />
          )}
          {raw && <Payload label="otel attributes" value={{ ...span.attributes, tokens: span.tokens, model: span.model }} />}
        </div>
      )}
    </div>
  );
}

function Payload({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: unknown;
  tone?: "neutral" | "gold" | "cyan" | "danger";
}) {
  const border: Record<string, string> = {
    neutral: "var(--color-line)",
    gold: "#f5c73d33",
    cyan: "#5ec7d633",
    danger: "#e5786d44",
  };
  const labelColor: Record<string, string> = {
    neutral: "var(--color-faint)",
    gold: "#f5c73d",
    cyan: "#5ec7d6",
    danger: "#e5786d",
  };
  const text = payloadToText(value);
  return (
    <div className="rounded-lg border bg-canvas/60" style={{ borderColor: border[tone] }}>
      <div
        className="border-b px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em]"
        style={{ borderColor: border[tone], color: labelColor[tone] }}
      >
        {label}
      </div>
      <pre className="max-h-[280px] overflow-auto whitespace-pre-wrap px-3 py-2.5 font-mono text-[12px] leading-[1.6] text-body">
        {text}
      </pre>
    </div>
  );
}
