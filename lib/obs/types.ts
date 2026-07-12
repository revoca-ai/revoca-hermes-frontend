/**
 * Observability trace schema.
 *
 * Modeled on the OpenTelemetry GenAI semantic conventions so that any emitter —
 * a custom SDK, a self-hosted OSS collector, a SaaS exporter, or a raw OTLP
 * client — can produce compatible data. A `Run` is a trace; a `Span` is one
 * step within it. Parent/child links across spans form the "who called whom"
 * tree; `gen_ai.*`-style fields carry model, token, and cost attribution.
 */

/** Kind of step. Mirrors otel `gen_ai.operation.name` plus agent/handoff edges. */
export type SpanKind =
  | "session" // the whole deliberation / run root
  | "agent" // one agent's turn (CEO / CTO / CMO / referee)
  | "llm" // a single model completion
  | "tool" // a tool / function call
  | "retrieval" // a search / RAG lookup (revoca_search, web_search)
  | "handoff"; // an agent passing control to another agent

export type Status = "ok" | "error" | "running";

export interface TokenUsage {
  /** gen_ai.usage.input_tokens */
  prompt: number;
  /** gen_ai.usage.output_tokens */
  completion: number;
  total: number;
}

export interface Span {
  /** span_id (unique within a run). */
  id: string;
  runId: string;
  /** parent_span_id — null for the run root. Forms the trace tree. */
  parentId: string | null;
  kind: SpanKind;
  /** Human label: "CEO turn", "gpt-5.5", "revoca_search". */
  name: string;
  /** Which agent this step belongs to. null for the session root / system. */
  agent: string | null;
  status: Status;
  error?: string | null;
  /** epoch ms */
  startedAt: number;
  /** epoch ms */
  endedAt: number;

  // --- gen_ai.* model attribution (llm spans) ---
  model?: string | null;
  tokens?: TokenUsage | null;
  costUsd?: number | null;

  // --- payloads ---
  /** prompt / tool args / message text */
  input?: unknown;
  /** completion / tool result */
  output?: unknown;
  /** for handoff spans: the agent control was passed to */
  handoffTo?: string | null;
  /** free-form otel-style attributes */
  attributes?: Record<string, unknown>;
}

export interface Run {
  /** trace_id */
  id: string;
  /** the task / topic — what the run was about */
  title: string;
  /** task category, used for baselines & filtering (e.g. "exec-deliberation") */
  task: string;
  /** where it happened, e.g. "slack · #discussion" */
  surface?: string;
  status: Status;
  /** distinct agents that participated */
  agents: string[];
  /** epoch ms */
  startedAt: number;
  /** epoch ms */
  endedAt: number;
  /** rolled up from llm spans */
  tokens: TokenUsage;
  /** rolled up from llm spans (USD) */
  costUsd: number;
  spanCount: number;
  /** outcome summary, e.g. the DECISION text or the failure reason */
  outcome?: string | null;
  tags?: string[];
  spans: Span[];
}

export type AlertType = "failure" | "cost_spike" | "latency_spike";
export type AlertSeverity = "critical" | "warning";

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  runId: string;
  runTitle: string;
  message: string;
  firedAt: number;
  /** the observed value that tripped the alert (usd, ms, etc.) */
  value: number;
  /** the baseline it was compared against */
  baseline?: number;
}

/** A single aligned pair of steps in a two-run diff. */
export interface DiffRow {
  key: string;
  /** label describing the aligned step */
  label: string;
  agent: string | null;
  kind: SpanKind;
  a: Span | null;
  b: Span | null;
  /** true when the two sides differ in a way worth flagging */
  changed: boolean;
  /** what changed: status, output, cost, tokens, missing */
  changes: string[];
  costDeltaUsd: number;
  tokenDelta: number;
}

export interface RunDiff {
  a: Run;
  b: Run;
  rows: DiffRow[];
  /** index into rows of the first divergent step, or -1 */
  divergenceIndex: number;
  costDeltaUsd: number;
  tokenDelta: number;
}

/** Rolled-up numbers for the dashboard. */
export interface Aggregates {
  runCount: number;
  totalCostUsd: number;
  totalTokens: number;
  failureCount: number;
  /** cost grouped by agent, desc — answers "who spent the most" */
  spendByAgent: { agent: string; costUsd: number; tokens: number; runs: number }[];
  /** cost grouped by task */
  spendByTask: { task: string; costUsd: number; runs: number }[];
}
