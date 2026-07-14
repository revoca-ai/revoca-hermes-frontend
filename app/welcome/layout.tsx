import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "You're in",
  // Waitlist confirmation — never indexed.
  robots: { index: false, follow: false },
};

export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
