"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import FadeIn from "./FadeIn";
import { Container, SectionHeading } from "./Section";
import HermesMark from "./HermesMark";

/* ── stage geometry (viewBox units) ─────────────────────────────── */
const W = 900;
const H = 560;

const pos = (x: number, y: number) => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
});

/* ── icons ───────────────────────────────────────────────────────── */
const stroke = "h-4 w-4 fill-none stroke-current";
const icons = {
  you: (
    <svg viewBox="0 0 24 24" className={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20c1-3.6 3.8-5.4 7-5.4s6 1.8 7 5.4" />
    </svg>
  ),
  ceo: (
    <svg viewBox="0 0 24 24" className={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 17 3.5 8l4.5 3 4-6 4 6 4.5-3L19 17z" />
      <path d="M5 20h14" />
    </svg>
  ),
  cto: (
    <svg viewBox="0 0 24 24" className={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4" />
    </svg>
  ),
  cmo: (
    <svg viewBox="0 0 24 24" className={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10v4h3l6 4.5v-13L6 10H3z" />
      <path d="M16 9c1.4 1.4 1.4 4.6 0 6M19 7c2.6 2.6 2.6 7.4 0 10" />
    </svg>
  ),
  scout: (
    <svg viewBox="0 0 24 24" className={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="6" />
      <path d="m19.5 19.5-3.2-3.2" />
    </svg>
  ),
  web: (
    <svg viewBox="0 0 24 24" className={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c-4.7 4.8-4.7 12.2 0 17M12 3.5c4.7 4.8 4.7 12.2 0 17" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Z" />
    </svg>
  ),
};

const chipIcons = {
  gmail: (
    <svg viewBox="0 0 24 24" className="h-2.5 w-2.5 fill-none stroke-current" strokeWidth="2">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" className="h-2.5 w-2.5 fill-current">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" className="h-2.5 w-2.5 fill-current">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  ),
};

/* ── wire ────────────────────────────────────────────────────────── */
type WireMode = "idle" | "down" | "up";

function Wire({
  d,
  mode,
  color = "#f5c73d",
  idle = "rgba(226,194,120,0.13)",
}: {
  d: string;
  mode: WireMode;
  color?: string;
  idle?: string;
}) {
  return (
    <>
      <path d={d} fill="none" stroke={idle} strokeWidth="1.5" />
      {mode !== "idle" && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="4 10"
          style={{
            animation: `wire-flow 0.8s linear infinite${mode === "up" ? " reverse" : ""}`,
            filter: `drop-shadow(0 0 4px ${color}66)`,
          }}
        />
      )}
    </>
  );
}

/* ── agent card ──────────────────────────────────────────────────── */
function AgentCard({
  x,
  y,
  w = 150,
  name,
  role,
  status,
  icon,
  chips,
  temp = false,
  scan = false,
}: {
  x: number;
  y: number;
  w?: number;
  name: string;
  role: string;
  status: string | null;
  icon: React.ReactNode;
  chips?: { label: string; icon: React.ReactNode; active: boolean }[];
  temp?: boolean;
  scan?: boolean;
}) {
  const active = status !== null;
  return (
    <motion.div
      className="absolute"
      style={{ ...pos(x, y), width: w }}
      initial={temp ? { opacity: 0, scale: 0.85, x: "-50%", y: "-50%" } : false}
      animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
      exit={temp ? { opacity: 0, scale: 0.85, x: "-50%", y: "-50%" } : undefined}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className={`relative overflow-hidden rounded-xl px-3 py-2.5 transition-colors duration-300 ${
          temp
            ? "border border-dashed border-accent/35 bg-panel"
            : `border bg-panel ${active ? "border-accent/45" : "border-line"}`
        }`}
      >
        {!temp && (
          <span
            title="private brain"
            className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent/80"
          />
        )}
        {scan && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-9 bg-gradient-to-b from-transparent via-accent/10 to-transparent"
            style={{ animation: "node-scan 1.6s ease-in-out infinite" }}
          />
        )}
        <div className="flex items-center gap-2">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-raise text-accent ${
              temp ? "border-accent/25" : "border-line"
            }`}
          >
            {icon}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-ink">{name}</p>
            <p className={`truncate font-mono text-[9.5px] ${active ? "text-accent" : "text-faint"}`}>
              {status ?? role}
            </p>
          </div>
        </div>
        {chips && (
          <div className="mt-2 flex gap-1">
            {chips.map((c) => (
              <span
                key={c.label}
                className={`flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[9px] transition-colors duration-300 ${
                  c.active
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-line bg-raise text-faint"
                }`}
              >
                {c.icon}
                {c.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ── the theater ─────────────────────────────────────────────────── */
const TIMELINE: [number, number][] = [
  [1, 400],
  [2, 1900],
  [3, 3100],
  [4, 4600],
  [5, 6100],
  [6, 8100],
  [7, 9700],
  [8, 11300],
];
const LOOP_AT = 13800;

const CAPTIONS: Record<number, string> = {
  0: "standing by",
  1: "you → CEO · task via gmail",
  2: "CEO reads the company brain",
  3: "briefs → CTO & CMO",
  4: "CTO → github · grounded in brain",
  5: "CMO → web + x · grounded in brain",
  6: "temps report back & dissolve",
  7: "CTO & CMO report to CEO",
  8: "CEO → you · one thread, done",
};

const s = (map: Record<number, string>, step: number) => map[step] ?? null;

export default function OrgTheater({ debugStep }: { debugStep?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(debugStep ?? 0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (debugStep != null) return;
    if (!inView) return;
    if (reduce) {
      setStep(5);
      return;
    }
    const timers = TIMELINE.map(([st, ms]) => setTimeout(() => setStep(st), ms));
    timers.push(
      setTimeout(() => {
        setStep(0);
        setCycle((c) => c + 1);
      }, LOOP_AT),
    );
    return () => timers.forEach(clearTimeout);
  }, [inView, reduce, cycle, debugStep]);

  const scoutVisible = step >= 4 && step < 7;
  const tempsVisible = step >= 5 && step < 7;

  // Which agents are actively reading the shared company brain right now.
  const groundCentral = step === 1 || step === 2 || step === 3 || step === 7;
  const groundCTO = step === 4 || step === 5 || step === 6;
  const groundCMO = step === 5 || step === 6;
  const grounding = groundCentral || groundCTO || groundCMO;

  const wires: { d: string; mode: WireMode }[] = [
    { d: "M450 52 V200", mode: step === 1 ? "down" : step === 8 ? "up" : "idle" },
    { d: "M450 200 V300 H225 V368", mode: step === 3 ? "down" : step === 7 ? "up" : "idle" },
    { d: "M450 200 V300 H675 V368", mode: step === 3 ? "down" : step === 7 ? "up" : "idle" },
  ];
  if (scoutVisible)
    wires.push({
      d: "M225 368 V452",
      mode: step === 4 || step === 5 ? "down" : step === 6 ? "up" : "idle",
    });
  if (tempsVisible) {
    wires.push(
      { d: "M675 368 V420 H585 V452", mode: step === 5 ? "down" : step === 6 ? "up" : "idle" },
      { d: "M675 368 V420 H765 V452", mode: step === 5 ? "down" : step === 6 ? "up" : "idle" },
    );
  }

  // Cyan "grounding" beams rising from the company brain into whoever is reading it.
  const CYAN = "#5ec7d6";
  const CYAN_IDLE = "rgba(94,199,214,0.16)";

  return (
    <section id="product-demo" className="border-t border-line py-24 sm:py-32">
      <Container>
        <SectionHeading
          eyebrow="Live view"
          align="center"
          title={
            <>
              One task in. A whole org{" "}
              <em className="font-serif font-normal italic text-accent-soft">at work</em>.
            </>
          }
        />

        <FadeIn delay={0.1}>
          <div className="overflow-x-auto">
            <div className="mx-auto min-w-[720px] max-w-[960px] overflow-hidden rounded-2xl border border-line bg-panel/50 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)] backdrop-blur-sm">
              {/* header */}
              <div className="flex items-center justify-between border-b border-line bg-raise/60 px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <HermesMark className="h-5 w-5" />
                  <span className="text-[13.5px] font-semibold text-ink">Your agent org</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={step}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-accent"
                  >
                    {CAPTIONS[step]}
                  </motion.span>
                </AnimatePresence>
              </div>

              {/* stage */}
              <div ref={ref} className="relative aspect-[900/560]">
                {/* faint grid */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(226,194,120,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(226,194,120,0.03) 1px, transparent 1px)",
                    backgroundSize: "36px 36px",
                  }}
                />

                {/* wires */}
                <svg
                  className="absolute inset-0 h-full w-full"
                  viewBox={`0 0 ${W} ${H}`}
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  {wires.map((w, i) => (
                    <Wire key={i} d={w.d} mode={w.mode} />
                  ))}
                  {/* company-brain grounding beams (cyan, rising from the shared brain) */}
                  <Wire d="M450 516 V300" mode={groundCentral ? "down" : "idle"} color={CYAN} idle={CYAN_IDLE} />
                  <Wire d="M225 516 V400" mode={groundCTO ? "down" : "idle"} color={CYAN} idle={CYAN_IDLE} />
                  <Wire d="M675 516 V400" mode={groundCMO ? "down" : "idle"} color={CYAN} idle={CYAN_IDLE} />
                </svg>

                {/* permanent nodes */}
                <AgentCard
                  x={450}
                  y={52}
                  w={128}
                  name="You"
                  role="founder"
                  icon={icons.you}
                  status={s({ 1: "delegating…", 8: "✓ delivered" }, step)}
                />
                <AgentCard
                  x={450}
                  y={200}
                  name="CEO"
                  role="agent manager"
                  icon={icons.ceo}
                  status={s(
                    {
                      1: "receiving…",
                      2: "splitting work…",
                      3: "briefing agents",
                      7: "synthesizing…",
                      8: "reporting to you",
                    },
                    step,
                  )}
                  chips={[
                    { label: "Gmail", icon: chipIcons.gmail, active: step === 1 || step === 2 },
                    { label: "X", icon: chipIcons.x, active: false },
                  ]}
                />
                <AgentCard
                  x={225}
                  y={368}
                  name="CTO"
                  role="engineering"
                  icon={icons.cto}
                  status={s(
                    {
                      3: "brief received",
                      4: "tool: github",
                      5: "scout working…",
                      6: "scout working…",
                      7: "reporting…",
                    },
                    step,
                  )}
                  chips={[
                    { label: "GitHub", icon: chipIcons.github, active: step >= 4 && step <= 6 },
                  ]}
                />
                <AgentCard
                  x={675}
                  y={368}
                  name="CMO"
                  role="marketing"
                  icon={icons.cmo}
                  status={s(
                    {
                      3: "brief received",
                      5: "spawning temps",
                      6: "collecting…",
                      7: "reporting…",
                    },
                    step,
                  )}
                />

                {/* temp subagents */}
                <AnimatePresence>
                  {scoutVisible && (
                    <AgentCard
                      key="scout"
                      x={225}
                      y={452}
                      w={152}
                      temp
                      scan
                      name="repo-scout"
                      role="temp"
                      icon={icons.scout}
                      status="reading repos…"
                    />
                  )}
                  {tempsVisible && (
                    <AgentCard
                      key="web"
                      x={585}
                      y={452}
                      w={152}
                      temp
                      scan
                      name="web-research"
                      role="temp"
                      icon={icons.web}
                      status="searching…"
                    />
                  )}
                  {tempsVisible && (
                    <AgentCard
                      key="xpost"
                      x={765}
                      y={452}
                      w={152}
                      temp
                      name="x-poster"
                      role="temp"
                      icon={icons.x}
                      status="posting…"
                    />
                  )}
                </AnimatePresence>

                {/* company brain — the shared foundation every agent reads from */}
                <div className="absolute inset-x-3 bottom-2.5">
                  <div
                    className={`relative flex items-center justify-between overflow-hidden rounded-lg border px-3 py-2 transition-colors duration-500 ${
                      grounding ? "border-shared/50 bg-shared/10" : "border-shared/25 bg-shared/5"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-shared-soft">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-shared"
                        style={grounding ? { animation: "status-pulse 1s ease-in-out infinite" } : undefined}
                      />
                      Revoca · company brain
                    </span>
                    <span className="font-mono text-[9.5px] text-shared/70">
                      {grounding ? "reading…" : "shared context · every brain reads"}
                    </span>
                    {grounding && (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-shared/20 to-transparent"
                        style={{ animation: "brain-sweep 2.4s linear infinite" }}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* memory rail */}
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line bg-raise/40 px-5 py-3">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-shared-soft">
                  <span className="h-1.5 w-1.5 rounded-full bg-shared" />
                  shared memory · all agents read
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-accent-soft">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  private brains · isolated
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  <span className="h-2 w-2 rounded-[3px] border border-dashed border-accent/50" />
                  temps · dissolve after task
                </span>
              </div>
            </div>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
