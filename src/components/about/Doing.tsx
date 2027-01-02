import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router";
import { LuArrowUpRight, LuCheck, LuFileText, LuGlobe, LuMic, LuRotateCcw } from "react-icons/lu";
import { PROJECT_ICONS } from "../../lib/projectIcons";
import Heading from "./Heading";

const POP = { type: "spring", stiffness: 340, damping: 26 } as const;
const chip = "rounded-2xl bg-bg-studio px-3 py-2 text-[13px] leading-snug text-text-primary";
const action = "inline-flex min-h-9 cursor-pointer items-center gap-1.5 self-start rounded-full bg-text-primary px-3.5 text-[13px] font-medium text-bg-studio active:scale-95";

const rise = (delay = 0) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { ...POP, delay } });

// Say it, and the bill is made.
function Billing() {
  const [done, setDone] = useState(false);
  return (
    <>
      <p className={chip}>“1 kg atta, 5 litre Surf Excel”</p>
      <AnimatePresence mode="popLayout" initial={false}>
        {done &&
          ["Bill made", "Stock goes down"].map((t, i) => (
            <motion.p key={t} {...rise(i * 0.25)} className="flex items-center gap-2 px-1 text-[13px] text-text-primary">
              <LuCheck aria-hidden className="text-(--graph)" /> {t}
            </motion.p>
          ))}
      </AnimatePresence>
      <button type="button" onClick={() => setDone((d) => !d)} className={`${action} mt-auto`}>
        {done ? <LuRotateCcw aria-hidden /> : <LuMic aria-hidden />}
        {done ? "Again" : "Say it"}
      </button>
    </>
  );
}

// A visitor asks; the answer comes from the site's own pages and documents.
function Answering() {
  const [asked, setAsked] = useState(false);
  return (
    <>
      <div className="flex gap-1.5">
        {[
          { Icon: LuGlobe, t: "Its pages" },
          { Icon: LuFileText, t: "Its documents" },
        ].map(({ Icon, t }, i) => (
          <motion.span key={t} className={`${chip} inline-flex items-center gap-1.5`} animate={asked ? { y: [0, -5, 0] } : { y: 0 }} transition={{ duration: 0.5, delay: i * 0.15 }}>
            <Icon aria-hidden /> {t}
          </motion.span>
        ))}
      </div>
      <AnimatePresence initial={false}>
        {asked && (
          <motion.p {...rise(0.45)} className="px-1 text-[13px] text-text-primary">
            The answer is found there and streams back.
          </motion.p>
        )}
      </AnimatePresence>
      <button type="button" onClick={() => setAsked((a) => !a)} className={`${action} mt-auto`}>
        {asked ? <LuRotateCcw aria-hidden /> : null}
        {asked ? "Again" : "Ask it something"}
      </button>
    </>
  );
}

// Nothing risky runs until the yes.
function Waiting() {
  const [yes, setYes] = useState(false);
  return (
    <>
      <p className={chip}>Run a terminal command?</p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p key={String(yes)} {...rise()} className="flex items-center gap-2 px-1 text-[13px] text-text-primary">
          {yes ? (
            <LuCheck aria-hidden className="text-(--graph)" />
          ) : (
            <motion.span aria-hidden className="size-2 rounded-full bg-[#d99a2b]" animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1.4, repeat: Infinity }} />
          )}
          {yes ? "Confirmed, now it runs" : "Waiting for my yes"}
        </motion.p>
      </AnimatePresence>
      <button type="button" onClick={() => setYes((y) => !y)} className={`${action} mt-auto`}>
        {yes ? <LuRotateCcw aria-hidden /> : null}
        {yes ? "Again" : "Yes"}
      </button>
    </>
  );
}

const THINGS: { slug: string; name: string; line: string; demo: ReactNode }[] = [
  { slug: "bolbhai", name: "BolBhai", line: "A shopkeeper speaks the order.", demo: <Billing /> },
  { slug: "bsdk", name: "BotSDK", line: "A chat that answers a website’s visitors.", demo: <Answering /> },
  { slug: "mew-claw", name: "Mew-Claw", line: "I message it on Telegram and it works on my computer.", demo: <Waiting /> },
];

export default function Doing() {
  return (
    <section aria-labelledby="doing-title">
      <Heading id="doing-title">AI that does the work</Heading>
      {/* A swipeable row on phones, three across from md. */}
      <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5 pb-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {THINGS.map((t, i) => (
          <motion.li
            key={t.slug}
            className="flex min-h-[19rem] w-[82%] shrink-0 snap-start flex-col gap-2.5 rounded-2xl bg-surface-studio p-4 sm:w-[46%] md:w-auto"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link to={`/projects/${t.slug}`} className="group flex items-center gap-2 text-lg font-medium tracking-tight text-text-primary">
              {PROJECT_ICONS[t.slug] && <img src={`/project-icons/${PROJECT_ICONS[t.slug]}`} alt="" width={20} height={20} className="size-5 rounded-[5px] object-contain" />}
              {t.name}
              <LuArrowUpRight aria-hidden size={16} className="ml-auto text-text-secondary transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <p className="text-[13.5px] leading-relaxed text-text-secondary">{t.line}</p>
            {t.demo}
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
