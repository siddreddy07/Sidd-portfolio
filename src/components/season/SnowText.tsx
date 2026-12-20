import { useEffect, useRef, type ReactNode } from "react";

// Snow lying on top of whatever text is inside. The text is redrawn off screen exactly where the page has it, its
// upward facing edges are read back, and snow is painted along them on a canvas laid over it.

const LIGHT = { cap: ["#ffffff", "#c6d8f0"], heading: ["#c3d7f1", "#94b3da"], small: "#8aaad3", shade: "rgba(70,100,145,0.38)" };
const DARK = { cap: ["#ffffff", "#b4c9e8"], heading: ["#b9dbff", "#8fbef5"], small: "#a9d0ff", shade: "rgba(0,0,0,0.5)" };

// Fixed pseudo-random numbers, so the snow keeps its shape across redraws.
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

// One stretch of a letter's top edge: x0 and the y of each pixel to its right.
type Ledge = { x0: number; top: number[]; size: number };
type Glyph = { ch: string; x: number; y: number; font: string; size: number };

// Every visible character inside `host`, grouped into lines.
function readLines(host: HTMLElement) {
  const origin = host.getBoundingClientRect();
  // An ancestor may be mid-animation and scaled; measure in the element's own pixels.
  const zoom = host.offsetWidth ? origin.width / host.offsetWidth : 1;
  const lines: Glyph[][] = [];
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const ruler = document.createElement("canvas").getContext("2d");
  if (!ruler) return lines;

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    const text = node.textContent ?? "";
    if (!el || el.closest(".sr-only")) continue;
    const css = getComputedStyle(el);
    if (css.visibility === "hidden") continue;
    const size = parseFloat(css.fontSize);
    const font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    ruler.font = font;
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      const ch = css.textTransform === "uppercase" ? text[i].toUpperCase() : text[i];
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      const y = (r.top - origin.top) / zoom + ruler.measureText(ch).fontBoundingBoxAscent;
      const glyph = { ch, x: (r.left - origin.left) / zoom, y, font, size };
      const line = lines.find((l) => Math.abs(l[0].y - y) < size * 0.5);
      if (line) line.push(glyph);
      else lines.push([glyph]);
    }
  }
  return lines;
}

function findLedges(line: Glyph[], width: number, height: number, side: number, pad: number) {
  const size = Math.max(...line.map((g) => g.size));
  const q = size < 60 ? 3 : 1; // small text is sampled finer
  const c = document.createElement("canvas");
  c.width = width * q;
  c.height = height * q;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  g.scale(q, q);
  for (const { ch, x, y, font } of line) {
    g.font = font;
    g.fillText(ch, x + side, y + pad);
  }

  const data = g.getImageData(0, 0, c.width, c.height).data;
  const ledges: Ledge[] = [];
  let run: Ledge | null = null;
  for (let x = 0; x < width; x++) {
    let row = 0;
    const col = x * q + (q >> 1);
    while (row < c.height && data[(row * c.width + col) * 4 + 3] < 128) row++;
    const y = row / q;
    const last = run?.top[run.top.length - 1];
    // A sudden step means a new ledge (the next letter, or the side of a stem).
    if (row === c.height || (last !== undefined && Math.abs(y - last) > Math.max(2, size * 0.012))) run = null;
    if (row === c.height) continue;
    if (!run) ledges.push((run = { x0: x, top: [], size }));
    run.top.push(y);
  }
  // Drop slivers caught on the steep sides of big letters.
  return ledges.filter((l) => l.top.length > Math.max(2, size * 0.04));
}

// A heap of snow resting on one ledge: rounded at the ends, lumpy on top, drooping a little over the front.
function heap(g: CanvasRenderingContext2D, { x0, top, size }: Ledge) {
  // Big lettering can carry a deep, dripping cap. Smaller text gets a thin one that stays above the letters.
  const big = size > 90;
  const thick = big ? size * 0.05 : Math.max(2.2, size * 0.085);
  const n = top.length;
  const round = Math.min(thick * 1.4, n / 2);
  const taper = (i: number) => {
    const t = Math.min(1, (Math.min(i, n - 1 - i) + 0.5) / round);
    return Math.sqrt(t * (2 - t));
  };
  const lump = Math.max(5, size * 0.04);
  g.beginPath();
  g.moveTo(x0, top[0]);
  for (let i = 0; i < n; i++) g.lineTo(x0 + i, top[i] - taper(i) * thick * (0.7 + 0.6 * noise((x0 + i) / lump, 3)));
  for (let i = n - 1; i >= 0; i--) {
    const drip = Math.pow(noise((x0 + i) / (lump / 2), 41), 4) * thick * 1.1;
    g.lineTo(x0 + i, top[i] + (big ? taper(i) * (thick * 0.25 + drip) : 0.6));
  }
  g.closePath();
}

export default function SnowText({ children, className = "inline-block" }: { children: ReactNode; className?: string }) {
  const host = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = host.current;
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!el || !cv || !g) return;
    let timer = 0;
    let visible = false;

    const paint = () => {
      const lines = readLines(el);
      const pad = 32; // room for snow above the text
      const side = 8; // little at the sides, so the canvas never widens the page on a phone
      const W = el.offsetWidth + side * 2;
      const H = el.offsetHeight + pad * 2;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr;
      cv.height = H * dpr;
      Object.assign(cv.style, { width: `${W}px`, height: `${H}px`, left: `${-side}px`, top: `${-pad}px`, opacity: "1" });
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const colors = document.documentElement.dataset.theme === "light" ? LIGHT : DARK;
      for (const line of lines) {
        for (const ledge of findLedges(line, W, H, side, pad)) {
          const [hi, lo] = ledge.size > 90 ? colors.cap : colors.heading;
          const fill = g.createLinearGradient(0, pad, 0, H - pad);
          fill.addColorStop(0, hi);
          fill.addColorStop(1, lo);
          heap(g, ledge);
          g.fillStyle = ledge.size < 20 ? colors.small : fill;
          // Only the big name casts a shadow; on smaller text it would cut into the letters.
          g.shadowColor = ledge.size > 90 ? colors.shade : "transparent";
          g.shadowBlur = Math.min(5, ledge.size * 0.08);
          g.shadowOffsetY = Math.min(4, ledge.size * 0.06) * dpr;
          g.fill();
        }
      }
    };

    // Headings animate in, so let the text come to rest before the snow settles on it.
    const settle = () => {
      clearTimeout(timer);
      cv.style.opacity = "0";
      if (visible) timer = window.setTimeout(() => document.fonts.ready.then(paint), 1100);
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      settle();
    });
    seen.observe(el);
    const resize = new ResizeObserver(settle);
    resize.observe(el);
    const theme = new MutationObserver(settle);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    return () => {
      clearTimeout(timer);
      seen.disconnect();
      resize.disconnect();
      theme.disconnect();
    };
  }, []);

  return (
    <span ref={host} className={`relative ${className}`}>
      {children}
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute left-0 top-0 size-0 max-w-none opacity-0 transition-opacity duration-700" />
    </span>
  );
}
