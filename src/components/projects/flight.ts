import { useEffect, useLayoutEffect, useRef } from "react";
import { useIsPresent } from "motion/react";
import { projects } from "../../data";
import { stillOf } from "./art";

// A project's picture carries from one page to the next (open, close, previous/next, browser back). The two pages are
// never on screen together, so a copy of the picture lives on <body> meanwhile and flies to wherever it belongs.
let ghost: { slug: string; el: HTMLElement; timer: number } | null = null;

export const flying = () => ghost !== null;

function drop(which = ghost) {
  if (!which) return;
  clearTimeout(which.timer);
  which.el.remove();
  if (ghost === which) ghost = null;
}

export function lift(slug: string, from: Element | null) {
  const project = projects.find((p) => p.slug === slug);
  const src = project && stillOf(project);
  if (!from || !src || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = from.getBoundingClientRect();
  // Nothing to carry if the picture is not on screen.
  if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return;
  drop();
  const el = document.createElement("div");
  el.dataset.flight = slug;
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:70;overflow:hidden;border-radius:16px;pointer-events:none;transform-origin:0 0;box-shadow:0 30px 60px -24px rgb(0 0 0 / .55)`;
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.style.cssText = "width:100%;height:100%;object-fit:cover;object-position:top";
  el.append(img);
  document.body.append(el);
  const mine = { slug, el, timer: 0 };
  // If no page claims it, it goes.
  mine.timer = window.setTimeout(() => drop(mine), 1200);
  ghost = mine;
}

/** Lift for a plain left click only: other clicks open a new tab and this page stays. */
export function takeOff(slug: string, e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }, from: Element | null) {
  if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) lift(slug, from);
}

/** Makes an element the place where this project's picture lands. `scroll` brings it into view first. */
export function useLanding<T extends HTMLElement>(slug: string, scroll = false) {
  const ref = useRef<T>(null);

  // Out of sight before the first paint, so the picture is never there twice.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || ghost?.slug !== slug) return;
    el.style.visibility = "hidden";
    return () => {
      el.style.visibility = "";
    };
  }, [slug]);

  useEffect(() => {
    const mine = ghost;
    const el = ref.current;
    if (!el || !mine || mine.slug !== slug) return;
    // A frame later the page has set its scroll position.
    const frame = requestAnimationFrame(() => {
      const target = el.querySelector("[data-frame]") ?? el;
      if (scroll) target.scrollIntoView({ block: "center", behavior: "instant" });
      const to = target.getBoundingClientRect();
      const from = mine.el.getBoundingClientRect();
      const done = () => {
        el.style.visibility = "";
        drop(mine);
      };
      if (!to.width || !to.height) return done();
      clearTimeout(mine.timer);
      Object.assign(mine.el.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
      const flight = mine.el.animate(
        [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` }, { transform: "none" }],
        { duration: 600, easing: "cubic-bezier(0.77, 0, 0.175, 1)", fill: "backwards" },
      );
      flight.onfinish = done;
      mine.timer = window.setTimeout(done, 900);
    });
    return () => cancelAnimationFrame(frame);
  }, [slug, scroll]);

  return ref;
}

/** As a case page starts to leave for another projects page, its picture goes with the visitor. */
export function useDeparture(slug: string, media: { current: HTMLElement | null }) {
  const present = useIsPresent();
  useLayoutEffect(() => {
    // A click that already lifted a picture wins.
    if (present || ghost || !window.location.pathname.startsWith("/projects")) return;
    lift(slug, media.current?.querySelector("[data-frame]") ?? null);
  }, [present, slug, media]);
}
