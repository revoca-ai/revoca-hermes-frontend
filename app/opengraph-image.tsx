import { ImageResponse } from "next/og";

/**
 * The OG / Twitter card for hermes.revocaai.xyz — generated at build time.
 * Mirrors the hero: dark canvas, faint gold grid, caduceus mark, and the
 * two-line brand statement.
 */
export const alt =
  "Revoca-hermes: the private brain for people who run the company";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GOLD = "#f5c73d";
const GOLD_SOFT = "#ffdd7a";
const INK = "#f7f2e8";
const BODY = "#aaa08c";
const CANVAS = "#0a0908";
const LINE = "rgba(226,194,120,0.16)";

/** Fetch a subsetted TTF from Google Fonts (build-time only). */
async function loadFont(family: string, text: string): Promise<ArrayBuffer> {
  const url = `https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const resource = css.match(
    /src: url\((.+?)\) format\('(opentype|truetype)'\)/,
  );
  if (!resource) throw new Error(`font not found: ${family}`);
  const res = await fetch(resource[1]);
  if (!res.ok) throw new Error(`font fetch failed: ${family}`);
  return res.arrayBuffer();
}

const TITLE = "The whole company in your head.";
const ACCENT = "Plus a mind that’s only yours.";
const WORDMARK = "Revoca-hermes";
const BADGE = "PERSONAL BRAIN · BUILT ON REVOCA";
const FOOTER = "hermes.revocaai.xyz · early prototype";

export default async function Image() {
  const [sans, serif, mono] = await Promise.all([
    loadFont("Schibsted+Grotesk:wght@600", TITLE + WORDMARK),
    loadFont("Instrument+Serif:ital,wght@1,400", ACCENT),
    loadFont("JetBrains+Mono:wght@500", BADGE + FOOTER),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: CANVAS,
          backgroundImage:
            `linear-gradient(${LINE.replace("0.16", "0.05")} 1px, transparent 1px), ` +
            `linear-gradient(90deg, ${LINE.replace("0.16", "0.05")} 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          fontFamily: "Schibsted Grotesk",
        }}
      >
        {/* gold dawn */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            background:
              "radial-gradient(ellipse 46% 42% at 50% 36%, rgba(245,199,61,0.14), transparent 72%)",
          }}
        />

        {/* badge */}
        <div
          style={{
            display: "flex",
            border: `1px solid ${LINE}`,
            borderRadius: 999,
            padding: "10px 26px",
            fontFamily: "JetBrains Mono",
            fontSize: 20,
            letterSpacing: 5,
            color: BODY,
            marginBottom: 44,
          }}
        >
          {BADGE}
        </div>

        {/* mark + wordmark */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            marginBottom: 40,
          }}
        >
          <svg width="72" height="72" viewBox="0 0 32 32">
            <g
              fill="none"
              stroke={GOLD}
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 6.5v20" />
              <circle cx="16" cy="5" r="2.1" fill={GOLD} stroke="none" />
              <path d="M16 9.5c-2.4-.2-5-1.4-6.8-3.2M16 9.5c-2 .2-4.2-.4-6-1.8M16 9.5c-1.6.3-3.4.1-5-.9" />
              <path d="M16 9.5c2.4-.2 5-1.4 6.8-3.2M16 9.5c2 .2 4.2-.4 6-1.8M16 9.5c1.6.3 3.4.1 5-.9" />
              <path d="M16 12c-3.2 0-3.2 3.4 0 3.4s3.2 3.4 0 3.4-3.2 3.4 0 3.4" />
              <path d="M16 12c3.2 0 3.2 3.4 0 3.4s-3.2 3.4 0 3.4 3.2 3.4 0 3.4" />
            </g>
          </svg>
          <div style={{ display: "flex", fontSize: 54, fontWeight: 600 }}>
            <span style={{ color: INK }}>Revoca</span>
            <span style={{ color: GOLD }}>-hermes</span>
          </div>
        </div>

        {/* statement */}
        <div
          style={{
            display: "flex",
            fontSize: 58,
            fontWeight: 600,
            color: INK,
            letterSpacing: -1.5,
          }}
        >
          {TITLE}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: "Instrument Serif",
            fontStyle: "italic",
            fontSize: 56,
            color: GOLD_SOFT,
            marginTop: 10,
          }}
        >
          {ACCENT}
        </div>

        {/* footer */}
        <div
          style={{
            position: "absolute",
            bottom: 42,
            display: "flex",
            fontFamily: "JetBrains Mono",
            fontSize: 22,
            color: BODY,
          }}
        >
          {FOOTER}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Schibsted Grotesk", data: sans, weight: 600, style: "normal" },
        { name: "Instrument Serif", data: serif, weight: 400, style: "italic" },
        { name: "JetBrains Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}
