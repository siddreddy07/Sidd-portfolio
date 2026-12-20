import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FLAKE_ARM } from "./flake";

// One short snowfall: shortly after arriving, and again on letItSnow(). Never a permanent background.
const FLAKES = 28;

const make = () =>
  Array.from({ length: FLAKES }, () => ({
    left: Math.random() * 100,
    size: 9 + Math.random() * 10,
    spin: (Math.random() - 0.5) * 360,
    delay: Math.random() * 1.4,
    time: 2.8 + Math.random() * 2,
    drift: (Math.random() - 0.5) * 90,
  }));

export default function Flurry() {
  const reduce = useReducedMotion();
  const [flakes, setFlakes] = useState<ReturnType<typeof make>>([]);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const snow = () => {
      setFlakes(make());
      setRun((n) => n + 1);
    };
    const first = setTimeout(snow, 900);
    window.addEventListener("let-it-snow", snow);
    return () => {
      clearTimeout(first);
      window.removeEventListener("let-it-snow", snow);
    };
  }, [reduce]);

  // Clear the flakes once the slowest one has landed.
  useEffect(() => {
    if (!run) return;
    const id = setTimeout(() => setFlakes([]), 6500);
    return () => clearTimeout(id);
  }, [run]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {flakes.map((f, i) => (
        <motion.svg
          key={`${run}-${i}`}
          viewBox="0 0 24 24"
          className="absolute top-0 stroke-[var(--snow)]"
          style={{ left: `${f.left}%`, width: f.size, height: f.size }}
          fill="none"
          strokeWidth={1.8}
          strokeLinecap="round"
          initial={{ y: -20, x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: "100vh", x: f.drift, rotate: f.spin, opacity: [0, 1, 1, 0] }}
          transition={{ duration: f.time, delay: f.delay, ease: "linear" }}
        >
          {[0, 60, 120, 180, 240, 300].map((turn) => (
            <path key={turn} d={FLAKE_ARM} transform={`rotate(${turn} 12 12)`} />
          ))}
        </motion.svg>
      ))}
    </div>
  );
}
