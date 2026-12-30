import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { FiGlobe } from "react-icons/fi";
import { SITE } from "../../config/site";
import { useVisits } from "../../lib/visits";
import FitText from "../ui/FitText";

// The globe (WebGL + flags) only loads once someone shows interest in it.
const loadDialog = () => import("../visitors/VisitorsDialog");
const VisitorsDialog = lazy(loadDialog);

// Keeps the small print readable over the sky.
const chip = "rounded-full bg-bg-studio/80 px-3 py-1";

// `scenic` is the home page, where the footer sits on the sunset it shares with Contact.
export default function Footer({ scenic = false }: { scenic?: boolean }) {
  const visits = useVisits();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  // The wordmark's colours only move while it can be seen: each step repaints the whole name.
  const wordmark = useRef<HTMLDivElement>(null);
  const seen = useInView(wordmark);
  // The name rises into place as the page ends.
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wordmark, offset: ["start end", "end end"] });
  const rise = useTransform(scrollYProgress, [0, 1], ["55%", "0%"]);

  return (
    <footer className={scenic ? "overflow-hidden" : "border-t border-border-studio"}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-5 py-8 text-center font-mono text-xs text-text-secondary md:px-8">
        <p className={scenic ? chip : ""}>© {new Date().getFullYear()} {SITE.name}</p>
        {visits !== null && (
          <p aria-live="polite" className={scenic ? chip : ""}>
            <button
              type="button"
              onPointerEnter={loadDialog}
              onFocus={loadDialog}
              onClick={() => {
                setMounted(true);
                setOpen(true);
              }}
              aria-haspopup="dialog"
              className="group inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 transition-colors hover:bg-text-primary/[0.06] hover:text-text-primary"
            >
              <FiGlobe className="size-3.5 transition-transform duration-500 group-hover:rotate-[160deg]" aria-hidden />
              <span>
                <span className="text-text-primary">{visits.toLocaleString("en-IN")}</span> {visits === 1 ? "visitor" : "visitors"}
              </span>
              <span className="text-text-secondary/70 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden>
                →
              </span>
            </button>
          </p>
        )}
      </div>
      {/* The first name, edge to edge: an oversized wordmark in the latest Spotify album's gradient that fades out at the bottom, scaled to the screen width. */}
      <div
        ref={wordmark}
        data-offscreen={seen ? undefined : ""}
        aria-hidden="true"
        className="mt-2 select-none overflow-hidden px-2 md:px-4"
        style={{ maskImage: "linear-gradient(to bottom, #000 45%, transparent 96%)", WebkitMaskImage: "linear-gradient(to bottom, #000 45%, transparent 96%)" }}
      >
        <motion.div style={{ y: still ? 0 : rise }}>
          <FitText className="font-satoshi font-bold tracking-tighter footer-gradient">{SITE.shortName.split(" ")[0]}</FitText>
        </motion.div>
      </div>
      {mounted && (
        <Suspense fallback={null}>
          <VisitorsDialog open={open} onClose={close} />
        </Suspense>
      )}
    </footer>
  );
}
