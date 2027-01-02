import { useId } from "react";
import { motion } from "motion/react";
import { useVisits } from "../../lib/visits";

// The name, exactly as wide as the page, printed in faded earthy colours with a grain over them, like an old poster.
// Only the very feet of the letters run off the page.
function Wordmark() {
  const id = useId();
  return (
    <svg viewBox="0 0 560 98" aria-hidden className="block w-full overflow-hidden">
      <defs>
        {/* One colour: faded rust, thinning downwards. */}
        <linearGradient id={`${id}ink`} x1="0" y1="0" x2="0" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#b0603f" />
          <stop offset="1" stopColor="#b0603f" stopOpacity="0.35" />
        </linearGradient>
        {/* Speckles of the page show through the ink. */}
        <filter id={`${id}grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.05" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <text x="1" y="108" textLength="558" lengthAdjust="spacingAndGlyphs" fill={`url(#${id}ink)`} opacity="0.88" filter={`url(#${id}grain)`} className="text-[140px] font-black tracking-[-0.045em]">
        Siddharth
      </text>
    </svg>
  );
}

// The close of every page: the name, stuck to the bottom edge, and nothing else.
export default function Footer() {
  // Nothing is shown for it, but the visit is still counted.
  useVisits();

  return (
    <footer className="overflow-hidden px-3 pt-6 md:px-6">
      <motion.div
        className="relative isolate mx-auto max-w-[1400px] select-none"
        initial={{ y: "60%" }}
        whileInView={{ y: "0%" }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <Wordmark />
      </motion.div>
    </footer>
  );
}
