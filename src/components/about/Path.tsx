import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { experience } from "../../data";
import { PROFILE } from "../../data/profile";
import Heading from "./Heading";

const STOPS = experience
  .map((e) => {
    const school = e.type === "EDUCATION";
    return {
      when: school ? "Dec 2021 – Apr 2025" : e.years,
      where: PROFILE.companyNames[e.company] ?? e.company,
      what: school ? PROFILE.education.degree : e.role,
      line: school ? `CGPA ${PROFILE.education.grade}` : e.bullets[0],
      start: school ? PROFILE.education.start : (PROFILE.roleDates[e.company]?.start ?? ""),
    };
  })
  .sort((a, b) => a.start.localeCompare(b.start));

// The way here, oldest first; the line fills as you read down it.
export default function Path() {
  const list = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 85%", "end 70%"] });
  return (
    <section aria-labelledby="path-title">
      <Heading id="path-title">The way here</Heading>
      <ol ref={list} className="relative space-y-5 pl-6 md:pl-8">
        <span aria-hidden className="absolute bottom-1 left-[5px] top-1 w-px bg-text-primary/15" />
        <motion.span aria-hidden className="absolute bottom-1 left-[5px] top-1 w-px origin-top bg-text-primary" style={{ scaleY: reduce ? 1 : scrollYProgress }} />
        {STOPS.map((s) => (
          <motion.li
            key={s.where}
            className="relative grid gap-x-8 md:grid-cols-[12rem_minmax(0,1fr)]"
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.span
              aria-hidden
              className="absolute -left-6 top-1 size-[11px] rounded-full border-2 border-text-primary bg-bg-studio md:-left-8"
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
            />
            <p className="text-[13px] tabular-nums leading-6 text-text-secondary">{s.when}</p>
            <div>
              <h3 className="text-base font-medium leading-6 text-text-primary">{s.where}</h3>
              <p className="text-[13.5px] leading-relaxed text-text-primary/80">{s.what}</p>
              <p className="mt-0.5 max-w-[60ch] text-pretty text-[13.5px] leading-relaxed text-text-secondary">{s.line}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
