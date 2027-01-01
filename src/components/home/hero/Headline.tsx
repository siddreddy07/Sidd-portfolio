import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SCENES, type Scene, type Segment } from "./scenes";
import { introPending } from "./intro";

gsap.registerPlugin(useGSAP);

// One span per letter, grouped by word so a line never breaks inside a word.
function Letters({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((word, i) =>
        /^\s+$/.test(word) ? (
          " "
        ) : (
          <span key={i} className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, j) => (
              <span key={j} data-ch={ch} className="inline-block">
                {ch}
              </span>
            ))}
          </span>
        ),
      )}
    </>
  );
}

function Part({ part, onGo }: { part: Segment; onGo: (s: Scene) => void }) {
  if (typeof part === "string") {
    return (
      <span aria-hidden>
        <Letters text={part} />
      </span>
    );
  }
  if ("note" in part) {
    return (
      <sup aria-hidden data-chrome className="ml-0.5 align-super text-[0.35em] text-text-secondary">
        {part.note}
      </sup>
    );
  }
  return (
    <button
      type="button"
      aria-label={part.label}
      onClick={() => onGo(part.go)}
      className={`group relative isolate mx-[0.12em] inline-block cursor-pointer rounded-full px-[0.4em] text-[0.7em] leading-[1.45] active:scale-95 ${
        part.primary ? "text-on-album" : "text-text-primary"
      }`}
    >
      <span
        aria-hidden
        data-chrome
        className={`absolute inset-0 -z-10 rounded-full transition-colors ${
          part.primary ? "bg-album group-hover:opacity-85" : "border border-text-secondary/50 group-hover:bg-surface-studio"
        }`}
      />
      <span aria-hidden>
        <Letters text={part.label} />
      </span>
    </button>
  );
}

const letters = (el: HTMLElement) => gsap.utils.toArray<HTMLElement>(el.querySelectorAll("[data-ch]"));

// Pairs each letter of the new sentence with the nearest unused identical letter of the old one.
function match(from: HTMLElement, to: HTMLElement) {
  const spare = letters(from).map((el) => ({ el, box: el.getBoundingClientRect(), used: false }));
  const moves: { el: HTMLElement; was: HTMLElement; x: number; y: number }[] = [];
  const fresh: HTMLElement[] = [];

  letters(to).forEach((el) => {
    const box = el.getBoundingClientRect();
    let best: (typeof spare)[number] | undefined;
    let near = Infinity;
    for (const s of spare) {
      if (s.used || s.el.dataset.ch !== el.dataset.ch) continue;
      const d = Math.hypot(s.box.left - box.left, s.box.top - box.top);
      if (d < near) [best, near] = [s, d];
    }
    if (!best) return void fresh.push(el);
    best.used = true;
    moves.push({ el, was: best.el, x: best.box.left - box.left, y: best.box.top - box.top });
  });

  return { moves, fresh, spare: spare.filter((s) => !s.used).map((s) => s.el) };
}

const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The headline does the work: going from one sentence to another, every letter the two share flies to its new place,
 * the spare ones drop away and the missing ones arrive. All sentences sit in one grid cell, so the block never
 * changes height. Pointing at a request (`preview`) raises the letters that will answer it and dims the rest.
 */
export default function Headline({ scene, preview, onGo }: { scene: Scene; preview: Scene | null; onGo: (s: Scene) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const shown = useRef<Scene>(scene);
  const running = useRef<gsap.core.Timeline | null>(null);
  const previewed = useRef(false);

  useGSAP(
    () => {
      const root = stage.current!;
      const all = gsap.utils.toArray<HTMLElement>(root.children);
      const find = (s: Scene) => all.find((el) => el.dataset.scene === s)!;
      const from = find(shown.current);
      const to = find(scene);
      const still = stillness();

      // Stop whatever is in flight and put every letter back where it belongs before measuring.
      // Skipped on a first visit, when nothing has moved yet: clearing hundreds of untouched letters restyles the
      // page once per letter, seconds of blocked load on a slow phone.
      if (running.current || previewed.current) {
        running.current?.kill();
        gsap.killTweensOf(root.querySelectorAll("[data-ch]"));
        previewed.current = false;
        gsap.set(root.querySelectorAll("[data-ch], [data-chrome]"), { clearProps: "transform,opacity" });
      }
      gsap.set(all, { autoAlpha: 0 });
      gsap.set(to, { autoAlpha: 1 });
      shown.current = scene;
      if (still) return;

      if (from === to) {
        // First visit: the sentence rises into place, once, as the middle beat of the hero's load sequence.
        if (introPending()) {
          running.current = gsap
            .timeline({ delay: 0.4 })
            .from(letters(to), { y: "0.5em", opacity: 0, duration: 0.55, ease: "power3.out", stagger: 0.012 });
        }
        return;
      }

      gsap.set(from, { autoAlpha: 1 });
      const { moves, fresh, spare } = match(from, to);
      if (moves.length) gsap.set(moves.map((m) => m.was), { opacity: 0 });

      const tl = gsap.timeline({ onComplete: () => void gsap.set(from, { autoAlpha: 0 }) });
      running.current = tl;
      // The spare letters clear the stage first, so the ones in flight have room.
      // Some sentences have nothing to drop, add or decorate, and GSAP warns about an empty target.
      if (spare.length) tl.to(spare, { y: "0.35em", scale: 0.6, opacity: 0, duration: 0.3, ease: "power2.in", stagger: 0.006 }, 0);
      const leaving = from.querySelectorAll("[data-chrome]");
      const arriving = to.querySelectorAll("[data-chrome]");
      if (leaving.length) tl.to(leaving, { opacity: 0, duration: 0.2 }, 0);
      // Two lanes: letters heading right arc over the line, letters heading left pass under it, smaller and dimmer,
      // so they never pile up in the middle. The arc (yPercent) is separate from the travel (x, y).
      moves.forEach(({ el, x, y }, i) => {
        const at = 0.08 + i * 0.022;
        const over = x <= 0;
        const reach = gsap.utils.clamp(0, 1, Math.abs(x) / 260);
        tl.fromTo(el, { x, y }, { x: 0, y: 0, duration: 0.9, ease: "power2.inOut" }, at);
        tl.to(
          el,
          {
            keyframes: {
              yPercent: [0, (over ? -62 : 48) * reach, 0],
              scale: [1, 1 + (over ? 0.16 : -0.2) * reach, 1],
              rotation: [0, (over ? 12 : -12) * reach, 0],
              opacity: [1, over ? 1 : 1 - 0.45 * reach, 1],
              easeEach: "sine.inOut",
            },
            duration: 0.9,
            ease: "none",
          },
          at,
        );
      });
      if (fresh.length) tl.fromTo(fresh, { y: "-0.35em", opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "back.out(2)", stagger: 0.025 }, 0.55);
      if (arriving.length) tl.fromTo(arriving, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.9);
    },
    { dependencies: [scene], scope: stage },
  );

  useEffect(() => {
    // Only the resting sentence previews; `shown` is already the new scene by the time a click clears `preview`.
    if (shown.current !== "rest" || (!preview && !previewed.current)) return;
    const all = gsap.utils.toArray<HTMLElement>(stage.current!.children);
    const rest = all.find((el) => el.dataset.scene === "rest")!;
    const next = preview && all.find((el) => el.dataset.scene === preview);
    const used = new Set(next ? match(rest, next).moves.map((m) => m.was) : []);
    previewed.current = !!preview;
    gsap.to(letters(rest), {
      y: (_: number, el: HTMLElement) => (used.has(el) ? "-0.07em" : "0em"),
      opacity: (_: number, el: HTMLElement) => (!preview || used.has(el) ? 1 : 0.28),
      duration: stillness() ? 0 : 0.3,
      ease: "power2.out",
      stagger: stillness() ? 0 : 0.008,
      overwrite: "auto",
    });
  }, [preview]);

  return (
    <div ref={stage} className="grid">
      {(Object.keys(SCENES) as Scene[]).map((key) => (
        <div
          key={key}
          data-scene={key}
          inert={key !== scene}
          className={`col-start-1 row-start-1 flex flex-col justify-center ${key === "rest" ? "" : "invisible"}`}
        >
          {SCENES[key].lines.map((line, i) => (
            <span key={i} className="block whitespace-nowrap">
              {line.map((part, j) => (
                <Part key={j} part={part} onGo={onGo} />
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
