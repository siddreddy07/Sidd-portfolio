import { useEffect, type RefObject } from "react";

// Parallax for everything inside `ref` marked data-y (share of the scroll) or data-x (pixels of pointer lean).
// `from` says where the layers sit at rest: the top of the page, or the box's bottom meeting the screen's.
export function useDrift(ref: RefObject<HTMLElement | null>, from: "top" | "end") {
  useEffect(() => {
    const box = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let visible = false;
    let frame = 0;
    let pointer = 0;
    let eased = 0;

    const move = () => {
      frame = 0;
      eased += (pointer - eased) * 0.08;
      const rect = box.getBoundingClientRect();
      const offset = from === "top" ? window.scrollY : Math.max(0, rect.bottom - window.innerHeight);
      box.querySelectorAll<HTMLElement | SVGElement>("[data-y]").forEach((el) => {
        el.style.transform = `translate3d(${(-eased * Number(el.dataset.x ?? 0)).toFixed(2)}px, ${(offset * Number(el.dataset.y)).toFixed(1)}px, 0)`;
      });
      if (Math.abs(pointer - eased) > 0.002) queue();
    };
    const queue = () => {
      if (!frame && visible) frame = requestAnimationFrame(move);
    };
    const onPointer = (e: PointerEvent) => {
      pointer = (e.clientX / window.innerWidth) * 2 - 1;
      queue();
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      box.toggleAttribute("data-offscreen", !visible);
      queue();
    });
    seen.observe(box);
    window.addEventListener("scroll", queue, { passive: true });
    if (mouse) window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [ref, from]);
}
