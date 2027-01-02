import { useState, useSyncExternalStore } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import type { Project } from "../../types";
import { cn } from "../../lib/utils";
import { stageOf } from "./art";
import { takeOff } from "./flight";
import Screen from "./Screen";

const SPRING = { type: "spring", stiffness: 380, damping: 22 } as const;

/**
 * One side of the way on: the neighbour's colour, name and screen. On hover, focus 
 * the screen straightens and comes up, the name rolls and the arrow leans the way you would go.
 */
function Door({ project: p, back }: { project: Project; back: boolean }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(false);
  const on = active && !reduce;
  const Arrow = back ? FiArrowLeft : FiArrowRight;

  return (
    <Link
      to={`/projects/${p.slug}`}
      aria-label={`${back ? "Previous" : "Next"} project: ${p.name}. ${p.descriptor}`}
      onClick={(e) => takeOff(p.slug, e, e.currentTarget.querySelector("[data-door]"))}
      onPointerEnter={(e) => e.pointerType === "mouse" && setActive(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className="relative flex min-w-0 flex-col overflow-hidden rounded-3xl transition-[scale] duration-150 ease-out active:scale-[0.98]"
      style={{ background: stageOf(p, 34) }}
    >
      <span className={cn("flex items-center gap-3 px-5 pt-5", !back && "flex-row-reverse")}>
        <motion.span
          aria-hidden
          animate={{ x: on ? (back ? -6 : 6) : 0, scale: on ? 1.1 : 1 }}
          transition={SPRING}
          className={cn("grid size-12 shrink-0 place-items-center rounded-full transition-colors duration-200", on ? "bg-text-primary text-bg-studio" : "bg-bg-studio text-text-primary")}
        >
          <Arrow size={20} />
        </motion.span>
        <span className="text-sm font-medium">{back ? "Previous" : "Next"}</span>
      </span>

      <span className={cn("block px-5 pt-3", !back && "text-right")}>
        {/* The name, twice, in a window one line tall: the second rolls up into place. */}
        <span className="block h-[1.2em] overflow-hidden text-[1.75rem] font-medium leading-[1.2] tracking-[-0.035em]">
          <span className={cn("block transition-transform duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none", on && "-translate-y-1/2")}>
            <span className="block truncate">{p.name}</span>
            <span aria-hidden className="block truncate">{p.name}</span>
          </span>
        </span>
        <span className="mt-1 block truncate text-[15px]">{p.descriptor}</span>
      </span>

      {/* The screen runs off the lower edge until the door is on. */}
      <span className="mt-4 block px-5">
        <span data-door className="block h-36 overflow-visible">
          <span
            className={cn(
              "block size-full rounded-t-2xl shadow-[0_-10px_40px_-18px_rgba(0,0,0,0.6)] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
              on ? "translate-y-0 scale-[1.04]" : cn("translate-y-8 scale-[0.94]", back ? "-rotate-3" : "rotate-3"),
            )}
          >
            <Screen project={p} />
          </span>
        </span>
      </span>
    </Link>
  );
}

const DESKTOP = "(min-width: 1024px)";
const watch = (changed: () => void) => {
  const query = window.matchMedia(DESKTOP);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

export default function ProjectNav({ prev, next }: { prev: Project; next: Project }) {
  // Phones and tablets get two small pills; the panels (and their pictures) only exist on wide screens.
  const wide = useSyncExternalStore(watch, () => window.matchMedia(DESKTOP).matches);

  if (wide) {
    return (
      <div className="grid grid-cols-2 gap-3">
        <Door key={prev.slug} project={prev} back />
        <Door key={next.slug} project={next} back={false} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {[
        { p: prev, back: true },
        { p: next, back: false },
      ].map(({ p, back }) => (
        <Link
          key={p.slug}
          to={`/projects/${p.slug}`}
          aria-label={`${back ? "Previous" : "Next"} project: ${p.name}`}
          className={cn(
            "flex h-12 min-w-0 items-center gap-2 rounded-full bg-surface-studio px-4 text-sm font-medium transition-[scale] duration-150 ease-out active:scale-[0.97]",
            !back && "justify-end",
          )}
        >
          {back && <FiArrowLeft size={16} aria-hidden className="shrink-0" />}
          <span className="truncate">{p.name}</span>
          {!back && <FiArrowRight size={16} aria-hidden className="shrink-0" />}
        </Link>
      ))}
    </div>
  );
}
