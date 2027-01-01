import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { SiGithub } from "react-icons/si";
import { SITE } from "../../../config/site";
import type { Activity } from "../../../lib/github";
import { format, monthsOf, plural } from "./year";
import "./activity.css";

gsap.registerPlugin(useGSAP);

// Below this width a whole year makes squares too small to read, so the grid shows half of it at a time.
const NARROW = "(max-width: 599px)";

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches);
  useEffect(() => {
    const query = window.matchMedia(NARROW);
    const update = () => setNarrow(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return narrow;
}

export default function ContributionGrid({ data }: { data: Activity }) {
  const { days, activeDays, currentStreak, longestRun, bestDay } = data;
  const months = useMemo(() => monthsOf(days), [days]);
  const root = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const intro = useRef<gsap.core.Tween | null>(null);
  const narrow = useNarrow();

  // Empty days before the first one, so that rows stay Sunday to Saturday.
  const lead = new Date(days[0].date + "T00:00:00").getDay();
  const weeks = Math.ceil((days.length + lead) / 7);
  const cols = narrow ? Math.ceil(weeks / 2) : weeks;

  const [earlier, setEarlier] = useState(false);
  const firstCol = narrow && !earlier ? weeks - cols : 0;
  const from = Math.max(0, firstCol * 7 - lead);
  const to = Math.min(days.length - 1, (firstCol + cols) * 7 - lead - 1);
  const colOf = (i: number) => Math.floor((i + lead) / 7) - firstCol;
  const rowOf = (i: number) => (i + lead) % 7;

  const [selected, setSelected] = useState(days.length - 1);
  const [showing, setShowing] = useState(false);
  const day = Math.min(to, Math.max(from, selected));

  const monthLabels: { text: string; col: number }[] = [];
  for (const m of months) {
    // A month is named over its first full week.
    const col = Math.ceil((m.from + lead) / 7) - firstCol;
    if (col < 0 || col > cols - 2 || m.to < from) continue;
    const last = monthLabels[monthLabels.length - 1];
    if (last && col - last.col < 3) monthLabels.pop();
    monthLabels.push({ text: format(days[m.from].date, { month: "short" }), col });
  }

  // The squares arrive week by week the first time the grid is reached, and then stay.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const fills = gsap.utils.toArray<HTMLElement>(".gh-cell > i", plot.current);
        if (!fills.length) return;
        const span = Math.max(1, ...fills.map((el) => Number(el.dataset.col)));
        const tween = gsap.from(fills, {
          scale: 0,
          opacity: 0,
          duration: 0.5,
          ease: "back.out(1.6)",
          stagger: (_i: number, el: HTMLElement) => (Number(el.dataset.col) / span) * 1.1 + Number(el.dataset.row) * 0.025,
          paused: true,
        });
        intro.current = tween;
        const arrive = new IntersectionObserver(
          ([e]) => {
            // Already scrolled past on load counts too, so it is there when you scroll back up.
            const past = e.boundingClientRect.top < 0;
            if (!e.isIntersecting && !past) return;
            arrive.disconnect();
            const finish = () => gsap.set(fills, { clearProps: "transform,translate,rotate,scale,opacity" });
            if (past) {
              tween.progress(1).kill();
              finish();
            } else tween.eventCallback("onComplete", finish).play();
          },
          { rootMargin: "0px 0px -18% 0px" },
        );
        arrive.observe(plot.current!);
        return () => {
          arrive.disconnect();
          intro.current = null;
        };
      });
    },
    { scope: root },
  );

  // A tap elsewhere puts the label away (touch screens don't all move focus on tap).
  useEffect(() => {
    if (!showing) return;
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setShowing(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [showing]);

  const select = (i: number) => {
    setSelected(i);
    setShowing(true);
  };

  /** The day under the pointer, or -1 off the grid. */
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const col = Math.min(cols - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * cols)));
    const row = Math.min(6, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 7)));
    const i = (firstCol + col) * 7 + row - lead;
    return i >= 0 && i < days.length ? i : -1;
  };
  const point = (e: PointerEvent<HTMLDivElement>) => {
    const i = at(e);
    if (i >= 0) select(i);
    else setShowing(false);
  };

  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") return setShowing(false);
    const move: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7, Home: -days.length, End: days.length };
    if (!(e.key in move)) return;
    e.preventDefault();
    intro.current?.progress(1);
    const next = showing ? Math.min(days.length - 1, Math.max(0, day + move[e.key])) : day;
    if (next < from) setEarlier(true);
    else if (next > to) setEarlier(false);
    select(next);
  };

  const showBest = () => {
    const i = days.findIndex((d) => d.date === bestDay.date);
    intro.current?.progress(1);
    if (narrow && (i < from || i > to)) setEarlier(!earlier);
    select(i);
  };

  const d = days[day];
  const count = d.count ? plural(d.count, "contribution") : "No contributions";
  const date = format(d.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const across = (colOf(day) + 0.5) / cols;

  const streak = currentStreak > 0 ? currentStreak : longestRun;
  const halves = [
    { earlier: true, a: 0, b: Math.min(days.length - 1, cols * 7 - lead - 1) },
    { earlier: false, a: Math.max(0, (weeks - cols) * 7 - lead), b: days.length - 1 },
  ];
  const figure = "font-display text-[2.5rem] leading-none tabular-nums text-text-primary sm:text-5xl";
  const caption = "mt-1.5 text-[0.8125rem] leading-snug text-text-secondary sm:text-sm";

  return (
    <div ref={root} className="gh-scale mt-2 md:mt-4">
      {narrow && (
        <div role="group" aria-label="Part of the year shown" className="mb-4 grid grid-cols-2 gap-1 rounded-full border border-border-studio p-1">
          {halves.map((h) => (
            <button
              key={String(h.earlier)}
              type="button"
              aria-pressed={earlier === h.earlier}
              onClick={() => {
                setEarlier(h.earlier);
                setShowing(false);
              }}
              className={`min-h-11 rounded-full text-sm font-medium transition-colors ${earlier === h.earlier ? "bg-text-primary text-bg-studio" : "text-text-secondary"}`}
            >
              {/* A week in from each end, so a few stray days don't name the range. */}
              {format(days[h.a + 6].date, { month: "short" })} to {h.earlier ? format(days[h.b - 6].date, { month: "short" }) : "today"}
            </button>
          ))}
        </div>
      )}

      <div className={narrow ? "" : "grid grid-cols-[1.75rem_1fr]"}>
        <div aria-hidden className={`relative h-5 text-[0.6875rem] text-text-secondary ${narrow ? "" : "col-start-2"}`}>
          {monthLabels.map((m) => (
            <span key={m.col} className="absolute top-0" style={{ left: `${(m.col / cols) * 100}%` }}>
              {m.text}
            </span>
          ))}
        </div>

        {!narrow && (
          <div aria-hidden className="grid grid-rows-7 py-px text-[0.6875rem] leading-none text-text-secondary">
            {["", "Mon", "", "Wed", "", "Fri", ""].map((t, i) => (
              <span key={i} className="self-center">
                {t}
              </span>
            ))}
          </div>
        )}

        <div
          ref={plot}
          role="slider"
          tabIndex={0}
          aria-label="Contribution grid. Up and down move by day, left and right by week."
          aria-valuemin={1}
          aria-valuemax={days.length}
          aria-valuenow={day + 1}
          aria-valuetext={`${count} on ${date}`}
          onPointerMove={point}
          onPointerDown={(e) => {
            intro.current?.progress(1);
            point(e);
          }}
          onPointerCancel={() => setShowing(false)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setShowing(false)}
          onKeyDown={key}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && select(day)}
          onBlur={() => setShowing(false)}
          className="relative cursor-pointer touch-pan-y select-none rounded-sm focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-dashed focus-visible:outline-text-secondary"
        >
          <div aria-hidden className="grid grid-flow-col grid-rows-7" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {from === 0 && firstCol === 0 && Array.from({ length: lead }, (_, i) => <span key={`lead-${i}`} />)}
            {days.slice(from, to + 1).map((item, k) => {
              const i = from + k;
              return (
                <span key={item.date} className="p-px">
                  <span className="gh-cell block" data-selected={(showing && i === day) || undefined}>
                    {item.count > 0 && <i data-col={colOf(i)} data-row={rowOf(i)} style={{ background: `var(--gh-${Math.max(1, item.level)})` }} />}
                  </span>
                </span>
              );
            })}
          </div>
          <div
            aria-hidden
            className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-text-primary px-3 py-2 text-xs leading-tight text-bg-studio shadow-lg transition-opacity ${showing ? "opacity-100" : "opacity-0"}`}
            // Shifted by its own width in step with its position, so it never leaves the grid.
            style={{ left: `${across * 100}%`, bottom: `calc(${((7 - rowOf(day)) / 7) * 100}% + 6px)`, transform: `translateX(-${across * 100}%)` }}
          >
            <strong className="block text-[0.8125rem] font-semibold">{count}</strong>
            <span className="opacity-75">{date}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <a href={SITE.github} target="_blank" rel="noreferrer" className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-text-primary">
          <SiGithub aria-hidden />
          <span className="underline decoration-border-studio underline-offset-4 transition-colors group-hover:decoration-current">See it on GitHub</span>
        </a>
        <p aria-hidden className="flex items-center gap-1 text-xs text-text-secondary">
          <span className="mr-1">Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="size-2.5 rounded-[3px]" style={{ background: `var(--gh-${level})` }} />
          ))}
          <span className="ml-1">More</span>
        </p>
      </div>

      <ul className="mt-5 grid grid-cols-3 divide-x divide-border-studio border-t border-border-studio pt-5 md:mt-6 md:pt-6">
        <li className="pr-3">
          <p className={figure}>{activeDays}</p>
          <p className={caption}>active days</p>
        </li>
        <li className="px-3 sm:px-6">
          <button type="button" onClick={showBest} className="group block w-full text-left">
            <span className={`block ${figure}`}>{bestDay.count}</span>
            <span className={`block underline decoration-border-studio underline-offset-4 transition-colors group-hover:decoration-current ${caption}`}>
              on {format(bestDay.date, { day: "numeric", month: "short" })}, the busiest day
            </span>
          </button>
        </li>
        <li className="pl-3 sm:pl-6">
          <p className={figure}>{currentStreak > 0 ? currentStreak : longestRun}</p>
          <p className={caption}>{currentStreak > 0 ? "day streak, still going" : "days in the longest streak"}</p>
        </li>
      </ul>

      <p className="sr-only">
        By month: {months.map((m) => `${format(days[m.from].date, { month: "long", year: "numeric" })}, ${m.total}`).join("; ")}.
      </p>
    </div>
  );
}
