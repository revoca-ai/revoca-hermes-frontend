"use client";

import FadeIn from "./FadeIn";
import { Container, SectionHeading } from "./Section";

const items = [
  {
    title: "Briefed by morning",
    desc: "Assembled overnight.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="13" r="6" />
        <path d="M12 10v3l2 1M9 2h6M12 5v2" />
      </svg>
    ),
  },
  {
    title: "Ask anything",
    desc: "The whole org, with sources.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.2-3.2M11 8v.01M11 11v3" />
      </svg>
    ),
  },
  {
    title: "Draft the replies",
    desc: "In your voice, saved privately.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
        <path d="M13.5 8 16 10.5" />
      </svg>
    ),
  },
  {
    title: "Pull any number",
    desc: "Live, on demand.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 20V4M4 20h16" />
        <path d="M8 16v-4M12 16V8M16 16v-6" />
      </svg>
    ),
  },
  {
    title: "Walk in ready",
    desc: "Pre-reads and memos, done.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3h9l3 3v15H6z" />
        <path d="M14 3v4h4M9 12h6M9 16h4" />
      </svg>
    ),
  },
  {
    title: "Nothing slips",
    desc: "Follow-ups tracked for you.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
];

export default function Capabilities() {
  return (
    <section id="capabilities" className="border-t border-line py-24 sm:py-32">
      <Container>
        <SectionHeading
          eyebrow="What it does"
          align="center"
          title={
            <>
              Run it all from{" "}
              <em className="font-serif font-normal italic text-accent-soft">one thread</em>
            </>
          }
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {items.map((it, i) => (
            <FadeIn key={it.title} delay={0.05 * (i % 3)}>
              <div className="group h-full rounded-xl border border-line bg-panel p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong sm:p-6">
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-raise text-body transition-colors duration-300 group-hover:text-accent">
                  {it.icon}
                </div>
                <h3 className="text-[15px] font-semibold leading-snug text-ink sm:text-[16px]">
                  {it.title}
                </h3>
                <p className="mt-1 text-[13px] leading-[1.5] text-faint">{it.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}
