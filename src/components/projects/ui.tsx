// The same pills and soft tiles as the home page's project rows.
export const PILL =
  "group/pill inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-medium transition-[scale,opacity] duration-150 ease-out hover:opacity-80 active:scale-[0.97]";
export const PRIMARY = `${PILL} bg-text-primary text-bg-studio`;
export const QUIET = `${PILL} bg-surface-studio text-text-primary`;
export const NUDGE = "transition-transform duration-150 ease-out motion-safe:group-hover/pill:-translate-y-0.5 motion-safe:group-hover/pill:translate-x-0.5";

export function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 translate-x-px fill-current">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}
