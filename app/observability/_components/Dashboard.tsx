"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Run } from "@/lib/obs/types";
import { aggregate, computeAlerts, filterRuns, searchSpans, type RunFilter } from "@/lib/obs/query";
import { fmtDuration, fmtRelative, fmtTokens, fmtUsd } from "@/lib/obs/format";
import { AgentChip, agentColor, Bar, KindIcon, Metric, Pill, StatusDot } from "./ui";

type Win = "all" | "morning" | "today" | "yesterday" | "7d";

function windowBounds(win: Win, now: number): { since?: number; until?: number; label: string } {
  const d = new Date(now);
  const startOfToday = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const day = 86_400_000;
  switch (win) {
    case "morning":
      return { since: startOfToday, until: startOfToday + 12 * 3_600_000, label: "this morning" };
    case "today":
      return { since: startOfToday, label: "today" };
    case "yesterday":
      return { since: startOfToday - day, until: startOfToday, label: "yesterday" };
    case "7d":
      return { since: now - 7 * day, label: "last 7 days" };
    default:
      return { label: "all time" };
  }
}

const SELECT_CLS =
  "rounded-lg border border-line bg-panel px-3 py-2 text-[13px] text-ink outline-none focus:border-line-strong";

export default function Dashboard({ runs, now }: { runs: Run[]; now: number }) {
  const [q, setQ] = useState("");
  const [win, setWin] = useState<Win>("all");
  const [task, setTask] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [agent, setAgent] = useState<string>("");
  const [compare, setCompare] = useState<string[]>([]);

  const tasks = useMemo(() => [...new Set(runs.map((r) => r.task))].sort(), [runs]);
  const agents = useMemo(() => [...new Set(runs.flatMap((r) => r.agents))].sort(), [runs]);
  const alerts = useMemo(() => computeAlerts(runs), [runs]);

  const bounds = windowBounds(win, now);
  const filter: RunFilter = {
    q: q || undefined,
    task: task || undefined,
    status: (status as RunFilter["status"]) || undefined,
    agent: agent || undefined,
    since: bounds.since,
    until: bounds.until,
  };

  const filtered = useMemo(() => filterRuns(runs, filter), [runs, q, task, status, agent, win]);
  const agg = useMemo(() => aggregate(filtered), [filtered]);
  const matches = useMemo(() => (q ? searchSpans(filtered, q, 6) : []), [filtered, q]);

  const maxAgentSpend = Math.max(1e-9, ...agg.spendByAgent.map((a) => a.costUsd));
  const maxTaskSpend = Math.max(1e-9, ...agg.spendByTask.map((t) => t.costUsd));
  const topAgent = agg.spendByAgent[0];

  const toggleCompare = (id: string) =>
    setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 2 ? [c[1], id] : [...c, id]));

  const anyFilter = q || task || status || agent || win !== "all";

  return (
    <div className="flex flex-col gap-6">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-ink">Agent runs</h1>
          <p className="mt-1 text-[14px] text-body">
            Every Hermes deliberation, traced step by step — who called whom, what each agent read,
            and the tokens and dollars behind each step.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-faint">
          <span className="inline-block h-2 w-2 rounded-full bg-[#6fcf97]" style={{ boxShadow: "0 0 0 3px #6fcf9722" }} />
          ingest → <span className="text-body">POST /api/traces</span>
        </div>
      </div>

      {/* alerts */}
      {alerts.length > 0 && (
        <div className="rounded-xl border border-[#e5786d33] bg-[#e5786d0a] p-4">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e5786d]">
              ⚑ {alerts.length} active alert{alerts.length > 1 ? "s" : ""}
            </span>
            <span className="text-[12px] text-faint">failures + cost anomalies · would page on-call</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {alerts.map((a) => (
              <Link
                key={a.id}
                href={`/observability/runs/${a.runId}`}
                className="group flex items-start gap-2.5 rounded-lg border border-line bg-panel px-3 py-2.5 transition-colors hover:border-line-strong"
              >
                <span
                  className="mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase"
                  style={{
                    color: a.type === "failure" ? "#e5786d" : "#f5c73d",
                    background: (a.type === "failure" ? "#e5786d" : "#f5c73d") + "1a",
                  }}
                >
                  {a.type === "failure" ? "fail" : "cost"}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-ink group-hover:text-accent-soft">
                    {a.runTitle}
                  </span>
                  <span className="block text-[12px] text-body">
                    {a.message}
                    {a.baseline != null && (
                      <span className="text-faint">
                        {" "}
                        · {fmtUsd(a.value)} vs {fmtUsd(a.baseline)} baseline
                      </span>
                    )}
                    <span className="text-faint"> · {fmtRelative(a.firedAt, now)}</span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[260px] flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[13px] text-faint">
              ⌕
            </span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search across all runs — decisions, tool calls, agent reasoning…"
              className="w-full rounded-lg border border-line bg-panel py-2 pl-8 pr-3 text-[13px] text-ink outline-none placeholder:text-faint focus:border-line-strong"
            />
          </div>
          <select className={SELECT_CLS} value={win} onChange={(e) => setWin(e.target.value as Win)}>
            <option value="all">All time</option>
            <option value="morning">This morning</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="7d">Last 7 days</option>
          </select>
          <select className={SELECT_CLS} value={task} onChange={(e) => setTask(e.target.value)}>
            <option value="">All tasks</option>
            {tasks.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select className={SELECT_CLS} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Any status</option>
            <option value="ok">ok</option>
            <option value="error">error</option>
          </select>
          {anyFilter && (
            <button
              onClick={() => {
                setQ("");
                setWin("all");
                setTask("");
                setStatus("");
                setAgent("");
              }}
              className="rounded-lg border border-line px-3 py-2 text-[12px] text-body transition-colors hover:text-ink"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">agent</span>
          {agents.map((a) => (
            <AgentChip key={a} agent={a} active={agent === a} onClick={() => setAgent(agent === a ? "" : a)} />
          ))}
        </div>
      </div>

      {/* metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Runs" value={agg.runCount} sub={bounds.label} />
        <Metric label="Total cost" value={fmtUsd(agg.totalCostUsd)} sub={`${fmtTokens(agg.totalTokens)} tokens`} accent="#f5c73d" />
        <Metric
          label="Failures"
          value={agg.failureCount}
          sub={agg.failureCount ? "needs attention" : "all clear"}
          accent={agg.failureCount ? "#e5786d" : undefined}
        />
        <Metric
          label="Top spender"
          value={topAgent ? topAgent.agent : "—"}
          sub={topAgent ? `${fmtUsd(topAgent.costUsd)} · ${bounds.label}` : undefined}
          accent={topAgent ? agentColor(topAgent.agent) : undefined}
        />
      </div>

      {/* spend charts */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-panel p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-ink">Spend by agent</h3>
            <span className="font-mono text-[11px] text-faint">{bounds.label}</span>
          </div>
          <div className="flex flex-col gap-2.5">
            {agg.spendByAgent.length === 0 && <p className="text-[13px] text-faint">No runs in range.</p>}
            {agg.spendByAgent.map((a) => (
              <button
                key={a.agent}
                onClick={() => setAgent(agent === a.agent ? "" : a.agent)}
                className="group grid grid-cols-[64px_1fr_auto] items-center gap-3 text-left"
              >
                <span className="flex items-center gap-1.5 text-[12px] font-medium" style={{ color: agentColor(a.agent) }}>
                  <span className="h-2 w-2 rounded-full" style={{ background: agentColor(a.agent) }} />
                  {a.agent}
                </span>
                <Bar value={a.costUsd} max={maxAgentSpend} color={agentColor(a.agent)} />
                <span className="w-[120px] text-right font-mono text-[12px] text-body">
                  {fmtUsd(a.costUsd)} <span className="text-faint">· {fmtTokens(a.tokens)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-panel p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-ink">Spend by task</h3>
            <span className="font-mono text-[11px] text-faint">{bounds.label}</span>
          </div>
          <div className="flex flex-col gap-2.5">
            {agg.spendByTask.length === 0 && <p className="text-[13px] text-faint">No runs in range.</p>}
            {agg.spendByTask.map((t) => (
              <button
                key={t.task}
                onClick={() => setTask(task === t.task ? "" : t.task)}
                className="grid grid-cols-[120px_1fr_auto] items-center gap-3 text-left"
              >
                <span className="truncate text-[12px] font-medium text-body">{t.task}</span>
                <Bar value={t.costUsd} max={maxTaskSpend} color="#5ec7d6" />
                <span className="w-[92px] text-right font-mono text-[12px] text-body">
                  {fmtUsd(t.costUsd)} <span className="text-faint">· {t.runs}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* search matches */}
      {q && (
        <div className="rounded-xl border border-line bg-panel p-4">
          <h3 className="mb-2 text-[13px] font-semibold text-ink">
            {matches.length} step{matches.length === 1 ? "" : "s"} match “{q}”
          </h3>
          <div className="flex flex-col divide-y divide-line">
            {matches.map((m) => (
              <Link
                key={m.span.id}
                href={`/observability/runs/${m.runId}#${m.span.id}`}
                className="group flex items-start gap-2.5 py-2 transition-colors"
              >
                <KindIcon kind={m.span.kind} />
                <span className="min-w-0">
                  <span className="text-[12px] font-medium text-ink group-hover:text-accent-soft">
                    {m.span.agent && <span style={{ color: agentColor(m.span.agent) }}>{m.span.agent} · </span>}
                    {m.span.name}
                    <span className="text-faint"> — {m.runTitle}</span>
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[11px] text-body">{m.snippet}</span>
                </span>
              </Link>
            ))}
            {matches.length === 0 && <p className="py-2 text-[13px] text-faint">No step-level matches.</p>}
          </div>
        </div>
      )}

      {/* run list */}
      <div className="rounded-xl border border-line bg-panel">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h3 className="text-[14px] font-semibold text-ink">
            {filtered.length} run{filtered.length === 1 ? "" : "s"}
          </h3>
          {compare.length === 2 ? (
            <Link
              href={`/observability/diff?a=${compare[0]}&b=${compare[1]}`}
              className="rounded-lg bg-accent px-3 py-1.5 text-[12px] font-semibold text-[#1a1405] transition-colors hover:bg-accent-soft"
            >
              Diff selected →
            </Link>
          ) : (
            <span className="text-[12px] text-faint">
              select two runs to diff{compare.length === 1 ? " · 1 selected" : ""}
            </span>
          )}
        </div>
        <div className="divide-y divide-line">
          {filtered.map((r) => {
            const alert = alerts.find((a) => a.runId === r.id);
            const dur = r.endedAt - r.startedAt;
            const selected = compare.includes(r.id);
            return (
              <div
                key={r.id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-raise/50"
                style={{
                  borderLeft: `2px solid ${
                    r.status === "error" ? "#e5786d" : alert ? "#f5c73d" : "transparent"
                  }`,
                }}
              >
                <button
                  onClick={() => toggleCompare(r.id)}
                  className="flex h-5 w-5 items-center justify-center rounded border text-[11px] transition-colors"
                  style={{
                    borderColor: selected ? "#f5c73d" : "var(--color-line-strong)",
                    background: selected ? "#f5c73d22" : "transparent",
                    color: "#f5c73d",
                  }}
                  title="Select for diff"
                  aria-label="Select for diff"
                >
                  {selected ? "✓" : ""}
                </button>

                <Link href={`/observability/runs/${r.id}`} className="group min-w-0">
                  <div className="flex items-center gap-2">
                    <StatusDot status={r.status} />
                    <span className="truncate text-[14px] font-medium text-ink group-hover:text-accent-soft">
                      {r.title}
                    </span>
                    {alert?.type === "cost_spike" && <Pill tone="gold">cost spike</Pill>}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-faint">
                    <Pill tone="neutral">{r.task}</Pill>
                    <span>{r.surface}</span>
                    <span>·</span>
                    <span>{fmtRelative(r.startedAt, now)}</span>
                    <span>·</span>
                    <span>{r.spanCount} steps</span>
                    <span>·</span>
                    <span>{fmtDuration(dur)}</span>
                    <span className="flex items-center gap-1">
                      {r.agents.map((a) => (
                        <span key={a} className="h-1.5 w-1.5 rounded-full" style={{ background: agentColor(a) }} title={a} />
                      ))}
                    </span>
                  </div>
                </Link>

                <Link href={`/observability/runs/${r.id}`} className="text-right">
                  <div className="font-mono text-[14px] font-semibold" style={{ color: "#f5c73d" }}>
                    {fmtUsd(r.costUsd)}
                  </div>
                  <div className="font-mono text-[11px] text-faint">{fmtTokens(r.tokens.total)} tok</div>
                </Link>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="px-4 py-10 text-center text-[13px] text-faint">No runs match these filters.</div>
          )}
        </div>
      </div>
    </div>
  );
}
