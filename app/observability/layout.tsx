import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HermesMark from "@/components/HermesMark";
import { OBS_ENABLED } from "@/lib/obs/enabled";

export const metadata: Metadata = {
  title: "Observability",
  description: "Trace, cost, and step-by-step replay for every Hermes agent run.",
  robots: { index: false, follow: false },
};

export default function ObservabilityLayout({ children }: { children: React.ReactNode }) {
  if (!OBS_ENABLED) notFound();
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-50 border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] w-full max-w-[1400px] items-center justify-between px-5">
          <div className="flex items-center gap-6">
            <Link href="/observability" className="flex items-center gap-2.5">
              <HermesMark className="h-[24px] w-[24px]" />
              <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                Hermes<span className="text-accent">·trace</span>
              </span>
            </Link>
            <nav className="hidden items-center gap-1 sm:flex">
              <Link
                href="/observability"
                className="rounded-md px-3 py-1.5 text-[13px] font-medium text-body transition-colors hover:bg-raise hover:text-ink"
              >
                Runs
              </Link>
              <Link
                href="/observability/diff"
                className="rounded-md px-3 py-1.5 text-[13px] font-medium text-body transition-colors hover:bg-raise hover:text-ink"
              >
                Diff
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] text-faint md:inline">
              self-hosted · OTel-GenAI
            </span>
            <Link
              href="/"
              className="rounded-md border border-line px-3 py-1.5 text-[12px] font-medium text-body transition-colors hover:text-ink"
            >
              ← Hermes
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1400px] px-5 py-7">{children}</main>
    </div>
  );
}
