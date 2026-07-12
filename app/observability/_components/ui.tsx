/**
 * Shared presentational atoms for the observability surface. Pure components
 * (no hooks) so they work in both server and client trees. Colors extend the
 * Hermes theme with standard ops-dashboard status semantics.
 */
import type { SpanKind, Status } from "@/lib/obs/types";

// --- agent colors ---------------------------------------------------------

const AGENT_COLORS: Record<string, string> = {
  CEO: "#f5c73d", // Hermes gold — the closer
  CTO: "#5ec7d6", // Revoca cyan
  CMO: "#c6a2ff", // violet
  referee: "#8a8172",
  system: "#8a8172",
};

const PALETTE = ["#f5c73d", "#5ec7d6", "#c6a2ff", "#7ad6a0", "#e59a6c", "#e57ba8"];

export function agentColor(agent: string | null | undefined): string {
  if (!agent) return "#8a8172";
  if (AGENT_COLORS[agent]) return AGENT_COLORS[agent];
  let h = 0;
  for (let i = 0; i < agent.length; i++) h = (h * 31 + agent.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

// --- status ---------------------------------------------------------------

export const STATUS: Record<Status, { color: string; label: string }> = {
  ok: { color: "#6fcf97", label: "ok" },
  error: { color: "#e5786d", label: "error" },
  running: { color: "#f5c73d", label: "running" },
};

export function StatusDot({ status, size = 8 }: { status: Status; size?: number }) {
  const c = STATUS[status]?.color ?? "#8a8172";
  return (
    <span
      className="inline-block shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background: c,
        boxShadow: `0 0 0 3px ${c}22`,
        ...(status === "running" ? { animation: "status-pulse 1.4s ease-in-out infinite" } : {}),
      }}
    />
  );
}

// --- span kind ------------------------------------------------------------

export const KIND_META: Record<SpanKind, { glyph: string; label: string; color: string }> = {
  session: { glyph: "◇", label: "session", color: "#aaa08c" },
  agent: { glyph: "▸", label: "agent turn", color: "#f7f2e8" },
  llm: { glyph: "✦", label: "llm", color: "#f5c73d" },
  tool: { glyph: "⚙", label: "tool", color: "#c6a2ff" },
  retrieval: { glyph: "⌕", label: "retrieval", color: "#5ec7d6" },
  handoff: { glyph: "→", label: "handoff", color: "#e59a6c" },
};

export function KindIcon({ kind, size = 20 }: { kind: SpanKind; size?: number }) {
  const m = KIND_META[kind];
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-[6px] font-mono"
      style={{
        width: size,
        height: size,
        color: m.color,
        background: `${m.color}14`,
        border: `1px solid ${m.color}33`,
        fontSize: size * 0.6,
      }}
      title={m.label}
    >
      {m.glyph}
    </span>
  );
}

// --- chips & pills --------------------------------------------------------

export function AgentChip({
  agent,
  active,
  onClick,
  count,
}: {
  agent: string;
  active?: boolean;
  onClick?: () => void;
  count?: number;
}) {
  const c = agentColor(agent);
  const clickable = !!onClick;
  return (
    <button
      type={clickable ? "button" : undefined}
      onClick={onClick}
      disabled={!clickable}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
        clickable ? "cursor-pointer" : "cursor-default"
      }`}
      style={{
        color: c,
        borderColor: active ? c : `${c}44`,
        background: active ? `${c}22` : `${c}0d`,
      }}
    >
      <span className="inline-block h-2 w-2 rounded-full" style={{ background: c }} />
      {agent}
      {count != null && <span className="text-faint">· {count}</span>}
    </button>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "gold" | "cyan" | "danger" | "ok";
}) {
  const tones: Record<string, string> = {
    neutral: "border-line text-body",
    gold: "border-[#f5c73d44] text-accent bg-[#f5c73d0d]",
    cyan: "border-[#5ec7d644] text-shared bg-[#5ec7d60d]",
    danger: "border-[#e5786d44] text-[#e5786d] bg-[#e5786d0d]",
    ok: "border-[#6fcf9744] text-[#6fcf97] bg-[#6fcf970d]",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

// --- metric tile ----------------------------------------------------------

export function Metric({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-panel px-4 py-3.5">
      <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">{label}</div>
      <div className="mt-1.5 text-[22px] font-semibold leading-none tracking-[-0.01em]" style={{ color: accent ?? "var(--color-ink)" }}>
        {value}
      </div>
      {sub != null && <div className="mt-1 text-[12px] text-body">{sub}</div>}
    </div>
  );
}

// --- horizontal bar (for spend charts) ------------------------------------

export function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-raise">
      <div className="h-full rounded-full transition-[width]" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}
