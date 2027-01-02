import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const ROLES = ["Full Stack Developer", "AI Apps Developer", "Backend Developer", "AI Agents Builder"];

// A slow ease at both ends, so a word sets off and settles softly.
const EASE = [0.22, 1, 0.36, 1] as const;
const LINE = { in: { transition: { staggerChildren: 0.11, delayChildren: 0.15 } }, out: { transition: { staggerChildren: 0.07 } } };
const WORD = {
  below: { y: "110%", opacity: 0, filter: "blur(6px)" },
  in: { y: "0%", opacity: 1, filter: "blur(0px)", transition: { duration: 0.75, ease: EASE } },
  out: { y: "-110%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.5, ease: EASE } },
};

// What I do, one at a time: the words rise into place one after another, then leave the same way.
export default function Roles() {
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setAt((i) => (i + 1) % ROLES.length), 3200);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <p className="mt-2 flex items-center gap-2 text-sm font-medium text-text-primary lg:text-base">
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-text-primary" />
      {/* Read once, in full; the rolling word is for the eyes. */}
      <span className="sr-only">{ROLES.join(", ")}</span>
      <span aria-hidden className="relative block h-6 flex-1 overflow-hidden leading-6">
        <AnimatePresence initial={false}>
          <motion.span key={at} className="absolute inset-x-0 whitespace-nowrap" variants={LINE} initial="below" animate="in" exit="out">
            {ROLES[at].split(" ").map((word) => (
              <motion.span key={word} variants={WORD} className="mr-[0.28em] inline-block">
                {word}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      </span>
    </p>
  );
}
