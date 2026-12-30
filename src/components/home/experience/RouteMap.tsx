import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { layout, lengthAt, STOPS } from "./route";

const LAST = STOPS.length - 1;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function RouteMap() {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const train = useRef<SVGGElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(() => (reduced() ? LAST : 0));

  // Where the train is, kept outside React so it can move every frame without rendering.
  const ride = useRef({ at: 0, stop: active, lengths: [0, 0, 0], drawn: reduced() });
  const trip = useRef<gsap.core.Timeline | null>(null);
  const map = useMemo(() => layout(width), [width]);

  const place = () => {
    const path = line.current!;
    const total = path.getTotalLength();
    const { at } = ride.current;
    const a = path.getPointAtLength(Math.max(0, at - 6));
    const b = path.getPointAtLength(Math.min(total, at + 6));
    const p = path.getPointAtLength(at);
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    train.current!.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${angle})`);
  };

  /** Runs the train to a station, calling at every one on the way. */
  const travel = (to: number, timeline = gsap.timeline()) => {
    const state = ride.current;
    const step = to > state.stop ? 1 : -1;
    for (let i = state.stop + step, first = true; (to - i) * step >= 0; i += step, first = false) {
      const stop = i;
      timeline.to(
        state,
        {
          at: () => state.lengths[stop],
          duration: 0.85,
          ease: "power2.inOut",
          onUpdate: place,
          onComplete: () => {
            state.stop = stop;
            setActive(stop);
          },
        },
        first ? ">" : ">0.55",
      );
    }
    return timeline;
  };

  const go = (to: number) => {
    const next = Math.min(LAST, Math.max(0, to));
    const state = ride.current;
    trip.current?.kill();
    if (!state.drawn) {
      state.drawn = true;
      gsap.set(line.current, { strokeDasharray: "none", strokeDashoffset: 0 });
    }
    setActive(next);
    if (reduced()) {
      state.stop = next;
      state.at = state.lengths[next];
      place();
      return;
    }
    // Cut off between stations: head straight for the one asked for.
    if (Math.abs(state.at - state.lengths[state.stop]) > 1 || next === state.stop) {
      state.stop = next;
      trip.current = gsap.timeline().to(state, { at: state.lengths[next], duration: 0.8, ease: "power2.inOut", onUpdate: place });
      return;
    }
    trip.current = travel(next);
  };

  useEffect(() => {
    const observer = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  // Each time the map is redrawn for a new width, measure the stations and park the train back where it was.
  useEffect(() => {
    if (!width) return;
    const state = ride.current;
    const path = line.current!;
    trip.current?.kill();
    state.lengths = map.stations.map((s) => lengthAt(path, s, map.wide));
    state.at = state.lengths[state.stop];
    place();
    setActive(state.stop);
    if (state.drawn) {
      gsap.set(path, { strokeDasharray: "none", strokeDashoffset: 0 });
      return;
    }

    const total = path.getTotalLength();
    gsap.set(path, { strokeDasharray: total, strokeDashoffset: total });
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        const intro = gsap.timeline();
        intro.to(path, {
          strokeDashoffset: 0,
          duration: 1.1,
          ease: "power2.inOut",
          onComplete: () => {
            state.drawn = true;
            gsap.set(path, { strokeDasharray: "none" });
          },
        });
        trip.current = travel(LAST, intro);
      },
      { threshold: 0.45 },
    );
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, [map, width]);

  useEffect(() => () => void trip.current?.kill(), []);

  const keys = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    go(active + step);
  };

  return (
    <div onKeyDown={keys} role="group" aria-label="Route map of education and internships. Arrow keys move between stops.">
      <div ref={box} className="relative w-full" style={{ height: width ? map.height : 320 }}>
        {width > 0 && (
          <>
            <svg width={map.width} height={map.height} className="block overflow-visible" aria-hidden>
              <path d={map.d} fill="none" stroke="var(--text)" strokeOpacity="0.1" strokeWidth="14" strokeLinecap="round" />
              <path ref={line} d={map.d} fill="none" stroke="var(--graph)" strokeWidth="14" strokeLinecap="round" />
              {map.stations.map((s, i) => (
                <g key={STOPS[i].key} transform={`translate(${s.x} ${s.y})`}>
                  <circle r="17" fill="var(--bg)" stroke="var(--text)" strokeWidth="5" />
                  <circle r="6" fill={i === active ? "var(--graph)" : "var(--text)"} />
                </g>
              ))}
              <g ref={train}>
                <rect x="-27" y="-12" width="54" height="24" rx="12" fill="var(--text)" stroke="var(--bg)" strokeWidth="3" />
                <rect x="-17" y="-5" width="9" height="10" rx="2" fill="var(--bg)" />
                <rect x="-4.5" y="-5" width="9" height="10" rx="2" fill="var(--bg)" />
                <rect x="8" y="-5" width="10" height="10" rx="5" fill="var(--graph)" />
              </g>
            </svg>

            {/* Station names. Each button reaches up over its roundel, so the marker itself can be tapped. */}
            {STOPS.map((stop, i) => {
              const s = map.stations[i];
              const column = Math.min(280, map.width * 0.3);
              return (
                <button
                  key={stop.key}
                  type="button"
                  onClick={() => go(i)}
                  aria-pressed={i === active}
                  className={`absolute cursor-pointer rounded-xl ${map.wide ? "flex flex-col items-center px-1 pb-2 pt-14 text-center" : "flex min-h-14 flex-col justify-center pr-1 text-left"}`}
                  style={map.wide ? { left: s.x - column / 2, top: s.y - 24, width: column } : { left: s.x - 22, top: s.y - 34, height: 68, width: map.width - s.x + 22, paddingLeft: 56 }}
                >
                  <span className={`font-satoshi font-extrabold leading-[1.05] tracking-[-0.025em] ${map.wide ? "text-[1.75rem]" : "text-[1.35rem]"} ${i === active ? "text-text-primary" : "text-text-secondary"}`}>
                    {stop.name}
                  </span>
                  <span className="mt-1 text-[13px] font-medium tabular-nums text-text-secondary">{stop.when}</span>
                </button>
              );
            })}
          </>
        )}
      </div>

      {/* The station sign. All three share one cell, so it never changes height. */}
      <div className="mt-2 overflow-hidden rounded-2xl bg-text-primary text-bg-studio">
        <div aria-hidden className="h-2 bg-[var(--graph)]" />
        <div className="flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center lg:gap-8 lg:px-7">
          <div className="grid min-w-0 flex-1" aria-live="polite">
            {STOPS.map((stop, i) => (
              <div
                key={stop.key}
                className={`col-start-1 row-start-1 flex flex-col gap-3 md:flex-row md:items-center md:gap-8 ${i === active ? "animate-in fade-in slide-in-from-bottom-2 duration-300" : "invisible"}`}
              >
                <div className="md:w-[45%]">
                  <h3 className="font-satoshi text-2xl font-extrabold leading-tight tracking-[-0.025em] lg:text-[1.75rem]">{stop.name}</h3>
                  <p className="mt-0.5 text-sm font-medium opacity-75">{stop.role}</p>
                </div>
                <ul className="min-w-0 space-y-1.5 text-sm font-medium leading-snug">
                  {stop.lines.map((text) => (
                    <li key={text} className="flex items-baseline gap-2.5">
                      <span aria-hidden className="size-2 shrink-0 rounded-full border-2 border-current" />
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 lg:justify-end">
            <p className="text-sm font-semibold tabular-nums lg:hidden">
              Stop {active + 1} of {STOPS.length}
            </p>
            <div className="flex gap-2">
              {[
                { label: "Previous stop", Icon: FiArrowLeft, to: active - 1 },
                { label: "Next stop", Icon: FiArrowRight, to: active + 1 },
              ].map(({ label, Icon, to }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => go(to)}
                  aria-label={label}
                  aria-disabled={to < 0 || to > LAST}
                  className="grid size-11 cursor-pointer place-items-center rounded-full border-2 border-current transition-transform active:scale-95 aria-disabled:cursor-default aria-disabled:opacity-30"
                >
                  <Icon aria-hidden className="size-5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
