// The shared brushes for the manga-background scenery: soft gradients, sunlit cumulus, hazy ridges, calm water.
// Everything is painted once onto a canvas; only the finished layers move.

export type Ctx = CanvasRenderingContext2D;

// Repeatable noise, so a resize or theme change paints the same scene.
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A vertical gradient over a band. Stops are [position 0..1, colour]; use "#rrggbbaa" for transparency. */
export function wash(ctx: Ctx, x: number, y: number, w: number, h: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  stops.forEach(([at, colour]) => g.addColorStop(at, colour));
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A soft round light. `colour` is "#rrggbb"; it fades to nothing at radius r. */
export function glow(ctx: Ctx, x: number, y: number, r: number, colour: string, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  const hex = (a: number) => Math.round(a * 255).toString(16).padStart(2, "0");
  g.addColorStop(0, colour + hex(alpha));
  g.addColorStop(0.4, colour + hex(alpha * 0.45));
  g.addColorStop(1, colour + "00");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/**
 * A towering anime cloud standing on `base`, centred on `x`. Each puff is lit from above (towards `sunX`) and
 * shaded underneath, and the bottom melts into the haze.
 */
export function cumulus(
  ctx: Ctx,
  o: { x: number; base: number; width: number; height: number; lit: string; shade: string; haze: string; sunX: number; seed: number; alpha?: number },
) {
  const rand = seeded(o.seed);
  const pad = o.width * 0.2;
  const w = Math.ceil(o.width + pad * 2);
  const h = Math.ceil(o.height + pad * 2);
  if (w < 4 || h < 4) return;
  const scale = ctx.getTransform().a;
  const off = document.createElement("canvas");
  off.width = w * scale;
  off.height = h * scale;
  const c = off.getContext("2d")!;
  c.scale(scale, scale);

  const floor = h - pad;
  const lean = o.sunX < o.x ? -1 : 1;
  // Big puffs low and in the middle, smaller ones climbing into towers.
  const puffs = Array.from({ length: 90 }, () => {
    const u = rand();
    const dome = Math.sin(u * Math.PI) ** 0.8 * (0.65 + 0.35 * Math.sin(u * 9 + o.seed));
    const lift = rand() ** 0.8 * dome;
    const r = o.width * (0.035 + rand() * 0.075) * (1.2 - lift * 0.5);
    return { x: pad + u * o.width, y: floor - lift * (o.height - r) - r * 0.35, r };
  }).sort((a, b) => a.y - b.y);

  c.fillStyle = o.shade;
  for (const p of puffs) {
    c.beginPath();
    c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    c.fill();
  }
  c.globalCompositeOperation = "source-atop";
  for (const p of puffs) {
    const cx = p.x + lean * p.r * 0.3;
    const cy = p.y - p.r * 0.45;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, p.r * 1.25);
    g.addColorStop(0, o.lit);
    g.addColorStop(0.55, o.lit + "d0");
    g.addColorStop(1, o.lit + "00");
    c.fillStyle = g;
    c.beginPath();
    c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    c.fill();
  }
  wash(c, 0, floor - o.height * 0.4, w, o.height * 0.4 + pad, [[0, o.haze + "00"], [1, o.haze + "ee"]]);
  // Melt the flat underside away.
  c.globalCompositeOperation = "destination-out";
  wash(c, 0, floor - o.height * 0.14, w, o.height * 0.14 + pad, [[0, "#00000000"], [0.75, "#000000ff"], [1, "#000000ff"]]);

  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.drawImage(off, o.x - w / 2, o.base - floor, w, h);
  ctx.restore();
}

/**
 * A mountain ridge from x0 to x1 sitting on `base`. `shape(u)` gives its height (0..1 of `height`) at u across the
 * span; fine jitter is added. Filled top colour to bottom colour, so distant ridges can fade into haze.
 */
export function ridge(
  ctx: Ctx,
  o: { x0: number; x1: number; base: number; height: number; shape: (u: number) => number; top: string; bottom: string; rough?: number; seed: number },
) {
  const rand = seeded(o.seed);
  const step = 3;
  const n = Math.ceil((o.x1 - o.x0) / step);
  const g = ctx.createLinearGradient(0, o.base - o.height, 0, o.base);
  g.addColorStop(0, o.top);
  g.addColorStop(1, o.bottom);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(o.x0, o.base);
  let drift = 0;
  for (let i = 0; i <= n; i++) {
    drift = drift * 0.8 + (rand() - 0.5) * (o.rough ?? 0.02);
    const y = o.base - Math.max(0, o.shape(i / n) + drift) * o.height;
    ctx.lineTo(o.x0 + i * step, y);
  }
  ctx.lineTo(o.x1, o.base);
  ctx.closePath();
  ctx.fill();
}

/** A hill-shaped bump for ridge shapes. */
export const bump = (u: number, at: number, width: number) => Math.exp(-(((u - at) / width) ** 2));

/** Still water from `top` downwards, with broken light under the sun at `sunX`. */
export function sea(ctx: Ctx, o: { w: number; top: number; h: number; stops: [number, string][]; glint: string; sunX: number; seed: number }) {
  wash(ctx, 0, o.top, o.w, o.h, o.stops);
  const rand = seeded(o.seed);
  ctx.fillStyle = o.glint;
  for (let i = 0; i < 420; i++) {
    const depth = rand() ** 1.6;
    const y = o.top + 1 + depth * o.h;
    const near = i % 3 !== 0;
    const spread = near ? 30 + depth * 220 : o.w / 2;
    const x = near ? o.sunX + (rand() - 0.5) * spread : rand() * o.w;
    const len = (6 + rand() * 30) * (0.5 + depth);
    ctx.globalAlpha = (near ? 0.75 : 0.22) * (1 - depth * 0.6) * (0.4 + rand() * 0.6);
    ctx.beginPath();
    ctx.ellipse(x, y, len / 2, 0.6 + depth * 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Round clumps of leaves or blossom, for tree lines and foreground bushes. */
export function foliage(ctx: Ctx, o: { x: number; y: number; rx: number; ry: number; colours: string[]; size: number; count: number; seed: number }) {
  const rand = seeded(o.seed);
  for (let i = 0; i < o.count; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand());
    const y = Math.sin(a) * d;
    // Upper leaves catch the light: later colours sit towards the top.
    const tone = Math.min(o.colours.length - 1, Math.max(0, Math.floor(((1 - y) / 2) * o.colours.length + (rand() - 0.5))));
    ctx.fillStyle = o.colours[tone];
    ctx.beginPath();
    ctx.ellipse(o.x + Math.cos(a) * d * o.rx, o.y + y * o.ry, o.size * (0.5 + rand()), o.size * (0.35 + rand() * 0.6), rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
