"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { useUser } from "@clerk/nextjs";
import HermesMark from "@/components/HermesMark";

const EASE = [0.22, 1, 0.36, 1] as const;

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13, delayChildren: 0.1 } },
};

const rise = {
  hidden: { opacity: 0, y: 24, filter: "blur(12px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: EASE },
  },
};

const cardIn = {
  hidden: { opacity: 0, y: 36, scale: 0.965 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 1.05, ease: EASE },
  },
};

/** Gold check seal that draws itself once the card has landed. */
function Seal({ animate }: { animate: boolean }) {
  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
      <svg viewBox="0 0 48 48" className="h-16 w-16">
        <circle cx="24" cy="24" r="21" fill="rgba(245,199,61,0.06)" />
        <motion.circle
          cx="24"
          cy="24"
          r="21"
          fill="none"
          stroke="rgba(245,199,61,0.45)"
          strokeWidth="1.4"
          strokeLinecap="round"
          transform="rotate(-90 24 24)"
          initial={animate ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, delay: 1.0, ease: "easeInOut" }}
        />
        <motion.path
          d="M15.5 24.5l6 6 11-12"
          fill="none"
          stroke="#f5c73d"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={animate ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.55, delay: 1.7, ease: EASE }}
        />
      </svg>
    </div>
  );
}

export default function WelcomePage() {
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();

  // This page is only the landing spot of the hermes waitlist flow.
  // Anyone else (signed out, deep links) goes back home.
  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace("/");
  }, [isLoaded, isSignedIn, router]);

  // Tag the user so hermes-waitlist signups are identifiable inside the
  // shared Revoca user pool (Clerk dashboard → user → metadata).
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return;
    if (user.unsafeMetadata?.hermesWaitlist) return;
    user
      .update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          hermesWaitlist: true,
          hermesWaitlistAt: new Date().toISOString(),
        },
      })
      .catch(() => {});
  }, [isLoaded, isSignedIn, user]);

  const email = user?.emailAddresses?.[0]?.emailAddress ?? "";
  // Clerk names often arrive ALL-CAPS; don't shout back.
  const rawFirst = user?.firstName ?? "";
  const firstName =
    rawFirst && rawFirst === rawFirst.toUpperCase()
      ? rawFirst.charAt(0) + rawFirst.slice(1).toLowerCase()
      : rawFirst;
  const joined = user?.createdAt
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(new Date(user.createdAt))
    : null;

  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 py-20">
      {/* Atmosphere — faint grid, gold dawn, soft floor glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(226,194,120,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(226,194,120,0.04) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 72% 58% at 50% 42%, black 28%, transparent 76%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 72% 58% at 50% 42%, black 28%, transparent 76%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 48% 38% at 50% 30%, rgba(245,199,61,0.13), transparent 70%), radial-gradient(ellipse 60% 30% at 50% 100%, rgba(245,199,61,0.05), transparent 70%)",
        }}
      />

      {isLoaded && isSignedIn && (
        <motion.div
          variants={stagger}
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          className="relative flex w-full max-w-[560px] flex-col items-center text-center"
        >
          {/* Eyebrow */}
          <motion.p
            variants={rise}
            className="mb-6 font-mono text-[10.5px] uppercase tracking-[0.26em] text-accent/85"
          >
            Waitlist · confirmed
          </motion.p>

          {/* Headline */}
          <motion.h1
            variants={rise}
            className="text-[56px] font-semibold leading-[0.98] tracking-[-0.035em] text-ink sm:text-[78px]"
          >
            You&apos;re{" "}
            <em className="font-serif font-normal italic text-accent-soft">
              in.
            </em>
          </motion.h1>

          {/* Sub */}
          <motion.p
            variants={rise}
            className="mt-6 max-w-[430px] text-[16px] leading-[1.75] text-body sm:text-[17px]"
          >
            {firstName ? `${firstName}, you're` : "You're"} early, and early
            gets{" "}
            <span className="whitespace-nowrap text-ink">first access</span>{" "}
            when the doors open. We&apos;ll email you at launch.
          </motion.p>

          {/* Waitlist pass */}
          <motion.div variants={cardIn} className="mt-12 w-full max-w-[480px]">
            <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-panel/85 text-left shadow-[0_48px_140px_-48px_rgba(245,199,61,0.35)] backdrop-blur-sm">
              {/* slow sheen across the pass */}
              {!reduceMotion && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(105deg, transparent 42%, rgba(245,199,61,0.07) 50%, transparent 58%)",
                    backgroundSize: "240% 100%",
                    animation: "sheen 6s ease-in-out 1.6s infinite",
                  }}
                />
              )}

              {/* header */}
              <div className="flex items-center justify-between border-b border-line px-6 py-4 sm:px-7">
                <span className="flex items-center gap-2.5">
                  <HermesMark className="h-5 w-5" />
                  <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
                    Revoca<span className="text-accent">-hermes</span>
                  </span>
                </span>
                <span className="rounded-full border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-accent">
                  Waitlist pass
                </span>
              </div>

              {/* body */}
              <div className="flex items-center justify-between gap-6 px-6 py-6 sm:px-7 sm:py-7">
                <div className="flex min-w-0 flex-col gap-5">
                  <div>
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">
                      Registered to
                    </p>
                    <p className="mt-1.5 break-all text-[15px] font-medium text-ink">
                      {email || "—"}
                    </p>
                  </div>
                  {joined && (
                    <div>
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">
                        Since
                      </p>
                      <p className="mt-1.5 font-mono text-[13px] text-body">
                        {joined}
                      </p>
                    </div>
                  )}
                </div>
                <Seal animate={!reduceMotion} />
              </div>

              {/* footer */}
              <div className="flex flex-wrap items-center gap-1.5 border-t border-line bg-raise/40 px-6 py-3.5 sm:px-7">
                {["open source", "self-hostable", "yours alone"].map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-line bg-panel px-2.5 py-1 font-mono text-[10px] text-body"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Next steps — never a dead end */}
          <motion.div
            variants={rise}
            className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
          >
            <a
              href={`https://x.com/intent/post?text=${encodeURIComponent(
                "Just joined the waitlist for Revoca-hermes: a personal brain that knows your whole company and stays yours alone.\n\nhttps://hermes.revocaai.xyz",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-lg bg-accent px-7 py-3 text-[14px] font-semibold text-[#1a1405] shadow-[0_8px_30px_-8px_rgba(245,199,61,0.5)] transition-all duration-200 hover:bg-accent-soft"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Z" />
              </svg>
              Share on X
            </a>
            <Link
              href="/#product-demo"
              className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-panel/60 px-7 py-3 text-[14px] font-medium text-ink backdrop-blur-sm transition-colors duration-200 hover:border-accent/40 hover:text-accent-soft"
            >
              Watch it think <span aria-hidden>&rarr;</span>
            </Link>
          </motion.div>

          {/* Footnote */}
          <motion.p
            variants={rise}
            className="mt-8 font-mono text-[11px] tracking-[0.02em] text-faint"
          >
            early prototype · launching in the open
          </motion.p>
        </motion.div>
      )}
    </main>
  );
}
