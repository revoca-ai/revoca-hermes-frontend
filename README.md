# Revoca-hermes ☤

> The private brain for the people who run the company.

Revoca-hermes is the **Hermes** layer on top of the [Revoca](https://revocaai.xyz)
context platform. Where **Revoca is the shared company brain** — one context
layer the whole org can query — **Revoca-hermes gives each executive a personal
Hermes agent**: the entire company's context *and* a private context of their
own, with actions that report to that executive alone.

The whole thesis is encoded in the theme:

- 🟡 **Gold = Hermes / your private brain** — yours alone, one query away.
- 🔵 **Cyan = Revoca / the shared company brain** — read in, never leaked out.

Context flows one way — from the shared brain into your private one. Nothing
private flows back unless you choose to promote it.

## Stack

- **Next.js 16** (App Router) · **React 19**
- **Tailwind CSS v4** (theme tokens live in `app/globals.css`)
- **Framer Motion** for the reveal / streaming animations
- **next/font** — Schibsted Grotesk (sans), Instrument Serif (serif accents),
  JetBrains Mono (mono)

No auth/analytics keys required to run — it's a self-contained marketing site.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Structure

| Path | What it is |
| --- | --- |
| `app/globals.css` | Hermes gold theme tokens + shared/cyan tokens |
| `app/layout.tsx` | Fonts + metadata |
| `app/page.tsx` | Section composition |
| `components/HermesMark.tsx` | The caduceus mark (inline SVG) |
| `components/PersonalBrainDemo.tsx` | Animated "one query away" console — the centerpiece |
| `components/TwoBrains.tsx` | Shared brain vs. private brain, with the one-way boundary |
| `components/Capabilities.tsx` | End-to-end executive workflows |
| `components/Trust.tsx` | Private-by-architecture guarantees |
| `components/HowItWorks.tsx` | Connect → provision → meet → deepen |
| `lib/site.ts` | Copy, FAQ, and links — single source of truth |

Design language is adapted from `revoca-frontend`; the narrative and theme are
re-authored for the personal-executive-brain product.
