/**
 * The Revoca-Hermes pixel wordmark — a retro, blocky gold lockup with a
 * layered outline echo, in the spirit of the Hermes-Agent banner.
 */
export default function HermesWordmark({ className = "" }: { className?: string }) {
  const text = "REVOCA-HERMES";
  return (
    <span className={`wordmark ${className}`} role="img" aria-label="Revoca-Hermes">
      <span aria-hidden className="wordmark__layer wordmark__echo wordmark__echo--2">
        {text}
      </span>
      <span aria-hidden className="wordmark__layer wordmark__echo wordmark__echo--1">
        {text}
      </span>
      <span className="wordmark__layer wordmark__fill">{text}</span>
    </span>
  );
}
