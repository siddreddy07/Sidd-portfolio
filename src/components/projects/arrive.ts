import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { flying } from "./flight";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The archive's arrival: the heading, then the cards as they come on screen, a row at a time. The starting state is set
 * here, before the first paint, so nothing flashes and nothing is hidden if this never runs.
 */
export function useArrival<T extends HTMLElement>() {
  const root = useRef<T>(null);

  useGSAP(
    () => {
      // Coming back from a case page: the picture flying home is the arrival.
      if (flying()) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const rise = { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", overwrite: true, clearProps: "opacity,transform" } as const;
        gsap.fromTo("[data-enter]", { opacity: 0, y: 20 }, { ...rise, stagger: 0.07 });
        gsap.set("[data-card]", { opacity: 0, y: 36 });
        ScrollTrigger.batch("[data-card]", {
          start: "top 92%",
          once: true,
          onEnter: (cards) => gsap.to(cards, { ...rise, stagger: 0.09, delay: 0.08 }),
        });
      });
    },
    { scope: root },
  );

  return root;
}
