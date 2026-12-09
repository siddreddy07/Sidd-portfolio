import type { NavigateFunction } from "react-router";

/**
 * Scroll to a home-page section without putting #id in the URL. From other pages, go home first.
 *
 * `scrollIntoView` alone lands short on phones: the search dialog locks the body and the on-screen keyboard resizes
 * the viewport right as the jump starts, and content above can still be settling while a long smooth scroll runs.
 * So this waits for the lock to clear, scrolls to a measured position, then re-measures once the scroll comes to
 * rest and nudges if it's off. Any touch, wheel or key press hands control back to the visitor.
 */
export function scrollToSection(id: string, navigate: NavigateFunction, pathname: string) {
  if (pathname !== "/") {
    navigate("/", { state: { section: id } });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = () => {
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.min(Math.max(0, el.getBoundingClientRect().top + window.scrollY - margin), max);
  };

  let cancelled = false;
  const stop = () => {
    cancelled = true;
    cleanup();
  };
  const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  const cleanup = () => events.forEach((e) => window.removeEventListener(e, stop));

  let started = false;
  let lastY = -1;
  let still = 0;
  let fixes = 0;
  const begin = performance.now();

  const tick = () => {
    if (cancelled) return;
    const locked = document.body.style.overflow === "hidden";
    if (!started) {
      if (locked && performance.now() - begin < 600) return void requestAnimationFrame(tick);
      started = true;
      // Listeners go on only now, so the tap that opened this doesn't cancel it.
      events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
      window.scrollTo({ top: top(), behavior: reduce ? "auto" : "smooth" });
      return void requestAnimationFrame(tick);
    }
    const y = window.scrollY;
    still = Math.abs(y - lastY) < 0.5 ? still + 1 : 0;
    lastY = y;
    if (still < 8) return void requestAnimationFrame(tick); // still moving
    if (Math.abs(top() - y) > 2 && fixes++ < 3) {
      still = 0;
      window.scrollTo({ top: top(), behavior: reduce ? "auto" : "smooth" });
      return void requestAnimationFrame(tick);
    }
    cleanup();
  };
  requestAnimationFrame(tick);
}
