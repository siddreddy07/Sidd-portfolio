import { useSyncExternalStore } from "react";

const WIDE = "(min-width: 1024px)";
const watch = (changed: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/** Desktop width. Each side of it has its own projects layout, and only one of the two is ever built. */
export const useWide = () => useSyncExternalStore(watch, () => window.matchMedia(WIDE).matches, () => false);
