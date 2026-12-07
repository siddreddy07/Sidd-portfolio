import { useMemo, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform, type Variants } from "motion/react";
import { SiGithub } from "react-icons/si";
import { SITE } from "../../config/site";
import { useActivity, type Activity, type Day } from "../../lib/github";
import Section from "../ui/Section";
import CountUp from "../ui/CountUp";

// The last year on GitHub as a film poster that fits on one screen. The artwork is drawn from the real data: each ray
// of the sunrise is a month and each tower in the city is a week. It is lit in the album colour of the song on the
// Spotify card (--graph; green when Spotify is unreachable) and is always a night scene, in both themes.

const EASE = [0.22, 1, 0.36, 1] as const;
const FRAME = "h-[min(31rem,calc(100svh-11rem))] min-h-[24rem] w-full rounded-2xl";
const mix = (percent: number, other = "#07070a") => `color-mix(in srgb, var(--graph) ${percent}%, ${other})`;

const date = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function weeksOf(days: Day[]) {
  const weeks: { from: string; count: number }[] = [];
  days.forEach((d, i) => {
    if (i === 0 || new Date(d.date + "T00:00:00").getDay() === 0) weeks.push({ from: d.date, count: 0 });
    weeks[weeks.length - 1].count += d.count;
  });
  return weeks;
}

function monthsOf(days: Day[]) {
  const months = new Map<string, number>();
  for (const d of days) months.set(d.date.slice(0, 7), (months.get(d.date.slice(0, 7)) ?? 0) + d.count);
  return [...months.values()].slice(-12);
}

const rise: Variants = {
  down: { y: 90, opacity: 0 },
  up: { y: 0, opacity: 1, transition: { duration: 1.4, ease: EASE } },
};

function Sunrise({ months }: { months: number[] }) {
  const peak = Math.max(1, ...months);
  return (
    <motion.svg aria-hidden variants={rise} viewBox="-200 -200 400 200" preserveAspectRatio="xMidYMax meet" className="size-full overflow-visible">
      {months.map((total, i) => {
        const angle = Math.PI * (1 + (i + 0.5) / months.length);
        const reach = 98 + Math.sqrt(total / peak) * 92;
        return (
          <motion.line
            key={i}
            x1={Math.cos(angle) * 92}
            y1={Math.sin(angle) * 92}
            x2={Math.cos(angle) * reach}
            y2={Math.sin(angle) * reach}
            stroke={mix(80, "#fff")}
            strokeWidth={5}
            strokeLinecap="round"
            variants={{ down: { pathLength: 0, opacity: 0 }, up: { pathLength: 1, opacity: 0.75, transition: { duration: 0.7, delay: 0.5 + i * 0.07 } } }}
          />
        );
      })}
      <defs>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: mix(45, "#fff") }} />
          <stop offset="1" style={{ stopColor: "var(--graph)" }} />
        </linearGradient>
        {/* Widening slits near the horizon, as on old posters. */}
        <mask id="slits">
          <rect x="-90" y="-90" width="180" height="180" fill="#fff" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="-90" y={-48 + i * 11} width="180" height={1.5 + i * 1.2} fill="#000" />
          ))}
        </mask>
      </defs>
      {/* Only the half above the horizon: the rest would spill over the credits. */}
      <path d="M-80 0A80 80 0 0 1 80 0Z" fill="url(#sun)" mask="url(#slits)" />
    </motion.svg>
  );
}

function City({ weeks, onWeek }: { weeks: { from: string; count: number }[]; onWeek: (i: number | null) => void }) {
  const peak = Math.max(1, ...weeks.map((w) => w.count));
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${weeks.length * 10} 100`}
      preserveAspectRatio="none"
      className="size-full"
      onPointerLeave={() => onWeek(null)}
    >
      {weeks.map((week, i) => {
        const height = 10 + Math.sqrt(week.count / peak) * 86;
        const top = 100 - height;
        return (
          <motion.g
            key={week.from}
            className="group"
            onPointerEnter={() => onWeek(i)}
            onPointerDown={() => onWeek(i)}
            variants={{ down: { y: height }, up: { y: 0, transition: { duration: 0.9, delay: 0.25 + i * 0.012, ease: EASE } } }}
          >
            <rect x={i * 10} y={0} width={10} height={100} fill="transparent" />
            <rect x={i * 10 - 0.2} y={top} width={10.4} height={height} fill="#050507" />
            {/* Roofline catches the sunrise, and brightens under the pointer. */}
            <rect x={i * 10} y={top} width={10} height={0.9} className="fill-(--graph) opacity-60 group-hover:opacity-100" />
            {week.count > 0 &&
              Array.from({ length: Math.min(8, Math.floor(height / 9)) }, (_, floor) =>
                // A fixed pattern, so the same windows stay lit between renders.
                (i * 7 + floor * 3) % 4 === 0 || floor === 0 ? null : (
                  <rect key={floor} x={i * 10 + 3 + ((i + floor) % 2) * 2} y={top + floor * 9} width={2} height={2.6} className="fill-(--graph) group-hover:fill-white" />
                ),
              )}
          </motion.g>
        );
      })}
    </svg>
  );
}

// Leans towards the mouse like a framed poster catching the light.
function Tilt({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 150, damping: 18 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-6, 6]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(40% 55% at ${gx} ${gy}, rgb(255 255 255 / 0.12), transparent 70%)`;

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - box.left) / box.width);
    py.set((e.clientY - box.top) / box.height);
  };

  return (
    <div className="[perspective:1200px]" onPointerMove={move} onPointerLeave={() => (px.set(0.5), py.set(0.5))}>
      <motion.div className="relative" style={{ rotateX, rotateY }}>
        {children}
        <motion.span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl" style={{ background: glare }} />
      </motion.div>
    </div>
  );
}

function Poster({ data }: { data: Activity }) {
  const reduce = useReducedMotion();
  const weeks = useMemo(() => weeksOf(data.days), [data]);
  const months = useMemo(() => monthsOf(data.days), [data]);
  const [week, setWeek] = useState<number | null>(null);
  const year = data.days[data.days.length - 1].date.slice(0, 4);
  const credits = [
    ["Active days", data.activeDays],
    ["Best day", data.bestDay.count],
    ["Longest run", data.longestRun],
    // An empty streak says nothing useful, so it is left out.
    ...(data.currentStreak > 0 ? [["Current streak", data.currentStreak] as const] : []),
  ];

  return (
    <Tilt>
      <motion.figure
        className={`${FRAME} relative isolate flex flex-col items-center overflow-hidden text-center text-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)]`}
        style={{ background: `linear-gradient(to bottom, #07070a 0%, ${mix(22)} 45%, ${mix(58)} 74%, ${mix(20)} 100%)` }}
        initial={reduce ? "up" : "down"}
        whileInView="up"
        viewport={{ amount: 0.35 }}
        aria-label={`${data.total} GitHub contributions in the last year`}
      >
        <p className="relative z-10 mt-5 font-mono text-[10px] uppercase tracking-[0.4em] text-white/70">A Siddharth production</p>
        <p className="relative z-10 mt-2 font-display text-[5.5rem] leading-[0.85] tabular-nums [text-shadow:0_6px_30px_rgba(0,0,0,0.5)] sm:text-[7rem]">
          <CountUp to={data.total} />
        </p>
        <p className="relative z-10 mt-1 pl-[0.5em] text-xs font-medium uppercase tracking-[0.5em] sm:text-sm">Contributions</p>
        <p aria-live="polite" className="relative z-10 mt-2 h-5 font-display text-base italic text-white/80">
          {week === null ? "One year. Every week a new floor." : `Week of ${date(weeks[week].from)}: ${weeks[week].count} contribution${weeks[week].count === 1 ? "" : "s"}`}
        </p>

        <div className="relative w-full min-h-0 flex-1">
          <div className="absolute inset-x-0 bottom-0 h-full">
            <Sunrise months={months} />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[72%]">
            <City weeks={weeks} onWeek={setWeek} />
          </div>
        </div>

        {/* Billing block, where a poster lists its cast and crew. */}
        <figcaption className="w-full bg-[#050507] px-4 pb-4 pt-3">
          <dl className="flex flex-wrap justify-center gap-x-5 gap-y-1 font-mono text-[10px] uppercase tracking-widest text-white/60">
            {credits.map(([label, value]) => (
              <div key={label} className="flex items-baseline gap-1.5">
                <dt>{label}</dt>
                <dd className="font-display text-lg leading-none text-white">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex items-center justify-center gap-4 font-mono text-[10px] uppercase tracking-[0.25em]">
            <span className="text-white/60">Now showing {year}</span>
            <a
              href={SITE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-black transition-transform hover:scale-105 active:scale-95"
            >
              <SiGithub aria-hidden /> GitHub
            </a>
          </div>
        </figcaption>
      </motion.figure>
    </Tilt>
  );
}

export default function GitHubActivity() {
  const activity = useActivity();

  return (
    <Section id="activity" index="03" label="GitHub activity" reveal={false} compact>
      {activity.status === "ready" && activity.data ? (
        <Poster data={activity.data} />
      ) : (
        <div className={`${FRAME} grid place-items-center border border-border-studio px-6 text-center font-mono text-sm text-text-secondary`}>
          {activity.status === "loading" ? (
            "Loading the poster…"
          ) : (
            <a href={SITE.github} target="_blank" rel="noreferrer" className="underline underline-offset-4">
              Couldn't load contributions right now. See them on GitHub.
            </a>
          )}
        </div>
      )}
    </Section>
  );
}
