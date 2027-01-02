import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The case page opens as you scroll: the picture widens from an inset frame, the title block settles, and each
 * [data-reveal] block arrives. Nothing is hidden in the markup, so without this the page is simply complete.
 */
export function useUnfold<T extends HTMLElement>(slug: string) {
  const root = useRef<T>(null);

  useGSAP(
    () => {
      const page = root.current;
      if (!page) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        // A finger already carries momentum; smoothing on top of it only trails behind.
        const scrub = window.matchMedia("(pointer: coarse)").matches ? true : 0.4;
        const opening = { start: 0, end: 320, scrub };
        const frame = page.querySelector("[data-frame]");
        if (frame) {
          gsap.fromTo(frame, { scale: 0.9, transformOrigin: "50% 0%" }, { scale: 1, ease: "none", scrollTrigger: { ...opening } });
        }
        gsap.fromTo("[data-head] > *", { y: (i: number) => 10 + i * 8 }, { y: 0, ease: "none", scrollTrigger: { ...opening } });
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((block) => {
          // Whatever is on the first screen is there to be read: it stays as it is.
          if (block.getBoundingClientRect().top + window.scrollY < window.innerHeight * 0.85) return;
          gsap.fromTo(
            block,
            { opacity: 0.15, y: 48, scale: 0.97 },
            { opacity: 1, y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: block, start: "clamp(top bottom)", end: "clamp(top 78%)", scrub } },
          );
        });
      });

      // Pictures arrive late and move everything below them.
      let timer = 0;
      const grown = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
      });
      grown.observe(page);
      return () => {
        clearTimeout(timer);
        grown.disconnect();
        media.revert();
      };
    },
    { scope: root, dependencies: [slug], revertOnUpdate: true },
  );

  return root;
}
