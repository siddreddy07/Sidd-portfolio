import { Fragment, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";

// A paragraph whose words surface one after another when it scrolls into view, shared by the sections written as
// sentences. <Mark> underlines a key phrase in the album colour of the song on the Spotify card (--graph).

const surface: Variants = {
  hidden: { opacity: 0, y: "0.4em", filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export function Sentence({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.p className={className} initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true, amount: 0.5 }} transition={{ staggerChildren: 0.035 }}>
      {children}
    </motion.p>
  );
}

export function Word({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.span variants={surface} className={`inline-block ${className}`}>
      {children}
    </motion.span>
  );
}

export const words = (text: string) =>
  text.split(" ").map((w, i) => (
    <Fragment key={i}>
      <Word>{w}</Word>{" "}
    </Fragment>
  ));

export function Mark({ children }: { children: ReactNode }) {
  return (
    <Word className="relative text-text-primary">
      {children}
      <motion.span
        aria-hidden
        className="absolute inset-x-0 bottom-[0.08em] h-[0.09em] origin-left rounded-full bg-(--graph)"
        variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.8, delay: 0.35, ease: [0.65, 0, 0.35, 1] } } }}
      />
    </Word>
  );
}
