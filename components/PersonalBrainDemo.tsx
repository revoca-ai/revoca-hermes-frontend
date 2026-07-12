"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import HermesMark from "./HermesMark";
import { Container } from "./Section";
import FadeIn from "./FadeIn";

const SHARED_SOURCES = ["#exec-pricing", "Board deck v4"];
const PRIVATE_SOURCES = ["Your red-lines memo", "1:1 notes · Dana"];

const ANSWER = [
  { text: "Legal cleared the 12% uplift Tuesday.", tag: "shared" as const },
  { text: "Only open item: the grandfather clause from your memo.", tag: "private" as const },
  { text: "Deck's at v4 — you're clear for Thursday.", tag: "shared" as const },
];

function Chip({ label, kind }: { label: string; kind: "shared" | "private" }) {
  const styles =
    kind === "private"
      ? "border-accent/30 bg-accent/10 text-accent-soft"
      : "border-shared/30 bg-shared/10 text-shared-soft";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11.5px] font-medium ${styles}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${kind === "private" ? "bg-accent" : "bg-shared"}`} />
      {label}
    </span>
  );
}

export default function PersonalBrainDemo() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setStep(9);
      return;
    }
    const at = [
      [1, 400],
      [2, 1100],
      [3, 1900],
      [4, 2600],
      [5, 3300],
      [7, 4300],
      [8, 5300],
      [9, 6000],
    ] as const;
    const timers = at.map(([s, ms]) => setTimeout(() => setStep(s), ms));
    return () => timers.forEach(clearTimeout);
  }, [inView, reduce]);

  const show = (s: number) => (step >= s ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 });

  return (
    <section id="one-query" className="border-t border-line py-24 sm:py-32">
      <Container>
        <div className="mb-12 text-center sm:mb-14">
          <FadeIn>
            <p className="mb-4 font-mono text-[12px] font-medium uppercase tracking-[0.18em] text-accent">
              One query away
            </p>
          </FadeIn>
          <FadeIn delay={0.08}>
            <h2 className="mx-auto max-w-[640px] text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[40px]">
              Ask once. The company plus{" "}
              <em className="font-serif font-normal italic text-accent-soft">what only you know</em>.
            </h2>
          </FadeIn>
          <FadeIn delay={0.16}>
            <div className="mt-5 flex items-center justify-center gap-5 text-[12.5px]">
              <span className="inline-flex items-center gap-2 text-shared-soft">
                <span className="h-2 w-2 rounded-full bg-shared" /> shared
              </span>
              <span className="inline-flex items-center gap-2 text-accent-soft">
                <span className="h-2 w-2 rounded-full bg-accent" /> private
              </span>
            </div>
          </FadeIn>
        </div>

        <FadeIn delay={0.1}>
          <div
            ref={ref}
            className="mx-auto max-w-[680px] overflow-hidden rounded-2xl border border-line bg-panel/70 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)] backdrop-blur-sm"
          >
            {/* header */}
            <div className="flex items-center justify-between border-b border-line bg-raise/60 px-5 py-3">
              <div className="flex items-center gap-2.5">
                <HermesMark className="h-5 w-5" />
                <span className="text-[13.5px] font-semibold text-ink">Hermes · your agent</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-accent">
                <svg viewBox="0 0 24 24" className="h-3 w-3 fill-none stroke-current" strokeWidth="2">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
                Private
              </span>
            </div>

            {/* body */}
            <div className="space-y-5 px-5 py-6 sm:px-7">
              {/* user query */}
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-line-strong bg-raise px-4 py-3 text-[14px] leading-[1.6] text-ink">
                  Where did Meridian pricing land, and is the board deck ready?
                </div>
              </div>

              {/* gathering context */}
              <div className="space-y-2.5">
                <motion.div animate={show(1)} transition={{ duration: 0.4 }} className="flex flex-wrap items-center gap-2">
                  <span className="w-[52px] shrink-0 text-[11px] font-medium text-shared">shared</span>
                  {SHARED_SOURCES.map((s) => (
                    <Chip key={s} label={s} kind="shared" />
                  ))}
                </motion.div>
                <motion.div animate={show(2)} transition={{ duration: 0.4 }} className="flex flex-wrap items-center gap-2">
                  <span className="w-[52px] shrink-0 text-[11px] font-medium text-accent">private</span>
                  {PRIVATE_SOURCES.map((s) => (
                    <Chip key={s} label={s} kind="private" />
                  ))}
                </motion.div>
              </div>

              {/* answer */}
              <motion.div animate={show(3)} transition={{ duration: 0.4 }} className="flex gap-3">
                <HermesMark className="mt-0.5 h-6 w-6 shrink-0" />
                <div className="space-y-2 text-[14px] leading-[1.7] text-body">
                  {ANSWER.map((seg, i) => (
                    <motion.p key={i} animate={show(3 + i)} transition={{ duration: 0.45 }} className="flex gap-2">
                      <span
                        className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${
                          seg.tag === "private" ? "bg-accent" : "bg-shared"
                        }`}
                      />
                      <span>{seg.text}</span>
                    </motion.p>
                  ))}
                </div>
              </motion.div>

              {/* tool call */}
              <motion.div animate={show(7)} transition={{ duration: 0.45 }}>
                <div className="rounded-xl border border-accent/25 bg-accent/[0.06] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
                        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
                          <path d="m3 7 9 6 9-6" />
                        </svg>
                      </span>
                      <div>
                        <p className="font-mono text-[12.5px] text-ink">
                          draft_email <span className="text-faint">→</span> Dana
                        </p>
                        <p className="text-[11.5px] text-faint">reports to you only</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11.5px] font-medium text-emerald-300">
                      {step >= 8 ? (
                        <>
                          <svg viewBox="0 0 24 24" className="h-3 w-3 fill-none stroke-current" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m5 12 5 5L20 6" />
                          </svg>
                          done
                        </>
                      ) : (
                        <>
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" style={{ animation: "status-pulse 1s ease-in-out infinite" }} />
                          running
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* privacy footer */}
              <motion.div animate={show(9)} transition={{ duration: 0.45 }} className="flex items-center gap-2.5 rounded-lg border border-line bg-raise/40 px-3.5 py-3">
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-none stroke-accent" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
                <p className="text-[12.5px] leading-[1.6] text-faint">
                  Stays <span className="text-body">only in your private brain</span>.
                </p>
              </motion.div>
            </div>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
