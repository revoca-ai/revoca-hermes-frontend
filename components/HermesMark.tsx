/**
 * The Revoca-hermes caduceus mark — Hermes' winged staff, the classical symbol
 * of the messenger who crosses every boundary yet guards what is private.
 * Pure inline SVG so it needs no asset and inherits the gold accent.
 */
export default function HermesMark({
  className = "h-7 w-7",
  title = "Revoca-hermes",
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      role="img"
      aria-label={title}
      className={className}
    >
      <defs>
        <linearGradient id="hermes-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe693" />
          <stop offset="0.55" stopColor="#f5c73d" />
          <stop offset="1" stopColor="#b8871f" />
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke="url(#hermes-gold)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* central staff */}
        <path d="M16 6.5v20" />
        {/* orb finial */}
        <circle cx="16" cy="5" r="2.1" fill="url(#hermes-gold)" stroke="none" />
        {/* wings */}
        <path d="M16 9.5c-2.4-.2-5-1.4-6.8-3.2M16 9.5c-2 .2-4.2-.4-6-1.8M16 9.5c-1.6.3-3.4.1-5-.9" />
        <path d="M16 9.5c2.4-.2 5-1.4 6.8-3.2M16 9.5c2 .2 4.2-.4 6-1.8M16 9.5c1.6.3 3.4.1 5-.9" />
        {/* entwined serpents */}
        <path d="M16 12c-3.2 0-3.2 3.4 0 3.4s3.2 3.4 0 3.4-3.2 3.4 0 3.4" />
        <path d="M16 12c3.2 0 3.2 3.4 0 3.4s-3.2 3.4 0 3.4 3.2 3.4 0 3.4" />
      </g>
    </svg>
  );
}
