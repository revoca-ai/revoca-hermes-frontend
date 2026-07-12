/**
 * Query engine — pure functions over Run[]. Powers search, filtering,
 * aggregation, alerting, and two-run diff. No IO here so it can run on the
 * server (route handlers, RSC) or be unit-tested in isolation.
 */
import type {
  Aggregates,
  Alert,
  DiffRow,
  Run,
  RunDiff,
  Span,
  Status,
} from "./types";
import { costOf } from "./pricing";
import { payloadToText } from "./format";

// --- normalization (used on ingest) --------------------------------------

/**
 * Given a run whose spans are authoritative but whose rollups may be missing
 * (an emitter POSTed raw spans), recompute cost/tokens/status/agents/times.
 * Idempotent and safe to run on already-complete runs.
 */
export function normalizeRun(run: Run): Run {
  const spans = run.spans ?? [];
  let prompt = 0;
  let completion = 0;
  let cost = 0;
  let status: Status = "ok";
  const agents = new Set<string>();
  let start = Infinity;
  let end = -Infinity;

  for (const s of spans) {
    if (s.agent) agents.add(s.agent);
    if (Number.isFinite(s.startedAt)) start = Math.min(start, s.startedAt);
    if (Number.isFinite(s.endedAt)) end = Math.max(end, s.endedAt);
    if (s.status === "error") status = "error";
    if (s.kind === "llm" && s.tokens) {
      prompt += s.tokens.prompt;
      completion += s.tokens.completion;
      const c = s.costUsd ?? costOf(s.model, s.tokens);
      cost += c;
    }
  }

  return {
    ...run,
    status: run.status === "running" ? "running" : status,
    agents: run.agents?.length ? run.agents : [...agents],
    startedAt: Number.isFinite(run.startedAt) ? run.startedAt : start,
    endedAt: Number.isFinite(run.endedAt) ? run.endedAt : end,
    tokens: run.tokens ?? { prompt, completion, total: prompt + completion },
    costUsd: run.costUsd ?? cost,
    spanCount: spans.length,
  };
}

// --- per-agent rollups ----------------------------------------------------

export interface AgentRollup {
  agent: string;
  costUsd: number;
  tokens: number;
  llmCalls: number;
  toolCalls: number;
  spanCount: number;
  hasError: boolean;
}

export function rollupByAgent(run: Run): AgentRollup[] {
  const map = new Map<string, AgentRollup>();
  const get = (a: string) => {
    let r = map.get(a);
    if (!r) {
      r = { agent: a, costUsd: 0, tokens: 0, llmCalls: 0, toolCalls: 0, spanCount: 0, hasError: false };
      map.set(a, r);
    }
    return r;
  };
  for (const s of run.spans) {
    if (!s.agent) continue;
    const r = get(s.agent);
    r.spanCount++;
    if (s.status === "error") r.hasError = true;
    if (s.kind === "llm") {
      r.llmCalls++;
      r.tokens += s.tokens?.total ?? 0;
      r.costUsd += s.costUsd ?? (s.tokens ? costOf(s.model, s.tokens) : 0);
    }
    if (s.kind === "tool" || s.kind === "retrieval") r.toolCalls++;
  }
  return [...map.values()].sort((a, b) => b.costUsd - a.costUsd);
}

// --- filtering & search ---------------------------------------------------

export interface RunFilter {
  q?: string;
  agent?: string;
  task?: string;
  status?: Status;
  /** epoch ms lower bound (inclusive) */
  since?: number;
  /** epoch ms upper bound (inclusive) */
  until?: number;
}

function runText(run: Run): string {
  const parts: string[] = [run.title, run.task, run.outcome ?? "", ...(run.tags ?? []), ...run.agents];
  for (const s of run.spans) {
    parts.push(s.name);
    if (s.agent) parts.push(s.agent);
    parts.push(payloadToText(s.input));
    parts.push(payloadToText(s.output));
    if (s.error) parts.push(s.error);
  }
  return parts.join("\n").toLowerCase();
}

export function filterRuns(runs: Run[], f: RunFilter): Run[] {
  const q = f.q?.trim().toLowerCase();
  return runs.filter((r) => {
    if (f.agent && !r.agents.includes(f.agent)) return false;
    if (f.task && r.task !== f.task) return false;
    if (f.status && r.status !== f.status) return false;
    if (f.since != null && r.endedAt < f.since) return false;
    if (f.until != null && r.startedAt > f.until) return false;
    if (q && !runText(r).includes(q)) return false;
    return true;
  });
}

export interface SpanMatch {
  runId: string;
  runTitle: string;
  span: Span;
  /** short snippet around the match */
  snippet: string;
}

/** Cross-run full-text search returning the individual matching steps. */
export function searchSpans(runs: Run[], q: string, limit = 40): SpanMatch[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const out: SpanMatch[] = [];
  for (const r of runs) {
    for (const s of r.spans) {
      const hay = `${s.name}\n${payloadToText(s.input)}\n${payloadToText(s.output)}\n${s.error ?? ""}`;
      const idx = hay.toLowerCase().indexOf(needle);
      if (idx >= 0) {
        const startAt = Math.max(0, idx - 60);
        const snippet = (startAt > 0 ? "…" : "") + hay.slice(startAt, idx + needle.length + 80).replace(/\s+/g, " ").trim();
        out.push({ runId: r.id, runTitle: r.title, span: s, snippet });
        if (out.length >= limit) return out;
      }
    }
  }
  return out;
}

// --- aggregates -----------------------------------------------------------

export function aggregate(runs: Run[]): Aggregates {
  let totalCost = 0;
  let totalTokens = 0;
  let failures = 0;
  const byAgent = new Map<string, { costUsd: number; tokens: number; runs: Set<string> }>();
  const byTask = new Map<string, { costUsd: number; runs: Set<string> }>();

  for (const r of runs) {
    totalCost += r.costUsd;
    totalTokens += r.tokens.total;
    if (r.status === "error") failures++;

    const task = byTask.get(r.task) ?? { costUsd: 0, runs: new Set<string>() };
    task.costUsd += r.costUsd;
    task.runs.add(r.id);
    byTask.set(r.task, task);

    for (const ar of rollupByAgent(r)) {
      const a = byAgent.get(ar.agent) ?? { costUsd: 0, tokens: 0, runs: new Set<string>() };
      a.costUsd += ar.costUsd;
      a.tokens += ar.tokens;
      a.runs.add(r.id);
      byAgent.set(ar.agent, a);
    }
  }

  return {
    runCount: runs.length,
    totalCostUsd: totalCost,
    totalTokens,
    failureCount: failures,
    spendByAgent: [...byAgent.entries()]
      .map(([agent, v]) => ({ agent, costUsd: v.costUsd, tokens: v.tokens, runs: v.runs.size }))
      .sort((a, b) => b.costUsd - a.costUsd),
    spendByTask: [...byTask.entries()]
      .map(([task, v]) => ({ task, costUsd: v.costUsd, runs: v.runs.size }))
      .sort((a, b) => b.costUsd - a.costUsd),
  };
}

// --- alerts ---------------------------------------------------------------

function median(nums: number[]): number {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** Median cost of successful runs of a given task — the cost-spike baseline. */
export function baselineCostForTask(runs: Run[], task: string): number {
  const costs = runs.filter((r) => r.task === task && r.status === "ok").map((r) => r.costUsd);
  return median(costs);
}

export interface AlertOptions {
  /** multiple of baseline that trips a cost spike (default 3x) */
  costSpikeMultiple?: number;
}

/**
 * Derive alerts from the run set: any failed run, plus any run whose cost is a
 * large multiple of its task baseline. Deterministic — recomputed from data.
 */
export function computeAlerts(runs: Run[], opts: AlertOptions = {}): Alert[] {
  const mult = opts.costSpikeMultiple ?? 3;
  const alerts: Alert[] = [];

  for (const r of runs) {
    if (r.status === "error") {
      alerts.push({
        id: `alert_fail_${r.id}`,
        type: "failure",
        severity: "critical",
        runId: r.id,
        runTitle: r.title,
        message: r.outcome?.replace(/^FAILED:\s*/, "") ?? "Run ended in error",
        firedAt: r.endedAt,
        value: 1,
      });
    }
    const baseline = baselineCostForTask(runs, r.task);
    if (baseline > 0 && r.costUsd >= baseline * mult) {
      alerts.push({
        id: `alert_cost_${r.id}`,
        type: "cost_spike",
        severity: r.costUsd >= baseline * (mult + 1) ? "critical" : "warning",
        runId: r.id,
        runTitle: r.title,
        message: `Run cost ${(r.costUsd / baseline).toFixed(1)}× the ${r.task} baseline`,
        firedAt: r.endedAt,
        value: r.costUsd,
        baseline,
      });
    }
  }

  return alerts.sort((a, b) => b.firedAt - a.firedAt);
}

// --- diff -----------------------------------------------------------------

/** Salient (non-session) spans in chronological order — the diffable steps. */
function salientSpans(run: Run): Span[] {
  return run.spans
    .filter((s) => s.kind !== "session")
    .slice()
    .sort((a, b) => a.startedAt - b.startedAt);
}

function signature(s: Span): string {
  return `${s.agent ?? "-"}|${s.kind}|${s.name}`;
}

/** Longest-common-subsequence alignment on step signatures. */
function alignByLCS(a: Span[], b: Span[]): [Span | null, Span | null][] {
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] =
        signature(a[i]) === signature(b[j])
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const rows: [Span | null, Span | null][] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (signature(a[i]) === signature(b[j])) {
      rows.push([a[i], b[j]]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push([a[i], null]);
      i++;
    } else {
      rows.push([null, b[j]]);
      j++;
    }
  }
  while (i < n) rows.push([a[i++], null]);
  while (j < m) rows.push([null, b[j++]]);
  return rows;
}

export function diffRuns(a: Run, b: Run): RunDiff {
  const aligned = alignByLCS(salientSpans(a), salientSpans(b));
  const rows: DiffRow[] = [];
  let divergenceIndex = -1;
  let costDelta = 0;
  let tokenDelta = 0;

  aligned.forEach(([sa, sb], idx) => {
    const ref = sa ?? sb!;
    const changes: string[] = [];

    if (!sa) changes.push("added");
    else if (!sb) changes.push("removed");
    else {
      if (sa.status !== sb.status) changes.push("status");
      if (payloadToText(sa.output) !== payloadToText(sb.output)) changes.push("output");
      if (payloadToText(sa.input) !== payloadToText(sb.input)) changes.push("input");
      const ca = sa.costUsd ?? 0;
      const cb = sb.costUsd ?? 0;
      if (Math.abs(ca - cb) > 1e-6) changes.push("cost");
      if ((sa.model ?? null) !== (sb.model ?? null)) changes.push("model");
    }

    const ca = sa?.costUsd ?? 0;
    const cb = sb?.costUsd ?? 0;
    const ta = sa?.tokens?.total ?? 0;
    const tb = sb?.tokens?.total ?? 0;
    costDelta += cb - ca;
    tokenDelta += tb - ta;

    const changed = changes.length > 0;
    // divergence = first step where behavior (not just cost) differs
    const semantic = changes.some((c) => ["added", "removed", "status", "output", "model"].includes(c));
    if (semantic && divergenceIndex === -1) divergenceIndex = idx;

    rows.push({
      key: `${idx}-${ref.id}`,
      label: ref.name,
      agent: ref.agent,
      kind: ref.kind,
      a: sa,
      b: sb,
      changed,
      changes,
      costDeltaUsd: cb - ca,
      tokenDelta: tb - ta,
    });
  });

  return { a, b, rows, divergenceIndex, costDeltaUsd: costDelta, tokenDelta };
}

// --- tree helpers (shared by UI) ------------------------------------------

export interface SpanNode {
  span: Span;
  children: SpanNode[];
  depth: number;
}

/** Build the parent/child span tree for a run (roots first, chronological). */
export function buildTree(run: Run): SpanNode[] {
  const byId = new Map<string, SpanNode>();
  for (const s of run.spans) byId.set(s.id, { span: s, children: [], depth: 0 });
  const roots: SpanNode[] = [];
  for (const node of byId.values()) {
    const pid = node.span.parentId;
    if (pid && byId.has(pid)) byId.get(pid)!.children.push(node);
    else roots.push(node);
  }
  const sortRec = (nodes: SpanNode[], depth: number) => {
    nodes.sort((a, b) => a.span.startedAt - b.span.startedAt);
    for (const n of nodes) {
      n.depth = depth;
      sortRec(n.children, depth + 1);
    }
  };
  sortRec(roots, 0);
  return roots;
}

/** Flatten a tree to a depth-annotated, pre-order list for row rendering. */
export function flattenTree(nodes: SpanNode[], acc: SpanNode[] = []): SpanNode[] {
  for (const n of nodes) {
    acc.push(n);
    flattenTree(n.children, acc);
  }
  return acc;
}

/** The agent handoff edges of a run (who @mentioned whom), in order. */
export function handoffEdges(run: Run): { from: string; to: string; at: number }[] {
  return run.spans
    .filter((s) => s.kind === "handoff" && s.handoffTo && s.agent)
    .map((s) => ({ from: s.agent as string, to: s.handoffTo as string, at: s.startedAt }))
    .sort((a, b) => a.at - b.at);
}
