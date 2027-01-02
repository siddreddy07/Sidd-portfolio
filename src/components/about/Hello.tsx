import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { FaLinkedinIn } from "react-icons/fa";
import { LuCheck, LuCopy, LuFileText, LuMail } from "react-icons/lu";
import { SiGithub, SiX } from "react-icons/si";
import { SITE } from "../../config/site";
import { PROFILE } from "../../data/profile";

const round = "grid size-10 place-items-center rounded-full bg-text-primary/[0.06] text-text-primary transition-[translate,scale] duration-150 hover:-translate-y-0.5 active:scale-90";

function useVizagTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }).format(now);
}

export default function Hello() {
  const time = useVizagTime();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(id);
  }, [copied]);

  return (
    <section aria-labelledby="hello-title" className="flex flex-col gap-4 rounded-2xl bg-surface-studio p-4 sm:p-6 md:flex-row md:items-center md:justify-between">
      <div>
        <h2 id="hello-title" className="text-xl font-medium tracking-tight text-text-primary sm:text-2xl">
          {SITE.availability}.
        </h2>
        <p className="mt-1 text-sm tabular-nums text-text-secondary">
          It’s {time} in {PROFILE.city}.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a href={`mailto:${SITE.email}`} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-text-primary px-4 text-sm font-medium text-bg-studio transition-[scale] active:scale-95">
          <LuMail aria-hidden /> Send a mail
        </a>
        <button type="button" aria-label="Copy email address" title={SITE.email} className={`${round} cursor-pointer`} onClick={() => navigator.clipboard?.writeText(SITE.email).then(() => setCopied(true), () => {})}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={String(copied)} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.15 }}>
              {copied ? <LuCheck aria-hidden /> : <LuCopy aria-hidden />}
            </motion.span>
          </AnimatePresence>
        </button>
        {[
          { label: "GitHub", href: SITE.github, Icon: SiGithub },
          { label: "LinkedIn", href: SITE.linkedin, Icon: FaLinkedinIn },
          { label: "X", href: SITE.x, Icon: SiX },
        ].map(({ label, href, Icon }) => (
          <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className={round}>
            <Icon aria-hidden />
          </a>
        ))}
        <Link to="/resume" aria-label="Resume" title="Resume" className={round}>
          <LuFileText aria-hidden />
        </Link>
      </div>
      <p role="status" className="sr-only">
        {copied ? "Email address copied." : ""}
      </p>
    </section>
  );
}
