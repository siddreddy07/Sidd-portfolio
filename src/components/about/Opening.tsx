import { useState } from "react";
import { motion } from "motion/react";
import { SITE } from "../../config/site";
import { PROFILE } from "../../data/profile";

const EASE = [0.22, 1, 0.36, 1] as const;
const LINE = "I build products by myself, from the screen you tap down to the database.";

// Two photos, one on the other. Tapping sends the top one to the back.
function Photos() {
  const [top, setTop] = useState(0);
  return (
    <motion.button
      type="button"
      onClick={() => setTop((t) => 1 - t)}
      aria-label="Swap the photo"
      className="relative aspect-[4/5] w-32 shrink-0 cursor-pointer sm:w-48 lg:w-64"
      initial="rest"
      animate="rest"
      whileHover="open"
      whileTap={{ scale: 0.97 }}
    >
      {["/DP.jpeg", "/profile-bw.jpg"].map((src, i) => {
        const front = i === top;
        return (
          <motion.span
            key={src}
            className="absolute inset-0 rounded-2xl bg-surface-studio p-1.5 shadow-lg"
            style={{ zIndex: front ? 2 : 1 }}
            variants={{
              rest: { rotate: front ? -3 : 6, x: front ? 0 : 8 },
              open: { rotate: front ? -6 : 11, x: front ? -6 : 18 },
            }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          >
            <img src={src} alt={front ? SITE.shortName : ""} className="size-full rounded-xl object-cover" />
          </motion.span>
        );
      })}
    </motion.button>
  );
}

export default function Opening() {
  return (
    <header className="flex flex-col-reverse items-start gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
      <div className="min-w-0">
        <h1 className="max-w-[18ch] text-balance text-[clamp(1.875rem,5vw,3.75rem)] font-medium leading-[1.08] tracking-[-0.035em] text-text-primary">
          {LINE.split(" ").map((word, i) => (
            <span key={i}>
              <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 0.6, delay: i * 0.035, ease: EASE }}>
                  {word}
                </motion.span>
              </span>{" "}
            </span>
          ))}
        </h1>
        <motion.p
          className="mt-4 max-w-[46ch] text-pretty text-[15px] leading-relaxed text-text-secondary sm:text-lg"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease: EASE }}
        >
          I’m {SITE.shortName}, from {PROFILE.city}. Lately the things I build have AI inside that does a real job, so it has to get that job right.
        </motion.p>
      </div>
      <motion.div className="self-center sm:self-auto sm:pr-6" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }}>
        <Photos />
      </motion.div>
    </header>
  );
}
