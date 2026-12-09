import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { FaPlay } from "react-icons/fa";
import { experience } from "../../data";
import type { ExperienceEntry } from "../../types";
import { cn } from "../../lib/utils";
import Section from "../ui/Section";

// Each role is a record: a sleeve painted in the colour of the song on the Spotify card, a disc that slides out and
// turns as the page scrolls, and the work as its tracklist. The cards stack as you scroll past them.

const records = [...experience.filter((e) => e.type === "INTERNSHIP"), ...experience.filter((e) => e.type === "EDUCATION")];

const HL = "var(--album-hl, #8c867e)";
const HL2 = "color-mix(in srgb, var(--album-hl2, #6b665e) 60%, var(--album-hl, #8c867e))";

// Sleeve art, one per record, drawn in the sleeve's text colour and themed on the work.
function Person({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-4} r={4} />
      <path d="M-7 8a7 7 0 0 1 14 0z" />
    </g>
  );
}

function Art({ index }: { index: number }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="absolute right-1 top-1 size-[58%] opacity-40" fill="currentColor">
      {index === 0 && ( // HRMS: an org chart of people
        <>
          <g stroke="currentColor" strokeWidth={1.8} fill="none">
            <path d="M50 24v8M20 40v-8h60v8M50 32v8" />
          </g>
          <Person x={50} y={20} s={1.3} />
          <Person x={20} y={50} />
          <Person x={50} y={50} />
          <Person x={80} y={50} />
        </>
      )}
      {index === 1 && ( // leaderboard: a podium with a crown
        <>
          <path d="M40 8l4 6 6-8 6 8 4-6-2 12H42z" />
          <rect x={10} y={46} width={24} height={30} rx={2} />
          <rect x={38} y={30} width={24} height={46} rx={2} />
          <rect x={66} y={56} width={24} height={20} rx={2} />
          <g fill="none" stroke="currentColor" strokeWidth={2} opacity={0.7}>
            <path d="M14 52h16M42 36h16M70 62h16" />
          </g>
        </>
      )}
      {index > 1 && ( // university: columns, pediment and a mortarboard
        <>
          <path d="M50 8L12 26h76z" />
          <rect x={14} y={29} width={72} height={4} />
          {[20, 36, 52, 68].map((x) => (
            <rect key={x} x={x} y={36} width={8} height={28} rx={1} />
          ))}
          <rect x={10} y={67} width={80} height={5} />
          <rect x={5} y={74} width={90} height={5} />
        </>
      )}
    </svg>
  );
}

function Sleeve({ entry, index, spinning }: { entry: ExperienceEntry; index: number; spinning: boolean }) {
  const reduce = useReducedMotion();
  const school = entry.type === "EDUCATION";
  const name = school ? "Andhra University" : entry.company;
  // Every cover takes the song's colours, laid at a different angle so the three don't look alike.
  const paint = [`linear-gradient(150deg, ${HL}, ${HL2})`, `linear-gradient(150deg, ${HL2}, ${HL})`, `linear-gradient(35deg, ${HL2}, ${HL} 75%)`][index % 3];

  return (
    <div className="relative size-28 shrink-0 md:size-40">
      {/* The disc: slides out when the record comes into view. Scroll turns the outer layer, playing spins the inner. */}
      <motion.div
        aria-hidden
        className="absolute inset-1"
        initial={reduce ? false : { x: "0%" }}
        whileInView={{ x: "42%" }}
        viewport={{ amount: 0.8 }}
        transition={{ type: "spring", stiffness: 90, damping: 16, delay: 0.15 }}
        style={reduce ? { x: "42%" } : undefined}
      >
        <div data-disc className="size-full">
          <div className={cn("vinyl relative size-full rounded-full", spinning && "animate-[spin_1.8s_linear_infinite] motion-reduce:animate-none")}>
            <span className="absolute inset-[32%] rounded-full" style={{ background: HL }} />
            <span className="absolute left-1/2 top-[35%] h-[9%] w-[3%] -translate-x-1/2 rounded-full bg-black/60" />
            <span className="absolute left-1/2 top-1/2 size-[6%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-bg-studio" />
          </div>
        </div>
      </motion.div>

      <div
        className="relative flex size-full flex-col justify-end overflow-hidden rounded-lg p-3 shadow-[8px_0_24px_-10px_rgba(0,0,0,0.6)]"
        style={{ background: paint, color: "var(--album-on, var(--bg))" }}
      >
        <Art index={index} />
        <span className={cn("relative font-display leading-none", school ? "text-xl md:text-2xl" : "text-2xl md:text-4xl")}>{name}</span>
      </div>
    </div>
  );
}

function Equalizer() {
  return (
    <span aria-hidden className="flex h-3 items-end gap-0.5">
      {[0, 1, 2].map((i) => (
        <span key={i} className="eq-bar w-0.5 rounded-full" style={{ background: HL, animationDelay: `${i * -0.25}s` }} />
      ))}
    </span>
  );
}

function RecordCard({ entry, index }: { entry: ExperienceEntry; index: number }) {
  const [playing, setPlaying] = useState<number | null>(null);
  const school = entry.type === "EDUCATION";

  return (
    <div data-card className="origin-top rounded-3xl border border-border-studio bg-surface-studio p-5 md:min-h-[22rem] md:p-7">
      <div className="grid gap-6 md:grid-cols-[13.5rem_1fr] md:gap-7">
        <div className="flex items-start gap-4 md:block">
          <Sleeve entry={entry} index={index} spinning={playing !== null} />
          <p className="ml-auto self-end text-right font-mono text-xs text-text-secondary md:ml-0 md:mt-4 md:text-left">{school ? "2021 – 2025" : entry.years}</p>
        </div>

        <div className="min-w-0">
          <h3 className="font-display text-2xl leading-tight sm:text-3xl">{entry.role}</h3>
          <p className="mt-1 text-sm text-text-secondary">{entry.company}</p>
          <ol className="-mx-2 mt-4">
            {entry.bullets.map((bullet, i) => {
              const on = playing === i;
              return (
                <li key={bullet}>
                  <button
                    type="button"
                    onClick={() => setPlaying(on ? null : i)}
                    aria-pressed={on}
                    className="group relative isolate flex w-full cursor-pointer gap-3 rounded-xl px-2 py-2.5 text-left text-sm leading-relaxed"
                  >
                    {on && (
                      <motion.span
                        layoutId={`track-${index}`}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-xl"
                        style={{ background: `color-mix(in srgb, ${HL} 20%, transparent)` }}
                      />
                    )}
                    <span className="grid h-[1.6em] w-4 shrink-0 place-items-center font-mono text-xs text-text-secondary">
                      {on ? (
                        <Equalizer />
                      ) : (
                        <>
                          <span className="col-start-1 row-start-1 transition-opacity group-hover:opacity-0">{i + 1}</span>
                          <FaPlay aria-hidden className="col-start-1 row-start-1 size-2.5 text-text-primary opacity-0 transition-opacity group-hover:opacity-100" />
                        </>
                      )}
                    </span>
                    <span className={cn("transition-colors duration-200", on ? "text-text-primary" : "text-text-secondary group-hover:text-text-primary")}>{bullet}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function ExperienceList() {
  const list = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();

  // As the next card slides over one, the covered card sinks back a little; the discs turn with the scroll.
  // Measured live on each frame because the cards are sticky.
  useEffect(() => {
    if (reduce || !list.current) return;
    const items = Array.from(list.current.children) as HTMLElement[];
    const cards = items.map((li) => li.querySelector<HTMLElement>("[data-card]")!);
    const discs = list.current.querySelectorAll("[data-disc]");
    let frame = 0;

    const update = () => {
      frame = 0;
      // Stick at the usual step, or higher when the card is taller than the screen so its bottom stays reachable.
      items.forEach((li, i) => {
        const stick = parseFloat(getComputedStyle(document.documentElement).fontSize) * (window.innerWidth < 768 ? 5 + i * 0.6 : 5.5 + i * 0.9);
        li.style.top = `${Math.min(stick, window.innerHeight - li.offsetHeight - 16)}px`;
      });
      items.forEach((li, i) => {
        const next = items[i + 1];
        let covered = 0;
        if (next) {
          const gap = next.getBoundingClientRect().top - li.getBoundingClientRect().top;
          covered = gsap.utils.clamp(0, 1, 1 - gap / li.offsetHeight);
        }
        gsap.set(cards[i], { scale: 1 - covered * 0.06, filter: covered ? `brightness(${1 - covered * 0.35})` : "none" });
      });
      gsap.set(discs, { rotation: window.scrollY * 0.35 });
    };
    const request = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [reduce]);

  return (
    <Section id="experience" index="04" label="Experience" title="Where I've worked" reveal={false}>
      <ol ref={list} className="flex flex-col gap-8 md:gap-16">
        {records.map((entry, i) => (
          <li
            key={entry.role}
            // Each card sticks a step lower than the one before (top is set in the effect, this is the first-paint value).
            className="sticky"
            style={{ top: `${5.5 + i * 0.9}rem` }}
          >
            <RecordCard entry={entry} index={i} />
          </li>
        ))}
      </ol>
    </Section>
  );
}
