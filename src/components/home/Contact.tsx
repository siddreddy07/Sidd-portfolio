import { Fragment, useEffect, useState, type ReactNode } from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { FaLinkedinIn } from "react-icons/fa";
import { FiCheck, FiCopy } from "react-icons/fi";
import { SiGithub, SiX } from "react-icons/si";
import { SITE } from "../../config/site";
import Section from "../ui/Section";
import { XMAS } from "../../lib/season";
import SnowText from "../season/SnowText";

// The page ends like an episode: "To be continued", then a clapperboard for the next scene with the ways to reach me
// chalked on it. The clapper snaps shut as it comes into view, and again when you act on the email. No album colours.

const profiles = [
  { label: "LinkedIn", href: SITE.linkedin, Icon: FaLinkedinIn },
  { label: "GitHub", href: SITE.github, Icon: SiGithub },
  { label: "X", href: SITE.x, Icon: SiX },
];

const STRIPES = "h-8 bg-[repeating-linear-gradient(115deg,#f4f1ea_0_26px,#141312_26px_52px)] sm:h-10";

const Snow = XMAS ? SnowText : Fragment;

// The three dots arrive one at a time, like a line left hanging.
function ToBeContinued() {
  const reduce = useReducedMotion();
  return (
    <motion.h2
      className="font-display text-4xl italic sm:text-5xl"
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: false, amount: 1 }}
      transition={{ delayChildren: 0.3, staggerChildren: 0.35 }}
    >
      <Snow>
        To be continued
        {[0, 1, 2].map((i) => (
          <motion.span key={i} variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.3 } } }}>
            .
          </motion.span>
        ))}
      </Snow>
    </motion.h2>
  );
}

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`bg-[#141312] px-4 py-3 ${className}`}>
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">{label}</p>
      <div className="mt-1 font-display text-xl leading-tight sm:text-2xl">{children}</div>
    </div>
  );
}

function Clapperboard() {
  const reduce = useReducedMotion();
  const arm = useAnimationControls();
  const board = useAnimationControls();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);

  // Swing open, slam shut, and let the board take the knock.
  const clap = async () => {
    if (reduce) return;
    await arm.start({ rotate: -24, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } });
    await arm.start({ rotate: 0, transition: { duration: 0.14, ease: [0.7, 0, 1, 0.6] } });
    board.start({ y: [0, 6, -2, 0], transition: { duration: 0.3 } });
  };

  const copy = () =>
    navigator.clipboard?.writeText(SITE.email).then(
      () => {
        setCopied(true);
        clap();
      },
      () => {},
    );

  return (
    <motion.div className="w-full max-w-lg text-left text-white" onViewportEnter={clap} viewport={{ amount: 0.6 }}>
      <motion.div aria-hidden animate={arm} initial={{ rotate: reduce ? 0 : -24 }} style={{ originX: 0.02, originY: 1 }} className={`rounded-t-xl ${STRIPES}`} />
      <motion.div animate={board} className="overflow-hidden rounded-b-xl bg-[#141312] shadow-[0_30px_50px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
        <div aria-hidden className={`border-t-2 border-[#141312] ${STRIPES}`} />
        {/* The chalk grid: a one pixel gap lets the line colour show between the fields. */}
        <div className="grid grid-cols-3 gap-px border-y border-white/20 bg-white/20">
          <Field label="Next scene" className="col-span-2">
            Your team
          </Field>
          <Field label="Take">1</Field>
          <Field label="Role" className="col-span-3">
            Full-time, backend or full stack
          </Field>

          <div className="col-span-3 bg-[#141312] px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">Email</p>
              <button
                type="button"
                onClick={copy}
                aria-label="Copy email address"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest transition-colors hover:border-white hover:bg-white hover:text-black"
              >
                {copied ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
                <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <a
              href={`mailto:${SITE.email}`}
              onClick={clap}
              className="mt-1 block break-all font-display text-xl leading-tight underline decoration-white/25 underline-offset-[6px] transition-colors hover:decoration-white sm:text-[1.9rem]"
            >
              {SITE.email}
            </a>
          </div>

          {profiles.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-center gap-2 bg-[#141312] py-3.5 text-sm text-white/75 transition-colors duration-300 hover:bg-[#f4f1ea] hover:text-black"
            >
              <Icon aria-hidden className="transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-125" />
              {label}
            </a>
          ))}
        </div>
        <div className="h-3" />
      </motion.div>
    </motion.div>
  );
}

// Animated mascot sitting on the section's bottom edge, at the right of the content column. The image has ~8.5%
// empty space under the feet, so it is shifted down by that much. Still frame for reduced motion.
function Mascot() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 select-none">
      <div className="mx-auto flex max-w-3xl justify-end px-5 md:px-8">
        <picture className="block w-14 translate-y-[8.5%] sm:w-20 md:w-24">
          <source srcSet="/mascot-still.webp" media="(prefers-reduced-motion: reduce)" />
          <img src="/mascot.webp" alt="" width={224} height={318} loading="lazy" decoding="async" className="h-auto w-full" />
        </picture>
      </div>
    </div>
  );
}

export default function Contact() {
  return (
    <Section id="contact" index="06" label="Contact" dotted compact decor={<Mascot />}>
      <div className="mb-20 flex flex-col items-center pt-4 text-center md:mb-12">
        <ToBeContinued />
        <p className="mb-14 mt-2 text-sm text-text-secondary">{XMAS ? "Merry Christmas. The next episode could be with your team." : "The next episode could be with your team."}</p>
        <Clapperboard />
      </div>
    </Section>
  );
}
