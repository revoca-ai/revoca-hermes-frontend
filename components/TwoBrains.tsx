"use client";

import FadeIn from "./FadeIn";
import { Container, SectionHeading } from "./Section";

const SHARED = ["Every team's decisions, one graph", "Queryable by the whole company"];
const PRIVATE = ["Your notes, board threads, plans", "Every action — yours to see alone"];

export default function TwoBrains() {
  return (
    <section id="two-brains" className="border-t border-line bg-panel/20 py-24 sm:py-32">
      <Container>
        <SectionHeading
          eyebrow="Two brains, one agent"
          align="center"
          title={
            <>
              Revoca remembers for the company.
              <br />
              Hermes remembers for{" "}
              <em className="font-serif font-normal italic text-accent-soft">you</em>.
            </>
          }
          subtitle="Context flows in. Nothing private flows out."
        />

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1fr_auto_1.08fr]">
          {/* Shared brain */}
          <FadeIn>
            <div className="flex h-full flex-col rounded-2xl border border-line bg-canvas/50 p-6 sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-shared/30 bg-shared/10 text-shared">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="7" r="3" />
                    <circle cx="5.5" cy="16" r="2.5" />
                    <circle cx="18.5" cy="16" r="2.5" />
                    <path d="M12 10v3M9.7 15 7.5 14M14.3 15l2.2-1" />
                  </svg>
                </span>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-shared">Revoca</p>
                  <h3 className="text-[18px] font-semibold text-ink">Shared brain</h3>
                </div>
              </div>
              <ul className="mt-auto space-y-3">
                {SHARED.map((h) => (
                  <li key={h} className="flex gap-2.5 text-[14px] leading-[1.5] text-body">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-shared" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          {/* One-way boundary */}
          <FadeIn delay={0.1}>
            <div className="flex h-full flex-row items-center justify-center gap-4 py-2 lg:flex-col">
              <div className="flex flex-col items-center gap-1.5">
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-shared lg:block">in</span>
                <svg viewBox="0 0 40 24" className="h-5 w-10 rotate-90 lg:rotate-0" aria-hidden>
                  <defs>
                    <linearGradient id="flow-in" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#5ec7d6" stopOpacity="0.2" />
                      <stop offset="1" stopColor="#f5c73d" />
                    </linearGradient>
                  </defs>
                  <path d="M2 12h30" stroke="url(#flow-in)" strokeWidth="2" fill="none" strokeLinecap="round" />
                  <path d="m28 6 8 6-8 6" stroke="#f5c73d" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="flex flex-col items-center gap-1.5 opacity-60">
                <svg viewBox="0 0 40 24" className="h-5 w-10 rotate-90 lg:rotate-0" aria-hidden>
                  <path d="M8 6 2 12l6 6" stroke="#6d6555" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4 12h30" stroke="#6d6555" strokeWidth="2" fill="none" strokeLinecap="round" strokeDasharray="1 4" />
                  <line x1="19" y1="4" x2="25" y2="20" stroke="#a3382f" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-faint lg:block">never out</span>
              </div>
            </div>
          </FadeIn>

          {/* Personal brain — emphasized */}
          <FadeIn delay={0.15}>
            <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-accent/30 bg-accent/[0.04] p-6 ring-1 ring-accent/10 sm:p-7">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full"
                style={{ background: "radial-gradient(circle, rgba(245,199,61,0.12), transparent 70%)" }}
              />
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3a4 4 0 0 0-4 4 3.5 3.5 0 0 0-2 6.3V17a3 3 0 0 0 6 0" />
                    <path d="M12 3a4 4 0 0 1 4 4 3.5 3.5 0 0 1 2 6.3V17a3 3 0 0 1-6 0" />
                  </svg>
                </span>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-accent">Hermes</p>
                  <h3 className="text-[18px] font-semibold text-ink">Your private brain</h3>
                </div>
                <span className="ml-auto rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 text-[10.5px] font-medium text-accent-soft">
                  yours alone
                </span>
              </div>
              <ul className="mt-auto space-y-3">
                {PRIVATE.map((h) => (
                  <li key={h} className="flex gap-2.5 text-[14px] leading-[1.5] text-body">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>
        </div>
      </Container>
    </section>
  );
}
