import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Phones resize the window as the address bar slides; that is not worth measuring the page again for.
ScrollTrigger.config({ ignoreMobileResize: true });

// One shared timer, so several sections growing at once cost a single re-measure.
let timer = 0;
const remeasure = () => {
  clearTimeout(timer);
  timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
};

// Every home section rises into place as it enters and drifts out of the top, tied to the scroll in both directions.
// Both happen only near the screen's edges, so whatever is being read stays at full strength. Enter and leave sit on
// separate boxes so they never fight over the same property. `clamp()` leaves the last section settled.
export default function SectionMotion({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      // A finger already carries its own momentum; smoothing on top of it only makes content trail behind.
      const scrub = window.matchMedia("(pointer: coarse)").matches ? true : 0.4;
      // A section already on screen when the page opens has nothing to arrive from; it starts at full strength.
      if (outer.current!.getBoundingClientRect().top + window.scrollY > window.innerHeight * 0.82) {
        gsap.fromTo(
          outer.current,
          { opacity: 0.3, y: 32 },
          { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: outer.current, start: "clamp(top bottom)", end: "clamp(top 82%)", scrub } },
        );
      }
      gsap.fromTo(
        inner.current,
        { opacity: 1, y: 0 },
        { opacity: 0.35, y: -24, ease: "none", immediateRender: false, scrollTrigger: { trigger: outer.current, start: "clamp(bottom 22%)", end: "bottom top", scrub } },
      );
    });
  });

  // Sections grow as data and pictures arrive; the trigger points have to be measured again when they do.
  useEffect(() => {
    const grown = new ResizeObserver(remeasure);
    grown.observe(inner.current!);
    return () => grown.disconnect();
  }, []);

  return (
    <div ref={outer}>
      <div ref={inner}>{children}</div>
    </div>
  );
}
