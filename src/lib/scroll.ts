import type { NavigateFunction } from "react-router";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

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

  // Eased travel; the page's own smooth scrolling is held off so the two don't fight.
  const root = document.documentElement;
  let tween: gsap.core.Tween | undefined;
  const release = () => {
    root.style.scrollBehavior = "";
  };
  const travel = () => {
    const y = top();
    if (reduce) return window.scrollTo({ top: y, behavior: "instant" });
    root.style.scrollBehavior = "auto";
    const duration = gsap.utils.clamp(0.6, 1.2, Math.abs(y - window.scrollY) / 2600);
    tween = gsap.to(window, { scrollTo: { y, autoKill: false }, duration, ease: "power3.inOut", onComplete: release });
  };

  let cancelled = false;
  const stop = () => {
    cancelled = true;
    tween?.kill();
    release();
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
      travel();
      return void requestAnimationFrame(tick);
    }
    const y = window.scrollY;
    still = Math.abs(y - lastY) < 0.5 ? still + 1 : 0;
    lastY = y;
    if (still < 8) return void requestAnimationFrame(tick); // still moving
    if (Math.abs(top() - y) > 2 && fixes++ < 3) {
      still = 0;
      travel();
      return void requestAnimationFrame(tick);
    }
    cleanup();
  };
  requestAnimationFrame(tick);
}
