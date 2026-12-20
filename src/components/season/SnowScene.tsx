import { useEffect, useRef, type ReactNode } from "react";
import { FLAKE_ARM } from "./flake";
import SnowText from "./SnowText";

// The footer in season: snow lying on the big name, lumpy banks and laden pines below it that rise at different
// speeds as you reach the bottom of the page (parallax), and six-armed flakes falling at three depths.

const LIFT = [0.08, 0.035, -0.035]; // how far each bank (back to front) rises above the baseline, in name sizes
const RISE = [90, 55, 24]; // how far below its resting place each bank starts
// [position across the width, height as a share of the name's size, bank it stands on]
const PINES = [[0.04, 0.24, 1], [0.085, 0.15, 1], [0.79, 0.13, 0], [0.9, 0.29, 1], [0.95, 0.18, 1]];

const LIGHT = {
  banks: [["#e2eaf5", "#cdd9ea"], ["#f3f7fc", "#c3d3e9"], ["#ffffff", "#c9daef"]],
  snow: "#ffffff",
  shade: "rgba(70,100,145,0.35)",
  flake: "112,148,194",
  pine: ["#3d7a5c", "#24513c"],
};
const DARK: typeof LIGHT = {
  banks: [["#41536f", "#111722"], ["#93a9ca", "#26324a"], ["#ffffff", "#8fa8cc"]],
  snow: "#ffffff",
  shade: "rgba(0,0,0,0.5)",
  flake: "240,246,255",
  pine: ["#2c6249", "#11291f"],
};

// Fixed pseudo-random numbers, so every redraw places the same flakes.
const rand = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// Smooth 1D noise in 0..1.
const noise = (x: number, seed: number) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return rand(i + seed) * (1 - u) + rand(i + 1 + seed) * u;
};

export default function SnowScene({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = host.current;
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!el || !cv || !g) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let frame = 0;
    const arm = new Path2D(FLAKE_ARM);

    let colors = DARK;
    let size = 0; // of the big name
    let baseline = 0;
    let eased = reduce ? 1 : 0; // how far into the footer the page has been scrolled, 0..1

    // Height of a bank's surface at x: a gentle swell plus rounded humps.
    const surface = (layer: number, x: number) => {
      const humps = Math.abs(Math.sin((x / W) * Math.PI * (3 + layer) + layer * 2.1));
      const swell = noise(x / (W / 7), layer * 57) * 0.7 + noise(x / (W / 23), layer * 91) * 0.3;
      return baseline - LIFT[layer] * size - (humps * 0.35 + swell) * Math.min(32, W * 0.035) + layer * 6;
    };

    const bank = (layer: number, dy: number, now: number) => {
      const [hi, lo] = colors.banks[layer];
      const fill = g.createLinearGradient(0, baseline - LIFT[layer] * size - 30 + dy, 0, H);
      fill.addColorStop(0, hi);
      fill.addColorStop(1, lo);
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 4; x += 4) g.lineTo(x, surface(layer, x) + dy);
      g.lineTo(W, H);
      g.fillStyle = fill;
      g.shadowColor = colors.shade;
      g.shadowBlur = 14;
      g.shadowOffsetY = -2;
      g.fill();
      g.shadowColor = "transparent";

      // Grain and glitter just under the surface.
      for (let i = 0; i < W / 7; i++) {
        const x = rand(i + layer * 500) * W;
        const y = surface(layer, x) + dy + 3 + rand(i * 3 + layer) * 34;
        const glint = layer === 2 && i % 9 === 0 ? Math.max(0, Math.sin(now / 500 + i)) : 0;
        g.fillStyle = glint > 0.6 ? `rgba(255,255,255,${glint})` : `rgba(120,150,195,${0.12 + rand(i) * 0.18})`;
        g.fillRect(x, y, glint > 0.6 ? 2.5 : 1.5, glint > 0.6 ? 2.5 : 1.5);
      }
    };

    // A fir: overlapping tiers, each with snow lying along its top.
    const pine = (x: number, base: number, h: number) => {
      for (let t = 0; t < 4; t++) {
        const bottom = base - h * 0.1 - t * h * 0.2;
        const half = h * 0.31 * (1 - t * 0.19);
        const peak = bottom - h * 0.34;
        g.beginPath();
        g.moveTo(x, peak);
        g.lineTo(x + half, bottom);
        g.quadraticCurveTo(x, bottom - h * 0.07, x - half, bottom);
        g.closePath();
        g.fillStyle = colors.pine[t % 2];
        g.fill();
        g.beginPath();
        g.moveTo(x, peak);
        g.lineTo(x + half * 0.7, peak + (bottom - peak) * 0.7);
        g.quadraticCurveTo(x + half * 0.35, peak + (bottom - peak) * 0.5, x + half * 0.1, peak + (bottom - peak) * 0.66);
        g.quadraticCurveTo(x - half * 0.2, peak + (bottom - peak) * 0.45, x - half * 0.68, peak + (bottom - peak) * 0.68);
        g.closePath();
        g.fillStyle = colors.snow;
        g.fill();
      }
    };

    const flakes = (now: number, depth: number) => {
      const count = Math.round((W / 36) * [1, 0.55, 0.22][depth]);
      g.lineCap = "round";
      for (let i = 0; i < count; i++) {
        const seed = i + depth * 1000;
        const speed = (14 + depth * 14) * (0.7 + rand(seed) * 0.6);
        const t = reduce ? 0 : now;
        const y = (rand(seed + 1) * H + (t / 1000) * speed + eased * depth * 90) % H;
        const x = (rand(seed + 2) * W + Math.sin(t / 1100 + seed) * (6 + depth * 6) + W) % W;
        const scale = ([3.5, 5.5, 8.5][depth] * (0.65 + rand(seed + 3) * 0.7)) / 11;
        // Fade in at the top.
        g.strokeStyle = `rgba(${colors.flake},${[0.6, 0.8, 0.95][depth] * Math.min(1, y / 60)})`;
        g.lineWidth = Math.max(1.6, 0.9 / scale); // never thinner than about a pixel
        g.save();
        g.translate(x, y);
        g.scale(scale, scale);
        g.rotate(rand(seed + 4) * 6 + (t / 2600) * (rand(seed + 5) - 0.5) * 2);
        for (let k = 0; k < 6; k++) {
          g.rotate(Math.PI / 3);
          g.translate(-12, -12);
          g.stroke(arm);
          g.translate(12, 12);
        }
        g.restore();
      }
    };

    const draw = () => {
      const now = performance.now();
      const rect = el.getBoundingClientRect();
      const target = Math.min(1, Math.max(0, (innerHeight - rect.top) / rect.height));
      eased = reduce ? 1 : eased + (target - eased) * 0.08;
      g.clearRect(0, 0, W, H);
      flakes(now, 0);
      for (let layer = 0; layer < 3; layer++) {
        const dy = (1 - eased) * RISE[layer];
        bank(layer, dy, now);
        for (const [at, h, on] of PINES) {
          if (on === layer) pine(at * W, surface(layer, at * W) + dy + 8, Math.max(24, h * size));
        }
        if (layer > 0) flakes(now, layer);
      }
      frame = reduce ? 0 : requestAnimationFrame(draw);
    };

    const measure = () => {
      colors = document.documentElement.dataset.theme === "light" ? LIGHT : DARK;
      W = el.clientWidth;
      H = el.clientHeight;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr;
      cv.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Where the letters stand, so the banks can bury just their feet.
      const spans = el.querySelectorAll<HTMLElement>(".footer-gradient");
      const word = spans[spans.length - 1]; // the first one is FitText's hidden measuring copy
      if (word) {
        const css = getComputedStyle(word);
        size = parseFloat(css.fontSize);
        g.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
        baseline = word.getBoundingClientRect().top - el.getBoundingClientRect().top + g.measureText("S").fontBoundingBoxAscent;
      }
      if (reduce) requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      measure();
      frame = requestAnimationFrame(draw);
    });
    seen.observe(el);
    const theme = new MutationObserver(measure);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    // The name is sized after the fonts arrive.
    document.fonts?.ready.then(() => requestAnimationFrame(measure));

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      theme.disconnect();
    };
  }, []);

  return (
    <div ref={host} className="relative overflow-x-clip">
      <SnowText className="block">{children}</SnowText>
      {/* Ground for the banks below the name. */}
      <div className="h-10 md:h-14" />
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
    </div>
  );
}
