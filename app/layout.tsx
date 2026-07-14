import type { Metadata } from "next";
import { Schibsted_Grotesk, Instrument_Serif, JetBrains_Mono, Press_Start_2P } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION } from "@/lib/site";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const pixel = Press_Start_2P({
  variable: "--font-pixel",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  category: "technology",
  keywords: [
    "personal AI brain",
    "executive AI agent",
    "Hermes agent",
    "second brain for founders",
    "private AI context",
    "company context layer",
    "chief of staff AI",
    "CEO copilot",
    "institutional memory",
    "Revoca",
    "Revoca-hermes",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description:
      "A personal Hermes agent for people who run the company: the whole company's context and your own private context in one place, with actions that report to you alone.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description:
      "Complete context one query away, and complete trust that private stays private. The private brain for people who run the company.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        theme: dark,
        variables: {
          colorPrimary: "#f5c73d",
          colorPrimaryForeground: "#1a1405",
          colorBackground: "#100e0a",
          colorForeground: "#f7f2e8",
          colorInput: "#17130b",
          colorInputForeground: "#f7f2e8",
          colorMuted: "#17130b",
          colorMutedForeground: "#aaa08c",
          colorNeutral: "#aaa08c",
          colorBorder: "rgba(226,194,120,0.14)",
          colorDanger: "#e5786d",
          colorSuccess: "#6fcf97",
          colorWarning: "#f5c73d",
          borderRadius: "10px",
          fontFamily: "'Schibsted Grotesk', -apple-system, system-ui, sans-serif",
          fontFamilyButtons: "'Schibsted Grotesk', -apple-system, system-ui, sans-serif",
          fontSize: "14px",
        },
        elements: {
          card: "!bg-[#100e0a] !border !border-[rgba(226,194,120,0.14)] !shadow-[0_24px_80px_rgba(0,0,0,0.7)]",
          headerTitle: "!text-[#f7f2e8]",
          headerSubtitle: "!text-[#aaa08c]",
          socialButtonsBlockButton:
            "!bg-[#17130b] !border !border-[rgba(226,194,120,0.14)] hover:!bg-[#1e1810] hover:!border-[rgba(226,194,120,0.28)] !text-[#f0e8d6] !transition-all",
          socialButtonsBlockButtonText: "!text-[#f0e8d6] !text-[13px]",
          socialButtonsBlockButtonArrow: "!text-[#aaa08c]",
          dividerLine: "!bg-[rgba(226,194,120,0.14)]",
          dividerText: "!text-[#6d6555] !text-[12px]",
          formFieldLabel: "!text-[#aaa08c] !text-[13px]",
          formFieldInput:
            "!bg-[#17130b] !border-[rgba(226,194,120,0.14)] !text-[#f7f2e8] focus:!border-[#f5c73d]/60 focus:!ring-1 focus:!ring-[#f5c73d]/20",
          formFieldInputShowPasswordButton: "!text-[#aaa08c] hover:!text-[#f0e8d6]",
          formButtonPrimary:
            "!bg-[#f5c73d] hover:!bg-[#ffdd7a] !text-[#1a1405] !font-semibold !text-[14px] !shadow-none !transition-all",
          formButtonReset: "!text-[#aaa08c] hover:!text-[#f0e8d6]",
          footerActionText: "!text-[#aaa08c]",
          footerActionLink: "!text-[#f5c73d] hover:!text-[#ffdd7a]",
          identityPreviewText: "!text-[#f0e8d6]",
          identityPreviewEditButton: "!text-[#f5c73d]",
          otpCodeFieldInput:
            "!border-[rgba(226,194,120,0.14)] !bg-[#17130b] !text-[#f7f2e8] focus:!border-[#f5c73d]/60",
          avatarBox: "!ring-1 !ring-[#f5c73d]/25",
          badge: "!bg-[#f5c73d]/15 !text-[#f5c73d]",
          formFieldSuccessText: "!text-[#6fcf97]",
          formFieldErrorText: "!text-[#e5786d] !text-[12px]",
          alert: "!border-[rgba(226,194,120,0.14)] !bg-[#17130b]",
          alertText: "!text-[13px]",
        },
      }}
    >
      <html
        lang="en"
        className={`${schibsted.variable} ${instrument.variable} ${jetbrains.variable} ${pixel.variable}`}
        suppressHydrationWarning
      >
        <body className="antialiased" suppressHydrationWarning>
          <div className="relative z-10">{children}</div>
        </body>
      </html>
    </ClerkProvider>
  );
}
