import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PaperPlane from "./PaperPlane";
import "./plane.css";
import "./route.css";
import { buildRoute, flightAt, pointAt, REST, STOPS, type Route, type Stop } from "./route";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const LAST = STOPS.length - 1;
/** No flight for reduced motion, or on a screen too short to hold the stage (a phone on its side, a very small phone). */
const STILL = "(prefers-reduced-motion: reduce), (max-height: 539px), (max-width: 639px) and (max-height: 699px)";
const watchStill = (change: () => void) => {
  const query = window.matchMedia(STILL);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};
const isStill = () => window.matchMedia(STILL).matches;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export default function RouteMap() {
  const still = useSyncExternalStore(watchStill, isStill, () => false);
  return still ? <StopList /> : <Flight />;
}

function Heading() {
  return <h2 className="font-display text-[1.75rem] leading-[1.1] sm:text-4xl md:text-5xl">Where I've worked</h2>;
}

/** The two halves of a boarding card: who and when, then what was done there. */
function Details({ stop }: { stop: Stop }) {
  return (
    <>
      <div className="shrink-0 md:w-52">
        <h3 className="font-display text-[1.75rem] leading-none sm:text-[2rem]">{stop.name}</h3>
        <p className="mt-2 text-sm font-bold leading-snug sm:text-[15px]">{stop.role}</p>
        <p className="text-sm font-medium tabular-nums leading-snug opacity-70 sm:text-[15px]">{stop.when}</p>
        {stop.link && (
          <a
            href={stop.link.href}
            target="_blank"
            rel="noreferrer"
            className="group mt-1 inline-flex min-h-8 max-w-full items-center gap-1 text-sm font-bold focus-visible:outline-current"
          >
            <span className="underline decoration-[var(--graph)] decoration-2 underline-offset-4 group-hover:decoration-current">{stop.link.label}</span>
            <span aria-hidden>↗</span>
          </a>
        )}
      </div>
      <ul className="min-w-0 flex-1 space-y-1.5 border-t border-dashed border-current/25 pt-3 text-sm font-medium leading-snug sm:space-y-2 sm:text-[15px] md:border-l md:border-t-0 md:pl-7 md:pt-0">
        {stop.lines.map((text) => (
          <li key={text} className="flex items-baseline gap-2.5">
            <span aria-hidden className="size-2 shrink-0 rounded-full border-2 border-current" />
            {text}
          </li>
        ))}
      </ul>
    </>
  );
}

function StopList() {
  return (
    <>
      <Heading />
      <ol className="mt-6 space-y-3 md:mt-8">
        {STOPS.map((stop) => (
          <li key={stop.key} className="overflow-hidden rounded-2xl bg-text-primary text-bg-studio">
            <div aria-hidden className="h-1.5 bg-[var(--graph)]" />
            <div className="flex flex-col gap-3 p-4 sm:p-5 md:flex-row md:gap-7 lg:px-7">
              <Details stop={stop} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

function Flight() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [active, setActive] = useState(0);

  const route = useMemo<Route | null>(() => (size.width && size.height ? buildRoute(size.width, size.height) : null), [size]);

  useEffect(() => {
    let later = 0;
    const remeasure = () => {
      window.clearTimeout(later);
      later = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    };
    const observer = new ResizeObserver(() => {
      // It can report once more as the page is torn down.
      if (!box.current || !stage.current || !track.current) return;
      const { offsetWidth: width, offsetHeight: height } = box.current;
      setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
      track.current.style.setProperty("--stage", `${stage.current.offsetHeight}px`);
      remeasure();
    });
    observer.observe(box.current!);
    observer.observe(stage.current!);
    // Sections above load their content late and move this one, so the scroll positions are measured again.
    const page = new ResizeObserver(remeasure);
    page.observe(document.body);
    return () => {
      observer.disconnect();
      page.disconnect();
      window.clearTimeout(later);
    };
  }, []);

  useGSAP(
    () => {
      if (!route) return;
      const draw = (value: number) => {
        // GSAP reverts once more while the page is leaving, after the elements have gone.
        if (!flyer.current || !body.current || !shadow.current || !trail.current) return;
        const { s, active, air } = flightAt(route, value);
        const p = pointAt(route, s);
        // Lean into the turn: how much the path bends just ahead of the plane.
        const lean = clamp((pointAt(route, s + 24).angle - pointAt(route, s - 24).angle) * 0.9, -38, 38) * air;
        // At rest it sits just above the stop, leaving the marker in sight.
        const lift = 30 * (1 - air);
        flyer.current!.style.transform = `translate3d(${p.x.toFixed(2)}px, ${(p.y - lift).toFixed(2)}px, 0) scale(${(1 + air * 0.14).toFixed(3)})`;
        body.current!.style.transform = `rotateZ(${p.angle.toFixed(2)}deg) rotateX(${(-32 + lean).toFixed(2)}deg)`;
        shadow.current!.style.transform = `translate3d(0, ${(lift + air * 18).toFixed(1)}px, 0) scale(${(1 - air * 0.4).toFixed(3)})`;
        trail.current!.style.strokeDashoffset = `${(route.length - s).toFixed(1)}`;
        setActive(active);
      };

      const flight = { at: 0 };
      const tween = gsap.to(flight, {
        at: 1,
        ease: "none",
        onUpdate: () => draw(flight.at),
        scrollTrigger: {
          trigger: track.current,
          start: () => `top ${parseFloat(getComputedStyle(stage.current!).top) || 80}px`,
          end: () => `+=${Math.max(1, track.current!.offsetHeight - stage.current!.offsetHeight)}`,
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      });
      trigger.current = tween.scrollTrigger!;
      // A page that loads already scrolled starts where it is, with no catching up.
      tween.progress(trigger.current.progress);
      draw(flight.at);
    },
    { dependencies: [route], revertOnUpdate: true },
  );

  const go = (to: number) => {
    const i = clamp(to, 0, LAST);
    const t = trigger.current;
    if (t) window.scrollTo({ top: t.start + REST[i] * (t.end - t.start), behavior: "smooth" });
  };

  const keys = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    // At either end the arrows go back to scrolling the page.
    if (!step || active + step < 0 || active + step > LAST) return;
    e.preventDefault();
    go(active + step);
  };

  return (
    <div ref={track} className="ct-root">
      <div
        ref={stage}
        className="rm-stage"
        onKeyDown={keys}
        role="group"
        aria-label="Flight path through education and internships. Scroll, or use the arrow keys, to move between stops."
      >
        <Heading />
        <div ref={box} className="rm-map relative mt-3">
          {route && (
            <>
              <svg width={route.width} height={route.height} className="absolute inset-0 overflow-visible" aria-hidden>
                <path d={route.d} fill="none" stroke="var(--text)" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 9" />
                <path
                  ref={trail}
                  d={route.d}
                  pathLength={route.length}
                  fill="none"
                  stroke="var(--graph)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={`${route.length} ${route.length + 10}`}
                  strokeDashoffset={route.length}
                />
                {route.stations.map((s, i) => (
                  <g key={STOPS[i].key} transform={`translate(${s.x} ${s.y})`}>
                    <circle r="11" fill="var(--bg)" stroke={i <= active ? "var(--graph)" : "var(--text)"} strokeOpacity={i <= active ? 1 : 0.4} strokeWidth="3" />
                    <circle r="4" fill={i <= active ? "var(--graph)" : "var(--text)"} />
                  </g>
                ))}
              </svg>

              {/* Station names. Each button reaches over its marker, so the marker itself can be tapped. */}
              {STOPS.map((stop, i) => {
                const s = route.stations[i];
                const column = route.width / 3;
                return (
                  <button
                    key={stop.key}
                    type="button"
                    onClick={() => go(i)}
                    aria-current={i === active ? "step" : undefined}
                    className="absolute flex cursor-pointer flex-col items-center rounded-xl px-1 pb-1 pt-[2.4rem] text-center"
                    style={{ left: s.x - column / 2, top: s.y - 18, width: column }}
                  >
                    <span
                      className={`font-satoshi text-[15px] font-extrabold leading-[1.1] tracking-[-0.02em] transition-colors duration-300 sm:text-xl ${i === active ? "text-text-primary" : "text-text-secondary"}`}
                    >
                      {stop.name}
                    </span>
                    <span className="mt-1 hidden text-[13px] font-medium tabular-nums text-text-secondary sm:block">{stop.when}</span>
                  </button>
                );
              })}
            </>
          )}

          <div ref={flyer} aria-hidden className="rm-flyer" style={{ visibility: route ? "visible" : "hidden" }}>
            <div ref={shadow} className="rm-shadow" />
            <PaperPlane bodyRef={body} className="rm-plane" />
          </div>
        </div>

        {/* The boarding card. All three share one cell, so it never changes height. */}
        <div className="mt-2 overflow-hidden rounded-2xl bg-text-primary text-bg-studio">
          <div aria-hidden className="flex h-1.5 gap-1">
            {STOPS.map((stop, i) => (
              <span key={stop.key} className={`flex-1 bg-[var(--graph)] transition-opacity duration-300 ${i <= active ? "" : "opacity-25"}`} />
            ))}
          </div>
          <div className="grid p-4 sm:p-5 lg:px-7" aria-live="polite">
            {STOPS.map((stop, i) => (
              <div
                key={stop.key}
                className={`col-start-1 row-start-1 flex flex-col gap-3 transition-[opacity,visibility] duration-300 md:flex-row md:gap-7 ${i === active ? "" : "invisible opacity-0"}`}
              >
                <Details stop={stop} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden className="rm-travel" />
    </div>
  );
}
