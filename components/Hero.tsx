"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BOOKING_URL } from "@/lib/site";
import HermesWordmark from "./HermesWordmark";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="product" className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 pb-16 pt-[88px]">
      {/* Atmosphere: faint grid + top gold glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(226,194,120,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(226,194,120,0.045) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 75% 60% at 50% 35%, black 30%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 60% at 50% 35%, black 30%, transparent 78%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 46% 42% at 50% 40%, rgba(245,199,61,0.12), transparent 72%)",
        }}
      />

      <motion.div
        variants={stagger}
        initial={reduceMotion ? false : "hidden"}
        animate="show"
        className="relative flex w-full max-w-[900px] flex-col items-center text-center"
      >
        <motion.span
          variants={fadeUp}
          className="mb-8 rounded-full border border-line bg-panel/70 px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-body backdrop-blur-sm"
        >
          Personal brain · built on Revoca
        </motion.span>

        {/* Pixel banner — the signature */}
        <motion.div
          variants={fadeUp}
          style={{ containerType: "inline-size" }}
          className="relative mb-9 w-full max-w-[820px] rounded-2xl border border-line-strong bg-[#0b0a07] px-6 py-9 shadow-[0_40px_120px_-40px_rgba(245,199,61,0.25)] sm:py-12"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{
              backgroundImage:
                "linear-gradient(rgba(245,199,61,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(245,199,61,0.05) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <HermesWordmark className="relative" />
        </motion.div>

        <motion.p
          variants={fadeUp}
          className="mb-9 max-w-[440px] text-[16px] leading-[1.6] text-body sm:text-[18px]"
        >
          The whole company in your head. Plus a mind that&apos;s{" "}
          <em className="font-serif italic text-accent-soft">only yours</em>.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-col items-center gap-3 sm:flex-row">
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-accent px-7 py-3 text-[15px] font-semibold text-[#1a1405] shadow-[0_8px_30px_-8px_rgba(245,199,61,0.5)] transition-all duration-200 hover:bg-accent-soft"
          >
            Request access
          </a>
          <a
            href="#product-demo"
            className="rounded-lg border border-line-strong bg-panel/60 px-7 py-3 text-[15px] font-medium text-ink backdrop-blur-sm transition-colors duration-200 hover:border-accent/40 hover:text-accent-soft"
          >
            See it think &rarr;
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
