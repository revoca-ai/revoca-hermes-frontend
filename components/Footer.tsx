import Link from "next/link";
import HermesMark from "./HermesMark";
import JoinWaitlistButton from "./JoinWaitlistButton";
import { GITHUB_URL, CONTACT_EMAIL } from "@/lib/site";

const columns: {
  title: string;
  links: { label: string; href?: string; external?: boolean; waitlist?: boolean }[];
}[] = [
  {
    title: "Hermes",
    links: [
      { label: "See it work", href: "#product-demo" },
      { label: "Two brains", href: "#two-brains" },
      { label: "Vision", href: "#vision" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Join the waitlist", waitlist: true },
      { label: "Revoca (shared brain)", href: "https://revocaai.xyz", external: true },
      { label: "Contact", href: `mailto:${CONTACT_EMAIL}` },
    ],
  },
  {
    title: "Resources",
    links: [{ label: "GitHub", href: GITHUB_URL, external: true }],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-panel/40">
      <div className="mx-auto w-full max-w-[1120px] px-6 py-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <HermesMark className="h-[26px] w-[26px]" />
              <span className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
                Revoca<span className="text-accent">-hermes</span>
              </span>
            </Link>
            <p className="mt-4 max-w-[280px] text-[14px] leading-[1.7] text-faint">
              The private brain for people who run the company. The whole
              org&apos;s context and your own, one query away. Yours alone.
            </p>
            <p className="mt-3 max-w-[300px] text-[12px] leading-[1.7] text-faint">
              Built on{" "}
              <a
                href="https://github.com/NousResearch/hermes-agent"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-line underline-offset-2 transition-colors hover:text-body"
              >
                Hermes Agent
              </a>{" "}
              by Nous Research (MIT). Revoca is an independent project.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="text-faint transition-colors duration-200 hover:text-ink"
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                aria-label="Email"
                className="text-faint transition-colors duration-200 hover:text-ink"
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.8">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </a>
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-faint">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.waitlist ? (
                      <JoinWaitlistButton className="cursor-pointer text-[14px] text-body transition-colors duration-200 hover:text-ink">
                        {link.label}
                      </JoinWaitlistButton>
                    ) : (
                      <a
                        href={link.href}
                        {...(link.external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="text-[14px] text-body transition-colors duration-200 hover:text-ink"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 sm:flex-row">
          <p className="text-[13px] text-faint">
            &copy; {new Date().getFullYear()} Revoca AI. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 rounded-full bg-emerald-400"
              style={{ animation: "status-pulse 2.4s ease-in-out infinite" }}
            />
            <span className="font-mono text-[12px] text-faint">Hermes online</span>
          </div>
          <p className="font-serif text-[13px] italic text-faint">
            Everything you know. Nothing you don&apos;t choose to share.
          </p>
        </div>
      </div>
    </footer>
  );
}
