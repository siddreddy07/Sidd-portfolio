// The load sequence for the navbar and hero plays once per visit: not again when you come back from another page,
// and never with reduced motion.
const KEY = "intro-played";

let pending = (() => {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return !sessionStorage.getItem(KEY);
  } catch {
    return true;
  }
})();

export const introPending = () => pending;

export function introDone() {
  pending = false;
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* storage unavailable: it still won't replay until the page is reloaded */
  }
}
