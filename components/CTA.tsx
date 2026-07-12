"use client";

import FadeIn from "./FadeIn";
import { Container } from "./Section";
import HermesMark from "./HermesMark";
import { BOOKING_URL, BETA_BOT_URL } from "@/lib/site";

export default function CTA() {
  return (
    <section className="relative overflow-hidden border-t border-line py-28 sm:py-36">
      {/* gold glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-full"
        style={{
          background:
            "radial-gradient(ellipse 55% 60% at 50% 0%, rgba(245,199,61,0.10), transparent 70%)",
        }}
      />
      <Container className="relative text-center">
        <FadeIn>
          <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-panel/70">
            <HermesMark className="h-8 w-8" />
          </div>
        </FadeIn>
        <FadeIn delay={0.08}>
          <h2 className="mx-auto max-w-[720px] text-[30px] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[46px]">
            Give yourself the whole company —
            <br />
            and a mind of your{" "}
            <em className="font-serif font-normal italic text-accent-soft">own</em>.
          </h2>
        </FadeIn>
        <FadeIn delay={0.16}>
          <p className="mx-auto mt-5 max-w-[520px] text-[16px] leading-[1.7] text-body">
            Revoca-hermes is rolling out to a small group of leadership design
            partners. We&apos;ll connect your shared brain, provision your
            private one, and hand you your agent.
          </p>
        </FadeIn>
        <FadeIn delay={0.22}>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-accent px-8 py-3.5 text-[15px] font-semibold text-[#1a1405] shadow-[0_8px_30px_-8px_rgba(245,199,61,0.5)] transition-all duration-200 hover:bg-accent-soft hover:shadow-[0_8px_36px_-6px_rgba(245,199,61,0.6)]"
            >
              Request access
            </a>
            <a
              href={BETA_BOT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-line-strong bg-panel/60 px-8 py-3.5 text-[15px] font-medium text-ink transition-colors duration-200 hover:border-accent/40 hover:text-accent-soft"
            >
              Try the beta
            </a>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
