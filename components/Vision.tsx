import FadeIn from "./FadeIn";
import { Container } from "./Section";
import HermesMark from "./HermesMark";

/**
 * The manifesto — the whole thesis in three beats, nothing else.
 */
export default function Vision() {
  return (
    <section id="vision" className="relative overflow-hidden border-t border-line py-32 sm:py-44">
      {/* quiet gold dawn */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 46% at 50% 52%, rgba(245,199,61,0.07), transparent 70%)",
        }}
      />
      <Container className="relative flex flex-col items-center text-center">
        <FadeIn>
          <HermesMark className="mb-10 h-7 w-7 opacity-80" />
        </FadeIn>

        <FadeIn delay={0.08}>
          <p className="max-w-[780px] text-[32px] font-semibold leading-[1.14] tracking-[-0.025em] text-ink sm:text-[50px]">
            Your company is getting{" "}
            <span className="text-shared-soft">a brain</span>.
          </p>
        </FadeIn>
        <FadeIn delay={0.18}>
          <p className="mt-3 max-w-[780px] text-[32px] font-semibold leading-[1.14] tracking-[-0.025em] text-ink sm:text-[50px]">
            You deserve{" "}
            <em className="font-serif font-normal italic text-accent-soft">
              your own
            </em>
            .
          </p>
        </FadeIn>

        <FadeIn delay={0.3}>
          <div className="mt-12 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-body sm:text-[12px]">
            <span>grounded</span>
            <span className="text-accent/60">·</span>
            <span>isolated</span>
            <span className="text-accent/60">·</span>
            <span className="text-accent-soft">yours</span>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
