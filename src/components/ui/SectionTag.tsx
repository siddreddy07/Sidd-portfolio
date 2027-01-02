import { motion, useReducedMotion } from "motion/react";
import { LuBriefcase, LuGithub, LuLayers, LuMail, LuWrench } from "react-icons/lu";

const ICONS = { Projects: LuLayers, "GitHub activity": LuGithub, Experience: LuBriefcase, Stack: LuWrench, Contact: LuMail };
const EASE = [0.22, 1, 0.36, 1] as const;

// Says which section has arrived: its icon pops, its name rises out of the line, and the line draws across the page.
// It plays again on the way back. Hidden from screen readers, which already have the section's own name and heading.
export default function SectionTag({ label }: { label: string }) {
  const reduce = useReducedMotion();
  const Icon = ICONS[label as keyof typeof ICONS];

  return (
    <motion.div
      aria-hidden
      className="mb-3 flex items-center gap-2 lg:mb-10 lg:gap-3"
      initial={reduce ? false : "away"}
      whileInView="here"
      viewport={{ amount: 0.9 }}
    >
      {Icon && (
        <motion.span
          className="grid size-7 shrink-0 place-items-center rounded-full bg-text-primary text-bg-studio lg:size-11"
          variants={{ away: { scale: 0.4, rotate: -45, opacity: 0 }, here: { scale: 1, rotate: 0, opacity: 1 } }}
          transition={{ type: "spring", stiffness: 380, damping: 22 }}
        >
          <Icon className="size-3.5 lg:size-[18px]" />
        </motion.span>
      )}
      <span className="flex overflow-hidden py-1 text-[1.25rem] font-medium leading-none tracking-[-0.03em] text-text-primary lg:text-[2.25rem]">
        {Array.from(label, (c, i) => (
          <motion.span
            key={i}
            className="inline-block whitespace-pre"
            variants={{ away: { y: "115%" }, here: { y: "0%" } }}
            transition={{ duration: 0.45, delay: 0.08 + i * 0.02, ease: EASE }}
          >
            {c}
          </motion.span>
        ))}
      </span>
      <motion.span
        className="h-px flex-1 origin-left bg-text-primary/20"
        variants={{ away: { scaleX: 0 }, here: { scaleX: 1 } }}
        transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
      />
    </motion.div>
  );
}
