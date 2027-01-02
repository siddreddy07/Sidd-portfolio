import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import gsap from "gsap";
import { projects, projectTypes } from "../../data";
import { cn } from "../../lib/utils";
import ProjectCard from "./ProjectCard";
import Showcase from "./Showcase";
import { useWide } from "./useWide";

const SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;

/** The archive: one filter row and an even grid. The filter lives in the URL (?type=Backend) so it is shareable. */
export default function ProjectGrid() {
  const [params, setParams] = useSearchParams();
  const wide = useWide();
  const active = params.get("type");
  const type = projectTypes.includes(active ?? "") ? active : null;
  const shown = useMemo(() => (type ? projects.filter((p) => p.type === type) : projects), [type]);
  const chip = (label: string, value: string | null) => (
    <button
      key={label}
      type="button"
      aria-pressed={type === value}
      onClick={() => {
        // A new set is shown as it is: drop what is left of the arrival.
        gsap.killTweensOf("[data-card]");
        gsap.set("[data-card]", { clearProps: "opacity,transform" });
        setParams(value ? { type: value } : {}, { replace: true, preventScrollReset: true });
      }}
      className={cn(
        "relative min-h-9 min-w-9 cursor-pointer rounded-full px-2.5 text-[13px] sm:px-4 lg:min-h-11 lg:min-w-11 lg:text-sm font-medium transition-[color,scale] duration-150 ease-out active:scale-[0.96]",
        type === value ? "text-bg-studio" : "text-text-secondary hover:text-text-primary",
      )}
    >
      {type === value && <motion.span layoutId="project-chip" transition={SPRING} className="absolute inset-0 rounded-full bg-text-primary" />}
      <span className="relative">{label}</span>
    </button>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div role="group" aria-label="Filter projects by type" className="flex flex-wrap sm:gap-1">
        {chip("All", null)}
        {projectTypes.map((t) => chip(t, t))}
      </div>
      {!wide ? (
        <div className="mt-4">
          <Showcase key={type ?? "all"} projects={shown} />
        </div>
      ) : (
      <ul className="relative mt-8 grid grid-cols-2 gap-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((p, i) => (
            <motion.li
              key={p.slug}
              layout="position"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ type: "spring", duration: 0.45, bounce: 0.05 }}
              className="min-w-0"
            >
              <div data-card className="h-full">
                <ProjectCard project={p} eager={i < 2} />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      )}
    </MotionConfig>
  );
}
