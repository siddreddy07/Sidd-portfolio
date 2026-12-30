import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { SiGithub } from "react-icons/si";
import { SITE } from "../../../config/site";
import type { Activity } from "../../../lib/github";
import { BLEED, Grid } from "./grid";
import { format, monthsOf, plural } from "./year";

gsap.registerPlugin(useGSAP);

export default function ContributionGrid({ data }: { data: Activity }) {
  const { days, total, activeDays, currentStreak, bestDay } = data;
  const months = useMemo(() => monthsOf(days), [days]);
  const root = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const grid = useRef<Grid | null>(null);
  const wake = useRef(() => {});
  const motion = useRef<gsap.core.Tween | null>(null);
  const state = useRef({ p: 1, dir: 1 });
  // True once the intro has started, so the headline counts up with the squares.
  const counting = useRef(false);

  const [selected, setSelected] = useState(days.length - 1);
  const [showing, setShowing] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const day = Math.min(selected, days.length - 1);

  useEffect(() => {
    const el = plot.current!;
    const scene = (grid.current ??= new Grid(canvas.current!));
    const html = document.documentElement;
    let fit = "";
    let colour = "";
    let onScreen = true;
    let running = false;
    let moving = false;
    let shown = -1;

    const draw = (dt: number) => {
      scene.progress = state.current.p;
      scene.dir = state.current.dir;
      moving = scene.render(dt);
      const sum = counting.current && state.current.p < 1 ? scene.landed() : total;
      if (sum !== shown && figure.current) figure.current.textContent = (shown = sum).toLocaleString("en-US");
    };
    const stop = () => {
      if (running) gsap.ticker.remove(tick);
      running = false;
    };
    // The loop only runs while something is moving, and only on screen.
    function tick(_time: number, delta: number) {
      draw(Math.min(delta, 48) / 1000);
      if (!moving && !motion.current?.isActive()) stop();
    }
    wake.current = () => {
      if (running || !onScreen || document.hidden) return;
      running = true;
      gsap.ticker.add(tick);
    };

    const paint = (force = false) => {
      const styles = getComputedStyle(html);
      const accent = styles.getPropertyValue("--graph").trim();
      const next = `${accent}|${html.dataset.theme}`;
      if (next === colour && !force) return;
      colour = next;
      scene.paint(accent, styles.getPropertyValue("--text-2").trim(), html.dataset.theme !== "light");
      draw(0);
    };

    const measure = () => {
      const w = el.clientWidth;
      const next = `${w}|${w >= 600 ? window.innerHeight : window.innerHeight < 760}`;
      if (!w || next === fit) return;
      fit = next;
      const h = scene.layout(days, w);
      el.style.height = `${h}px`;
      setBox({ w, h });
      paint(true);
    };
    measure();
    document.fonts?.ready.then(() => draw(0));

    const resize = new ResizeObserver(measure);
    resize.observe(el);
    window.addEventListener("resize", measure);
    const sight = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) wake.current();
      else stop();
    });
    sight.observe(el);
    // The accent fades to the next album over 0.8s, so look again while it moves.
    let timers: number[] = [];
    const watch = new MutationObserver(() => {
      timers.forEach(clearTimeout);
      paint();
      timers = [250, 550, 950].map((ms) => window.setTimeout(paint, ms));
    });
    watch.observe(html, { attributes: true, attributeFilter: ["style", "data-theme"] });
    const back = () => wake.current();
    document.addEventListener("visibilitychange", back);

    return () => {
      stop();
      resize.disconnect();
      window.removeEventListener("resize", measure);
      sight.disconnect();
      watch.disconnect();
      timers.forEach(clearTimeout);
      document.removeEventListener("visibilitychange", back);
    };
  }, [days, total]);

  // The squares fly in the first time the grid is reached, and then stay.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        state.current.p = 0;
        wake.current();
        const tween = gsap.fromTo(state.current, { p: 0 }, { p: 1, duration: 2.6, ease: "none", paused: true, immediateRender: false });
        motion.current = tween;
        const arrive = new IntersectionObserver(
          ([e]) => {
            // Already scrolled past on load counts too, so it is there when you scroll back up.
            const past = e.boundingClientRect.top < 0;
            if (!e.isIntersecting && !past) return;
            arrive.disconnect();
            // Squares come in from the edge you are heading towards.
            state.current.dir = past ? 1 : -1;
            counting.current = true;
            if (e.isIntersecting) tween.play();
            else tween.progress(1);
            wake.current();
          },
          { rootMargin: "0px 0px -26% 0px" },
        );
        arrive.observe(plot.current!);
        return () => {
          arrive.disconnect();
          motion.current = null;
          state.current.p = 1;
          wake.current();
        };
      });
    },
    { scope: root },
  );

  useEffect(() => {
    if (grid.current) grid.current.selected = showing ? day : -1;
    wake.current();
  }, [day, showing, box]);

  const select = (i: number) => {
    setSelected(i);
    setShowing(true);
  };

  const local = (e: PointerEvent<HTMLDivElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const point = (e: PointerEvent<HTMLDivElement>) => {
    const [x, y] = local(e);
    const scene = grid.current!;
    scene.point(x, y);
    const i = scene.at(x, y);
    if (i >= 0) select(i);
    else setShowing(false);
    wake.current();
    return i;
  };
  const leave = () => {
    grid.current!.leave();
    wake.current();
  };

  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") return setShowing(false);
    const next = grid.current!.step(day, e.key);
    if (next < 0) return;
    e.preventDefault();
    motion.current?.progress(1);
    select(showing ? next : day);
  };

  const d = days[day];
  const cell = box.w ? grid.current?.centre(day) : undefined;
  const label = `${d.count ? plural(d.count, "contribution") : "No contributions"} on ${format(d.date, { day: "numeric", month: "short", year: "numeric" })}`;

  return (
    <div ref={root}>
      <h2 className="font-display text-[2rem] leading-[1.02] sm:text-5xl md:text-[3.5rem]">
        <span className="sr-only">{plural(total, "GitHub contribution")} in the last year</span>
        <span aria-hidden>
          <span ref={figure} className="tabular-nums">
            {total.toLocaleString("en-US")}
          </span>{" "}
          contributions
          <span className="text-text-secondary"> in the last year</span>
        </span>
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        Active on {plural(activeDays, "day")}. Busiest was {format(bestDay.date, { day: "numeric", month: "long" })} with {bestDay.count}.
        {currentStreak > 0 && ` On a ${currentStreak}-day streak.`}
      </p>

      <div
        ref={plot}
        role="slider"
        tabIndex={0}
        aria-label="Contribution grid. Up and down move by day, left and right by week."
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={day + 1}
        aria-valuetext={label}
        onPointerMove={(e) => e.pointerType === "mouse" && point(e)}
        onPointerDown={(e) => {
          motion.current?.progress(1);
          const i = point(e);
          if (i >= 0) grid.current!.ripple(i);
        }}
        onPointerUp={(e) => e.pointerType !== "mouse" && leave()}
        onPointerCancel={leave}
        onPointerLeave={(e) => {
          leave();
          if (e.pointerType === "mouse") setShowing(false);
        }}
        onKeyDown={key}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && select(day)}
        onBlur={() => setShowing(false)}
        className="relative mt-6 cursor-pointer touch-manipulation select-none rounded-sm focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-dashed focus-visible:outline-text-secondary"
      >
        <canvas ref={canvas} aria-hidden className="pointer-events-none absolute max-w-none" style={{ left: -BLEED.x, top: -BLEED.top }} />
        <div
          aria-hidden
          className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-full bg-text-primary px-3 py-1.5 text-xs font-medium text-bg-studio transition-opacity ${showing && cell ? "opacity-100" : "opacity-0"}`}
          // Shifted by its own width in step with its position, so it never leaves the grid.
          style={cell ? { left: cell.x, top: cell.y - 40, transform: `translateX(-${(cell.x / box.w) * 100}%)` } : { left: 0, top: 0 }}
        >
          {label}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <a href={SITE.github} target="_blank" rel="noreferrer" className="group inline-flex min-h-9 items-center gap-2 text-sm font-medium text-text-primary">
          <SiGithub aria-hidden />
          <span className="underline decoration-border-studio underline-offset-4 transition-colors group-hover:decoration-current">See it on GitHub</span>
        </a>
        <p aria-hidden className="flex items-center gap-1.5 text-xs text-text-secondary">
          Less
          {[0, 28, 50, 74, 100].map((mix) => (
            <span
              key={mix}
              className="size-2.5 rounded-[3px]"
              style={{ background: mix ? `color-mix(in oklab, var(--graph) ${mix}%, var(--bg))` : "color-mix(in srgb, var(--text) 8%, transparent)" }}
            />
          ))}
          More
        </p>
      </div>

      <p className="sr-only">
        By month: {months.map((m) => `${format(days[m.from].date, { month: "long", year: "numeric" })}, ${m.total}`).join("; ")}.
      </p>
    </div>
  );
}
