import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion, type Variants } from "motion/react";
import { FiCheck, FiX } from "react-icons/fi";
import { RiOpenaiFill } from "react-icons/ri";
import { SiClaude, SiGooglegemini, SiPerplexity } from "react-icons/si";
import { SITE } from "../../config/site";
import { cn } from "../../lib/utils";
import ProgressiveBlur from "../ui/ProgressiveBlur";

const QUESTIONS = ["Who is Siddharth?", "What has Siddharth built?", "Why hire Siddharth?"];

// xAI's assistant has no mark in the icon sets, so its slash in a ring is drawn here.
function GrokMark({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M17.5 6.5a8 8 0 0 0-11 11M9 19.2a8 8 0 0 0 10.2-10.2M4 20 20 4" />
    </svg>
  );
}

const ASSISTANTS = [
  { name: "Claude", url: "https://claude.ai/new?q=", Icon: SiClaude, tint: "text-[#d97757]", wash: "hover:bg-[#d97757]/15" },
  { name: "ChatGPT", url: "https://chatgpt.com/?q=", Icon: RiOpenaiFill, tint: "text-text-primary", wash: "hover:bg-text-primary/10" },
  { name: "Perplexity", url: "https://www.perplexity.ai/search?q=", Icon: SiPerplexity, tint: "text-[#1a9fb0]", wash: "hover:bg-[#1a9fb0]/15" },
  // Gemini takes no question from a link: it is copied first, then Gemini opens for the visitor to paste it.
  { name: "Gemini", url: "https://gemini.google.com/app", Icon: SiGooglegemini, tint: "text-[#4e82ee]", wash: "hover:bg-[#4e82ee]/15", paste: true },
  { name: "Grok", url: "https://grok.com/?q=", Icon: GrokMark, tint: "text-text-primary", wash: "hover:bg-text-primary/10" },
];

// Only what is already public goes into the prompt.
const prompt = (question: string) => encodeURIComponent(`${question} This is about ${SITE.shortName}, whose portfolio is ${SITE.url} (start with ${SITE.url}/llms.txt)`);

const EASE = [0.23, 1, 0.32, 1] as const;
const MORPH = { type: "spring", duration: 0.45, bounce: 0.18 } as const;
const POP = { type: "spring", duration: 0.35, bounce: 0.35 } as const;

// The pill rises in on a soft spring and settles; leaving is quicker and plainer.
const RISE: Variants = {
  away: { opacity: 0, y: 28, scale: 0.9, transition: { duration: 0.2, ease: EASE }, transitionEnd: { visibility: "hidden" } },
  here: { visibility: "visible", opacity: 1, y: 0, scale: 1, transition: { type: "spring", duration: 0.6, bounce: 0.3 } },
};
const LIST: Variants = { in: { transition: { staggerChildren: 0.035, delayChildren: 0.06 } } };
const ITEM: Variants = {
  out: { opacity: 0, y: 10, filter: "blur(4px)" },
  in: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.28, ease: EASE } },
};

/**
 * A small pill at the foot of the screen, there once you scroll: pick a question about Siddharth and an assistant
 * to put it to. The pill itself grows into the menu, and the page softens beneath it.
 */
export default function AskAI({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const panel = useId();
  const root = useRef<HTMLDivElement>(null);
  const picked = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [scrolled, setScrolled] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [open, setOpen] = useState(false);
  const [held, setHeld] = useState(false);
  const [index, setIndex] = useState(0);
  const [sent, setSent] = useState<string | null>(null);
  const shown = scrolled || open;

  const close = () => {
    clearTimeout(closing.current);
    setOpen(false);
    setHeld(false);
    setSent(null);
  };

  useEffect(() => () => clearTimeout(closing.current), []);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 240);
      setAtEnd(window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 48);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  // The question changes on its own, and waits while someone is reading or choosing.
  useEffect(() => {
    if (reduce || open || held || !shown) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % QUESTIONS.length), 3600);
    return () => clearInterval(timer);
  }, [reduce, open, held, shown]);

  useEffect(() => {
    if (!open) return;
    picked.current?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      refocus.current = true;
      close();
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // After Escape or the close button, focus goes back to the pill once it is there again.
  const pill = (node: HTMLButtonElement | null) => {
    if (node && refocus.current) {
      refocus.current = false;
      node.focus({ preventScroll: true });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={className}>
        <div
          aria-hidden
          className={cn(
            "pointer-events-none fixed inset-x-0 bottom-0 z-40 h-[calc(6rem+env(safe-area-inset-bottom))] transition-[opacity,visibility] duration-300",
            (!shown || atEnd) && "invisible opacity-0",
          )}
        >
          <ProgressiveBlur position="bottom" height="100%" blurAmount={8} layers={4} />
        </div>

        {/* layoutRoot: fixed, so the morph is not measured against the page's scroll. */}
        <motion.div layoutRoot className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-4">
          <motion.div variants={RISE} initial="away" animate={shown ? "here" : "away"} className="pointer-events-auto origin-bottom">
            <motion.div animate={{ scale: held && !open ? 1.03 : 1 }} whileTap={open ? undefined : { scale: 0.95 }} transition={POP} className="origin-bottom">
              <motion.div
                ref={root}
                layout
                transition={{ layout: MORPH }}
                style={{ borderRadius: 24, boxShadow: "0 14px 34px -14px rgb(0 0 0 / 0.4)" }}
                className="relative overflow-hidden border border-text-primary/[0.08] bg-surface-studio/95 text-text-primary backdrop-blur-md"
                onBlur={(e) => {
                  if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
                }}
              >
                {!open ? (
                  <motion.button
                    key="pill"
                    ref={pill}
                    layout="position"
                    transition={{ layout: MORPH }}
                    type="button"
                    aria-expanded={false}
                    aria-label="Ask an AI about Siddharth"
                    onClick={() => setOpen(true)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
                    onPointerLeave={() => setHeld(false)}
                    onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHeld(true)}
                    onBlur={() => setHeld(false)}
                    className="flex h-12 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full pl-2 pr-4 text-sm font-medium"
                  >
                    {/* Stacked like cards; they fan out when you come near. */}
                    <span aria-hidden className={cn("flex transition-[margin] duration-200", "-space-x-2 min-[370px]:-space-x-1.5")}>
                      {ASSISTANTS.map(({ name, Icon, tint }, i) => (
                        <motion.span key={name} layoutId={`${panel}-${name}`} transition={{ layout: MORPH }} className="relative" style={{ zIndex: 3 - i }}>
                          <motion.span
                            initial={false}
                            animate={held ? { x: (i - 1) * 4, y: i === 1 ? -4 : -1, rotate: (i - 1) * 12 } : { x: 0, y: 0, rotate: 0 }}
                            transition={{ ...POP, delay: i * 0.03 }}
                            className="grid size-7 place-items-center rounded-full border border-text-primary/[0.08] bg-bg-studio min-[370px]:size-8"
                          >
                            <Icon size={15} className={tint} />
                          </motion.span>
                        </motion.span>
                      ))}
                    </span>
                    {/* The question rolls; the pill's width follows it. */}
                    <motion.span aria-hidden layout="position" transition={{ layout: MORPH }} className="relative block h-5 overflow-hidden leading-5">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={index}
                          initial={{ opacity: 0, y: "100%", filter: "blur(4px)" }}
                          animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: "-100%", filter: "blur(4px)" }}
                          transition={MORPH}
                          className="block"
                        >
                          {QUESTIONS[index]}
                        </motion.span>
                      </AnimatePresence>
                    </motion.span>
                  </motion.button>
                ) : (
                  <motion.div
                    key="menu"
                    layout="position"
                    transition={{ layout: MORPH }}
                    role="group"
                    aria-label="Ask an AI about Siddharth"
                    variants={LIST}
                    initial="out"
                    animate="in"
                    className="w-[min(21rem,calc(100vw-2rem-2px))] p-1.5"
                  >
                    <motion.div variants={ITEM} className="flex items-center justify-between pl-3">
                      <p className="text-xs text-text-secondary">Ask an AI</p>
                      <button
                        type="button"
                        aria-label="Close"
                        onClick={() => {
                          refocus.current = true;
                          close();
                        }}
                        className="group grid size-11 cursor-pointer place-items-center rounded-full text-text-secondary transition-[color,scale] duration-150 hover:text-text-primary active:scale-90"
                      >
                        <FiX size={16} aria-hidden className="transition-transform duration-200 ease-out group-hover:rotate-90 motion-reduce:transform-none" />
                      </button>
                    </motion.div>
                    <ul aria-label="Question">
                      {QUESTIONS.map((q, i) => (
                        <motion.li key={q} variants={ITEM}>
                          <button
                            ref={i === index ? picked : undefined}
                            type="button"
                            aria-pressed={i === index}
                            onClick={() => setIndex(i)}
                            className={cn(
                              "relative flex min-h-11 w-full cursor-pointer items-center rounded-2xl px-3 text-left text-sm transition-[color,scale] duration-150 ease-out active:scale-[0.97]",
                              i === index ? "font-medium text-text-primary" : "text-text-secondary hover:text-text-primary",
                            )}
                          >
                            {i === index && (
                              <motion.span layoutId={`${panel}-pick`} transition={MORPH} className="absolute inset-0 rounded-2xl bg-text-primary/[0.07]" />
                            )}
                            <span className="relative">{q}</span>
                          </button>
                        </motion.li>
                      ))}
                    </ul>
                    <ul className="mt-1.5 grid grid-cols-5 gap-0.5 border-t border-text-primary/[0.08] pt-1.5">
                      {ASSISTANTS.map(({ name, url, Icon, tint, wash, paste }) => (
                        <li key={name}>
                          {/* A plain link, so the tab opens inside the click. Gemini waits a moment so the copy is seen first. */}
                          <a
                            href={paste ? url : url + prompt(QUESTIONS[index])}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => {
                              if (paste) {
                                e.preventDefault();
                                navigator.clipboard?.writeText(decodeURIComponent(prompt(QUESTIONS[index]))).catch(() => {});
                                setTimeout(() => {
                                  const tab = window.open(url, "_blank");
                                  // A browser that refuses the late tab goes there in this one.
                                  if (tab) tab.opener = null;
                                  else window.location.assign(url);
                                }, 900);
                              }
                              setSent(name);
                              clearTimeout(closing.current);
                              closing.current = setTimeout(close, paste ? 2200 : 900);
                            }}
                            aria-label={`Ask ${name}: ${QUESTIONS[index]} (opens in a new tab)`}
                            className={cn(
                              "group flex h-16 flex-col items-center justify-center gap-1.5 rounded-2xl text-xs text-text-secondary transition-[background-color,color,scale] duration-150 ease-out hover:text-text-primary active:scale-[0.93]",
                              wash,
                            )}
                          >
                            <motion.span layoutId={`${panel}-${name}`} transition={{ layout: MORPH }} className="relative grid size-6 place-items-center">
                              <AnimatePresence mode="popLayout" initial={false}>
                                <motion.span
                                  key={sent === name ? "sent" : "logo"}
                                  initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                                  exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                                  transition={POP}
                                  className="block"
                                >
                                  {sent === name ? (
                                    <FiCheck size={20} aria-hidden className="text-text-primary" />
                                  ) : (
                                    <Icon size={20} aria-hidden className={cn("transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-110 motion-reduce:transform-none", tint)} />
                                  )}
                                </motion.span>
                              </AnimatePresence>
                            </motion.span>
                            <motion.span variants={ITEM}>{sent === name ? (paste ? "Copied" : "Opening") : name}</motion.span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
