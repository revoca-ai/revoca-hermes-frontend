"use client";

import FadeIn from "./FadeIn";
import { Container } from "./Section";
import { BOOKING_URL } from "@/lib/site";

const guarantees = [
  {
    title: "Private by architecture",
    desc: "A hard boundary in the system — not a setting.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3 4.5 6v5c0 4.5 3 8.4 7.5 10 4.5-1.6 7.5-5.5 7.5-10V6L12 3Z" />
        <path d="m9 12 2 2 4-4.5" />
      </svg>
    ),
  },
  {
    title: "Actions report to you alone",
    desc: "Never written to the shared brain.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2 3 6v6c0 5 3.8 8.5 9 10 5.2-1.5 9-5 9-10V6L12 2Z" />
        <path d="M12 8v4M12 15v.01" />
      </svg>
    ),
  },
  {
    title: "You decide what's shared",
    desc: "Promote a memo only when you choose.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20V8M12 8l-4 4M12 8l4 4M5 4h14" />
      </svg>
    ),
  },
];

export default function Trust() {
  return (
    <section id="trust" className="border-t border-line bg-panel/20 py-20 sm:py-28">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* Left: heading */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <FadeIn>
              <p className="mb-4 font-mono text-[12px] font-medium uppercase tracking-[0.18em] text-accent">
                Trust
              </p>
            </FadeIn>
            <FadeIn delay={0.08}>
              <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[40px]">
                Private is private.{" "}
                <em className="font-serif font-normal italic text-accent-soft">Full stop.</em>
              </h2>
            </FadeIn>
            <FadeIn delay={0.16}>
              <p className="mt-4 max-w-[400px] text-[16px] leading-[1.7] text-body">
                The line between shared and yours can never be crossed by accident.
              </p>
            </FadeIn>
            <FadeIn delay={0.22}>
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 text-[15px] font-medium text-accent transition-colors duration-200 hover:text-accent-soft"
              >
                See the trust model
                <span aria-hidden>&rarr;</span>
              </a>
            </FadeIn>
          </div>

          {/* Right: guarantees */}
          <div className="overflow-hidden rounded-2xl border border-line bg-canvas/55">
            {guarantees.map((g, i) => (
              <FadeIn key={g.title} delay={0.1 + i * 0.07}>
                <div
                  className={`group flex items-center gap-5 p-6 transition-colors duration-300 hover:bg-panel ${
                    i === guarantees.length - 1 ? "" : "border-b border-line"
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-raise text-body transition-colors duration-300 group-hover:text-accent">
                    {g.icon}
                  </div>
                  <div>
                    <h3 className="text-[16px] font-semibold text-ink">{g.title}</h3>
                    <p className="mt-1 text-[13.5px] leading-[1.5] text-body">{g.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
