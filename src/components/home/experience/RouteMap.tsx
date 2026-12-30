import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import PaperPlane from "../contact/PaperPlane";
import "../contact/contact.css";
import "./route.css";
import { buildRoute, flightAt, pointAt, REST, STOPS, type Route } from "./route";

const LAST = STOPS.length - 1;
/** No flight for reduced motion, or on a screen too short to hold the stage (a phone on its side). */
const STILL = "(prefers-reduced-motion: reduce), (max-height: 519px)";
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

function Details({ stop }: { stop: (typeof STOPS)[number] }) {
  return (
    <>
      <div className="md:w-[45%]">
        <h3 className="font-satoshi text-xl font-extrabold leading-tight tracking-[-0.025em] sm:text-2xl lg:text-[1.75rem]">{stop.name}</h3>
        <p className="mt-0.5 text-[13px] font-medium opacity-75 sm:text-sm">
          {stop.role}
          <span aria-hidden className="md:hidden"> · </span>
          <span className="tabular-nums md:block">{stop.when}</span>
        </p>
      </div>
      <ul className="min-w-0 flex-1 space-y-1 text-[13px] font-medium leading-snug sm:space-y-1.5 sm:text-sm">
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
    <ol className="space-y-3">
      {STOPS.map((stop) => (
        <li key={stop.key} className="overflow-hidden rounded-2xl bg-text-primary text-bg-studio">
          <div aria-hidden className="h-2 bg-[var(--graph)]" />
          <div className="flex flex-col gap-3 p-4 sm:p-5 md:flex-row md:items-center md:gap-8 lg:px-7">
            <Details stop={stop} />
          </div>
        </li>
      ))}
    </ol>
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
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [active, setActive] = useState(0);
  const [parked, setParked] = useState(-1);

  const route = useMemo<Route | null>(() => (size.width && size.height ? buildRoute(size.width, size.height) : null), [size]);
  // Kept outside React, so the plane moves every frame without rendering.
  const ride = useRef({ shown: -1, pin: 80 });

  useEffect(() => {
    const observer = new ResizeObserver(([e]) => setSize({ width: Math.round(e.contentRect.width), height: Math.round(e.contentRect.height) }));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  /** How far through the track the page is scrolled, 0 to 1. */
  const progress = () => {
    const travel = track.current!.offsetHeight - stage.current!.offsetHeight;
    return clamp((ride.current.pin - track.current!.getBoundingClientRect().top) / travel, 0, 1);
  };

  useLayoutEffect(() => {
    if (!route) return;
    const state = ride.current;
    state.pin = parseFloat(getComputedStyle(stage.current!).top) || 80;
    let frame = 0;
    let last = 0;
    let bank = 0;
    let heading: number | null = null;

    const draw = (value: number, dt: number) => {
      const { s, active, parked, air } = flightAt(route, value);
      const p = pointAt(route, s);
      // Lean into the turn: how much the path bends just ahead of the plane.
      const lean = clamp((pointAt(route, s + 24).angle - pointAt(route, s - 24).angle) * 0.9, -38, 38) * air;
      const ease = heading === null ? 1 : 1 - Math.exp(-dt / 90);
      bank += (lean - bank) * ease;
      heading = p.angle;
      // At rest it hovers just above the stop, leaving the marker in sight.
      const lift = (route.wide ? 26 : 36) * (1 - air);
      const at = `translate3d(${p.x.toFixed(2)}px, ${(p.y - lift).toFixed(2)}px, 0)`;
      flyer.current!.style.transform = `${at} scale(${(1 + air * 0.18).toFixed(3)})`;
      body.current!.style.transform = `rotateZ(${p.angle.toFixed(2)}deg) rotateX(${(-32 + bank).toFixed(2)}deg)`;
      shadow.current!.style.transform = `translate3d(0, ${(lift + air * 22).toFixed(1)}px, 0) scale(${(1 - air * 0.4).toFixed(3)})`;
      trail.current!.style.strokeDashoffset = `${(route.length - s).toFixed(1)}`;
      setActive(active);
      setParked(parked);
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const target = progress();
      state.shown += (target - state.shown) * (1 - Math.exp(-dt / 110));
      const settled = Math.abs(target - state.shown) < 0.0004;
      if (settled) state.shown = target;
      draw(state.shown, dt);
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };

    // A page that loads already scrolled starts where it is, with no catching up.
    if (state.shown < 0) state.shown = progress();
    draw(state.shown, 16);
    wake();
    const resize = () => {
      state.pin = parseFloat(getComputedStyle(stage.current!).top) || 80;
      wake();
    };
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", resize);
    };
  }, [route]);

  const go = (to: number) => {
    const i = clamp(to, 0, LAST);
    const travel = track.current!.offsetHeight - stage.current!.offsetHeight;
    const top = window.scrollY + track.current!.getBoundingClientRect().top - ride.current.pin;
    window.scrollTo({ top: top + REST[i] * travel, behavior: "smooth" });
  };

  const keys = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    // At either end the arrows go back to scrolling the page.
    if (!step || active + step < 0 || active + step > LAST) return;
    e.preventDefault();
    go(active + step);
  };

  return (
    <div ref={track} className="rm-track ct-root">
      <div
        ref={stage}
        className="rm-stage"
        data-parked={parked >= 0 || undefined}
        onKeyDown={keys}
        role="group"
        aria-label="Flight path through education and internships. Scroll, or use the arrow keys, to move between stops."
      >
        <div ref={box} className="relative min-h-0 flex-1">
          {route && (
            <>
              <svg width={route.width} height={route.height} className="absolute inset-0 overflow-visible" aria-hidden>
                <path d={route.d} fill="none" stroke="var(--text)" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 10" />
                <path
                  ref={trail}
                  d={route.d}
                  pathLength={route.length}
                  fill="none"
                  stroke="var(--graph)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={`${route.length} ${route.length + 10}`}
                />
                {route.stations.map((s, i) => (
                  <g key={STOPS[i].key} transform={`translate(${s.x} ${s.y})`}>
                    <circle className="rm-ripple" data-on={i === parked || undefined} r="22" fill="none" stroke="var(--graph)" strokeWidth="2" />
                    <circle r="15" fill="var(--bg)" stroke={i <= active ? "var(--graph)" : "var(--text)"} strokeOpacity={i <= active ? 1 : 0.4} strokeWidth="3" />
                    <circle r="5" fill={i <= active ? "var(--graph)" : "var(--text)"} />
                  </g>
                ))}
              </svg>

              {/* Station names. Each button reaches over its marker, so the marker itself can be tapped. */}
              {STOPS.map((stop, i) => {
                const s = route.stations[i];
                const column = Math.min(280, route.width * 0.3);
                return (
                  <button
                    key={stop.key}
                    type="button"
                    onClick={() => go(i)}
                    aria-current={i === active ? "step" : undefined}
                    className={`absolute cursor-pointer rounded-xl ${route.wide ? "flex flex-col items-center px-1 pb-1 pt-[3.25rem] text-center" : "flex flex-col justify-center pr-1 text-left"}`}
                    style={route.wide ? { left: s.x - column / 2, top: s.y - 22, width: column } : { left: s.x - 22, top: s.y - 32, height: 64, width: route.width - s.x + 22, paddingLeft: 62 }}
                  >
                    <span
                      className={`font-satoshi font-extrabold leading-[1.05] tracking-[-0.025em] transition-colors duration-300 ${route.wide ? "text-[1.35rem] lg:text-[1.65rem]" : "text-[1.2rem]"} ${i === active ? "text-text-primary" : "text-text-secondary"}`}
                    >
                      {stop.name}
                    </span>
                    <span className="mt-1 text-[13px] font-medium tabular-nums text-text-secondary">{stop.when}</span>
                  </button>
                );
              })}
            </>
          )}

          <div ref={flyer} aria-hidden className="rm-flyer" style={{ visibility: route ? "visible" : "hidden" }}>
            <div ref={shadow} className="rm-shadow" />
            <div className="rm-bob">
              <PaperPlane bodyRef={body} className="rm-plane" />
            </div>
          </div>
        </div>

        {/* The boarding card. All three share one cell, so it never changes height. */}
        <div className="shrink-0 overflow-hidden rounded-2xl bg-text-primary text-bg-studio">
          <div aria-hidden className="flex h-2 gap-1">
            {STOPS.map((stop, i) => (
              <span key={stop.key} className={`flex-1 bg-[var(--graph)] transition-opacity duration-500 ${i <= active ? "" : "opacity-25"}`} />
            ))}
          </div>
          <div className="grid p-4 sm:p-5 lg:px-7" aria-live="polite">
            {STOPS.map((stop, i) => (
              <div
                key={stop.key}
                className={`col-start-1 row-start-1 flex flex-col gap-2 transition-[opacity,transform,visibility] duration-500 ease-out md:flex-row md:items-center md:gap-8 ${
                  i === active ? "" : `invisible opacity-0 ${i < active ? "-translate-y-3" : "translate-y-3"}`
                }`}
              >
                <Details stop={stop} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
