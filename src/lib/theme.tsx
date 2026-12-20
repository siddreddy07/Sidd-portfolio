import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { XMAS } from "./season";
import { SANTA, SANTA_BOX, SANTA_INNER, SANTA_SVG } from "../components/season/santa";

type Theme = "dark" | "light";
const KEY = "theme";
// The season's Santa is slower than the circle, so his shape can be seen.
const REVEAL_MS = XMAS ? 1400 : 450;

/** Viewport point the reveal grows from. Omit to grow from the viewport centre. */
export type RevealOrigin = { x: number; y: number };

const ThemeContext = createContext<{ theme: Theme; toggle: (origin?: RevealOrigin) => void }>({
  theme: "dark",
  toggle: () => {},
});

function readTheme(): Theme {
  // The inline script in index.html has already applied the stored theme before first paint.
  if (typeof document !== "undefined" && document.documentElement.dataset.theme === "light") return "light";
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* storage unavailable */
  }
  return "dark";
}

/**
 * Circle clip-path reveal via the View Transitions API, adapted from Magic UI's
 * AnimatedThemeToggler (circle variant). Coordinates are percentages of the snapshot box because
 * Chrome mis-scales px clip-paths on fractional display scales (e.g. Windows at 150%).
 */
function circleClipPaths({ x, y }: RevealOrigin): [string, string] {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const at = `${(x / w) * 100}% ${(y / h) * 100}%`;
  // circle() percentage radii resolve against hypot(w, h) / sqrt(2).
  const radius = `${(r / (Math.hypot(w, h) / Math.SQRT2)) * 100}%`;
  return [`circle(0% at ${at})`, `circle(${radius} at ${at})`];
}

const FRAMES = 30;

/**
 * Santa's size through the reveal, in outline units (pixels): he pops up in the middle of the screen with a little
 * overshoot, holds for a beat so he can be seen, then grows until the whole page is inside him.
 */
function santaGrowth() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const seen = Math.min(w, h) * 0.3;
  const end = (Math.hypot(w / 2, h / 2) / SANTA_INNER) * 1.05;
  const sizes = Array.from({ length: FRAMES + 1 }, (_, f) => {
    const t = f / FRAMES;
    const pop = Math.min(1, t / 0.35);
    const rush = Math.max(0, (t - 0.62) / 0.38);
    return seen * (1 + 2.2 * Math.pow(pop - 1, 3) + 1.2 * Math.pow(pop - 1, 2)) + (end - seen) * rush ** 3;
  });
  return { seen, sizes };
}

function santaClipPaths(sizes: number[]): string[] {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return sizes.map((size) => {
    const points = SANTA.map(([x, y]) => `${(50 + ((x * size) / w) * 100).toFixed(2)}% ${(50 + ((y * size) / h) * 100).toFixed(2)}%`);
    return `polygon(${points.join(", ")})`;
  });
}

/** The coloured drawing, placed exactly over the reveal's outline. It gets its own layer above the two themes. */
function santaDrawing(seen: number) {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = SANTA_SVG;
  Object.assign(el.style, {
    position: "fixed",
    zIndex: "100",
    pointerEvents: "none",
    viewTransitionName: "santa",
    left: `calc(50% + ${SANTA_BOX.left * seen}px)`,
    top: `calc(50% + ${SANTA_BOX.top * seen}px)`,
    width: `${SANTA_BOX.width * seen}px`,
    height: `${SANTA_BOX.height * seen}px`,
  });
  return el;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const busy = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  const toggle = useCallback((origin?: RevealOrigin) => {
    if (busy.current) return;
    const next: Theme = themeRef.current === "dark" ? "light" : "dark";
    const root = document.documentElement;
    // Set the attribute synchronously so the view transition snapshots the new theme.
    const apply = () => {
      root.dataset.theme = next;
      flushSync(() => setTheme(next));
    };

    // Phones and tablets swap instantly. Their browsers lay the view-transition snapshot out against an area that
    // includes the animating address bar (Safari doesn't implement that area at all), so the sticky navbar visibly
    // shifted up and back during the reveal. No snapshot, nothing can move.
    if (
      typeof document.startViewTransition !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce), (hover: none) and (pointer: coarse)").matches
    ) {
      // Same transition freeze as the reveal, so every colour flips in one repaint instead of fading unevenly.
      root.dataset.themeVt = "active";
      apply();
      requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.themeVt));
      return;
    }

    const santa = XMAS ? santaGrowth() : null;
    const clipPath = santa
      ? santaClipPaths(santa.sizes)
      : circleClipPaths(origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 });
    // Added along with the new theme, so it is only in the new snapshot.
    const drawing = santa ? santaDrawing(santa.seen) : null;
    busy.current = true;
    // Freeze CSS transitions so the new snapshot isn't repainting dozens of colour fades under the reveal
    // (the main cause of jank on phones and tablets). See index.css.
    root.dataset.themeVt = "active";
    root.style.setProperty("--theme-vt-duration", `${REVEAL_MS}ms`);
    // Pinned in CSS too, so Firefox doesn't paint the new theme unclipped before the animation starts.
    root.style.setProperty("--theme-vt-clip-from", clipPath[0]);

    const transition = document.startViewTransition(() => {
      apply();
      if (drawing) document.body.append(drawing);
    });
    transition.ready
      .then(() => {
        root.animate(
          { clipPath },
          // Santa's easing is already in his keyframes.
          { duration: REVEAL_MS, easing: XMAS ? "linear" : "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards", pseudoElement: "::view-transition-new(root)" },
        );
        if (!santa) return;
        // The drawing grows in step with the outline, then fades as it rushes outwards.
        const origin = `${-SANTA_BOX.left * santa.seen}px ${-SANTA_BOX.top * santa.seen}px`;
        root.animate(
          santa.sizes.map((size, f) => ({
            transform: `scale(${size / santa.seen})`,
            transformOrigin: origin,
            opacity: Math.min(1, Math.max(0, (0.8 - f / FRAMES) / 0.16)),
          })),
          { duration: REVEAL_MS, fill: "forwards", pseudoElement: "::view-transition-new(santa)" },
        );
      })
      .catch(() => {});
    transition.finished
      .finally(() => {
        busy.current = false;
        drawing?.remove();
        // Release the transition freeze a frame later, once the live page has painted in the new theme.
        requestAnimationFrame(() => delete root.dataset.themeVt);
        root.style.removeProperty("--theme-vt-duration");
        root.style.removeProperty("--theme-vt-clip-from");
      })
      .catch(() => {});
  }, []);

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
