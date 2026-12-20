// Drawn leaning left, so it can sit on the top-left corner of whatever wears it.
export default function SantaHat({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" aria-hidden className={className}>
      <path d="M9 24C10 11 19 3 28 5c5 1 8 5 9 10-4-4-7-4-8-2 3 3 4 7 5 11Z" fill="#d6362f" />
      <path d="M29 13c-3 3-3 7-2 11h7c-1-5-2-9-5-11Z" fill="#a8241f" />
      <rect x="5" y="22" width="32" height="8" rx="4" fill="#fbf8f2" />
      <circle cx="36" cy="16" r="4" fill="#fbf8f2" />
    </svg>
  );
}
