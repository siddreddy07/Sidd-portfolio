import { useId } from "react";
import { motion } from "motion/react";
import { useTheme } from "../../lib/theme";
import { cn } from "../../lib/utils";

/**
 * Sun/moon toggle adapted from Skiper UI "Theme toggle buttons" (skiper4, variant 2) by @gxuri,
 * itself inspired by toggles.dev. Controlled by the site theme instead of local state.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  // Unique per instance: the header renders a desktop and a mobile toggle, and a duplicate id breaks the clip.
  const clipId = `theme-toggle-clip-${useId().replace(/:/g, "")}`;

  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "size-9 rounded-full border border-border-studio p-1.5 text-text-primary transition-colors hover:border-text-secondary active:scale-95",
        className,
      )}
    >
      <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="currentColor" strokeLinecap="round" viewBox="0 0 32 32">
        <clipPath id={clipId}>
          <motion.path
            animate={{ y: isDark ? 10 : 0, x: isDark ? -12 : 0 }}
            transition={{ ease: "easeInOut", duration: 0.35 }}
            d="M0-5h30a1 1 0 0 0 9 13v24H0Z"
          />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <motion.circle initial={false} animate={{ r: isDark ? 10 : 8 }} transition={{ ease: "easeInOut", duration: 0.35 }} cx="16" cy="16" />
          <motion.g
            animate={{ rotate: isDark ? -100 : 0, scale: isDark ? 0.5 : 1, opacity: isDark ? 0 : 1 }}
            transition={{ ease: "easeInOut", duration: 0.35 }}
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M16 5.5v-4" />
            <path d="M16 30.5v-4" />
            <path d="M1.5 16h4" />
            <path d="M26.5 16h4" />
            <path d="m23.4 8.6 2.8-2.8" />
            <path d="m5.7 26.3 2.9-2.9" />
            <path d="m5.8 5.8 2.8 2.8" />
            <path d="m23.4 23.4 2.9 2.9" />
          </motion.g>
        </g>
      </svg>
    </button>
  );
}
