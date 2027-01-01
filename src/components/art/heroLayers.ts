// The first screen: the bay at Vizag painted like anime-film background art. Big sunlit cumulus at the edges,
// the Eastern Ghats in haze, a calm sea and the Dolphin's Nose with its lighthouse. The middle stays quiet for the text.
import { bump, foliage, glow, ridge, sea, seeded, wash, type Ctx } from "./paint";
import type { Frame, Layer } from "./Scenery";

const horizonOf = ({ h, small }: Frame) => Math.round(h * (small ? 0.845 : 0.8));

/**
 * Fades the foot of the whole scene into the next section. It masks the box holding the layers, not the canvases,
 * so the soft edge stays put while the layers move with the scroll.
 */
function meltFoot(ctx: Ctx) {
  const box = ctx.canvas instanceof HTMLCanvasElement ? ctx.canvas.closest<HTMLElement>(".scenery") : null;
  if (box) box.style.maskImage = "linear-gradient(to bottom, #000 86%, #0006 94%, #0000 99.5%)";
}

// ---------- painted cumulus ----------

const lattice = (() => {
  const rand = seeded(7);
  return Float32Array.from({ length: 256 * 256 }, rand);
})();

function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let fx = x - xi;
  let fy = y - yi;
  fx *= fx * (3 - 2 * fx);
  fy *= fy * (3 - 2 * fy);
  const a = ((yi & 255) << 8) | (xi & 255);
  const b = ((yi & 255) << 8) | ((xi + 1) & 255);
  const c = (((yi + 1) & 255) << 8) | (xi & 255);
  const d = (((yi + 1) & 255) << 8) | ((xi + 1) & 255);
  const top = lattice[a] + (lattice[b] - lattice[a]) * fx;
  return top + (lattice[c] + (lattice[d] - lattice[c]) * fx - top) * fy;
}

const fbm = (x: number, y: number) => (noise(x, y) * 4 + noise(x * 2.1, y * 2.1) * 2 + noise(x * 4.3, y * 4.3)) / 7;

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function boxBlur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const pass = (from: Float32Array, to: Float32Array, len: number, lines: number, step: number, stride: number) => {
    for (let l = 0; l < lines; l++) {
      const start = l * stride;
      const end = start + (len - 1) * step;
      let sum = from[start] * r;
      for (let i = 0; i <= r; i++) sum += from[Math.min(end, start + i * step)];
      for (let i = 0, p = start; i < len; i++, p += step) {
        to[p] = sum / (2 * r + 1);
        sum += from[Math.min(end, p + (r + 1) * step)] - from[Math.max(start, p - r * step)];
      }
    }
  };
  pass(src, tmp, w, h, 1, w);
  pass(tmp, out, h, w, w, 1);
  return out;
}

interface Cloud {
  x: number; // centre
  base: number;
  width: number;
  height: number;
  peak: number; // where the tallest tower stands, 0..1 across
  sun: number; // -1 lit from the left, 1 from the right
  colours: [string, string, string, string]; // shadow, middle, lit, warm underside
  seed: number;
  alpha?: number;
}

/**
 * A cumulus modelled as a heap of spheres, lit as a solid, then ruffled with noise. Worked out on a small canvas and
 * scaled up, which gives the soft gouache edge.
 */
function cloud(ctx: Ctx, o: Cloud) {
  const res = 0.5;
  const pad = o.width * 0.14;
  const W = Math.ceil((o.width + pad * 2) * res);
  const H = Math.ceil((o.height + pad * 2) * res);
  if (W < 8 || H < 8) return;
  const rand = seeded(o.seed);
  const cw = o.width * res;
  const ch = o.height * res;
  const left = pad * res;
  const floor = H - pad * res;

  const high = new Float32Array(W * H);
  const cover = new Float32Array(W * H);
  const stamp = (cx: number, cy: number, r: number, z: number) => {
    const x1 = Math.min(W - 1, Math.ceil(cx + r));
    const y1 = Math.min(H - 1, Math.ceil(cy + r));
    for (let y = Math.max(0, Math.floor(cy - r)); y <= y1; y++) {
      for (let x = Math.max(0, Math.floor(cx - r)); x <= x1; x++) {
        const q = 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r);
        if (q <= 0) continue;
        const i = y * W + x;
        const v = z + Math.sqrt(q) * r;
        if (v > high[i]) high[i] = v;
        const a = smooth(0, 0.3, q);
        if (a > cover[i]) cover[i] = a;
      }
    }
  };

  // Large masses make the silhouette; two rounds of smaller puffs along their upper rims make the cauliflower.
  const grow = (cx: number, cy: number, r: number, z: number, depth: number) => {
    stamp(cx, cy, r, z);
    if (depth === 0) return;
    const n = depth === 2 ? 9 : 5;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (-0.05 + rand() * 1.1);
      const d = r * (0.62 + rand() * 0.3);
      grow(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.22 + rand() * 0.22), z + r * (0.2 + rand() * 0.45), depth - 1);
    }
  };
  const unit = Math.min(cw, ch * 1.4);
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.2 + rand() * 0.6) / 9;
    const r = unit * (0.07 + rand() * 0.06) * (0.55 + Math.sin(u * Math.PI) * 0.6);
    grow(left + u * cw, floor - r * 0.7, r, rand() * r * 0.5, 2);
  }
  for (let i = 0; i < 8; i++) {
    const t = i / 7; // up the tower
    const u = o.peak + (rand() - 0.5) * 0.42 * (1 - t * 0.7);
    const r = unit * (0.19 - t * 0.09) * (0.8 + rand() * 0.35);
    grow(left + u * cw, floor - r * 0.6 - t * Math.max(0, ch - r * 2.1), r, rand() * r * 0.4, 2);
  }

  const soft = boxBlur(high, W, H, Math.max(1, Math.round(unit * 0.008)));
  const broad = boxBlur(high, W, H, Math.max(3, Math.round(unit * 0.06)));

  const [shade, mid, lit, warm] = o.colours.map(rgb);
  const img = new ImageData(W, H);
  const lx = o.sun * 0.66;
  const ly = -0.68;
  const lz = 0.32;
  const reach = unit * 0.09;
  const ruffle = unit * 0.045;
  const freq = 17 / unit;
  const at = (x: number, y: number) => Math.min(H - 1, Math.max(0, y | 0)) * W + Math.min(W - 1, Math.max(0, x | 0));

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (broad[y * W + x] === 0) continue; // open sky
      const nx = fbm(x * freq, y * freq) - 0.5;
      const ny = fbm(x * freq + 31, y * freq + 17) - 0.5;
      const sx = x + nx * ruffle * 2;
      const sy = y + ny * ruffle * 2;
      const i = at(sx, sy);
      let a = cover[i];
      if (a <= 0.001) continue;
      const gx = (soft[at(sx + 2, sy)] - soft[at(sx - 2, sy)]) / 4;
      const gy = (soft[at(sx, sy + 2)] - soft[at(sx, sy - 2)]) / 4;
      const len = Math.hypot(gx, gy, 1);
      const diffuse = (-gx * lx - gy * ly + lz) / len;
      // Big towers throw soft shade over what sits behind them, away from the sun.
      const cast = smooth(0, unit * 0.09, broad[at(sx + lx * reach, sy + ly * reach)] - broad[i]);
      const up = (floor - y) / ch;
      const lum = diffuse * 0.62 + up * 0.55 - cast * 0.3 + nx * 0.25;
      const t1 = smooth(-0.02, 0.5, lum);
      const t2 = smooth(0.38, 0.84, lum);
      const low = smooth(0.32, 0.04, up) * 0.7;
      const p = (y * W + x) * 4;
      for (let k = 0; k < 3; k++) {
        let c = shade[k] + (mid[k] - shade[k]) * t1;
        c += (lit[k] - c) * t2;
        img.data[p + k] = c + (warm[k] - c) * low;
      }
      a *= smooth(0, 0.2, up + ny * 0.22);
      img.data[p + 3] = a * 255;
    }
  }

  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  off.getContext("2d")!.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(off, o.x - o.width / 2 - pad, o.base - o.height - pad, W / res, H / res);
  ctx.restore();
}

/** A long thin brush stroke of cloud or light: a squashed glow. */
function streak(ctx: Ctx, x: number, y: number, rx: number, ry: number, colour: string, alpha: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  glow(ctx, 0, 0, rx, colour, alpha);
  ctx.restore();
}

// ---------- layers ----------

function paintSky(ctx: Ctx, frame: Frame) {
  const { w, h, night, small } = frame;
  const sky = horizonOf(frame);
  const rand = seeded(11);
  meltFoot(ctx);

  if (night) {
    wash(ctx, 0, 0, w, sky + 4, [
      [0, "#08080800"], [0.3, "#0b0c1a80"], [0.55, "#12142d"], [0.74, "#22204a"], [0.87, "#442c5a"], [0.95, "#6e3d61"], [1, "#9c5c70"],
    ]);
    wash(ctx, 0, sky, w, h - sky, [[0, "#3a2a48"], [1, "#080808"]]);
    for (let i = 0; i < (small ? 110 : 280); i++) {
      const x = rand() * w;
      const y = rand() ** 1.5 * sky * 0.85;
      const calm = x > w * 0.25 && x < w * 0.75 && y > h * 0.18 && y < h * 0.7 ? 0.3 : 1;
      ctx.globalAlpha = (0.2 + rand() * 0.75) * calm * (1 - (y / sky) * 0.6);
      ctx.fillStyle = rand() > 0.82 ? "#ffd9c4" : "#dfe6ff";
      ctx.beginPath();
      ctx.arc(x, y, rand() > 0.96 ? 1.5 : 0.4 + rand() * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // A faint comet falling on the left.
    const cx = w * (small ? 0.2 : 0.17);
    const cy = h * (small ? 0.09 : 0.17);
    const tail = ctx.createLinearGradient(cx, cy, cx - w * 0.14, cy - h * 0.11);
    tail.addColorStop(0, "#cfe0ffcc");
    tail.addColorStop(1, "#8fa6ff00");
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(cx + 1, cy + 1);
    ctx.lineTo(cx - w * 0.14, cy - h * 0.11);
    ctx.lineTo(cx - 1.5, cy - 1.5);
    ctx.fill();
    glow(ctx, cx, cy, 14, "#dbe6ff", 0.8);

    // Crescent moon.
    const mx = w * (small ? 0.83 : 0.84);
    const my = Math.max(h * (small ? 0.09 : 0.16), (small ? 13 : 24) + 6); // never cut off in a short frame
    const r = small ? 13 : 24;
    glow(ctx, mx, my, r * 7, "#8f9ae0", 0.3);
    const moon = document.createElement("canvas");
    moon.width = moon.height = r * 6;
    const m = moon.getContext("2d")!;
    m.scale(2, 2);
    m.fillStyle = "#f6f1de";
    m.beginPath();
    m.arc(r * 1.5, r * 1.5, r, 0, Math.PI * 2);
    m.fill();
    m.globalCompositeOperation = "destination-out";
    m.beginPath();
    m.arc(r * 1.05, r * 1.22, r * 0.93, 0, Math.PI * 2);
    m.fill();
    ctx.drawImage(moon, mx - r * 1.5, my - r * 1.5, r * 3, r * 3);
    streak(ctx, w * 0.82, sky * 0.93, w * 0.34, h * 0.06, "#e58a86", 0.45);
    streak(ctx, w * 0.12, sky * 0.9, w * 0.28, h * 0.04, "#7d5aa0", 0.4);
  } else {
    wash(ctx, 0, 0, w, sky + 4, [
      [0, "#f6f5f000"], [0.1, "#d8e8f266"], [0.28, "#bcdbf4"], [0.52, "#b4d8f6"], [0.72, "#cbe6f7"], [0.88, "#e9f1f2"], [1, "#fbeede"],
    ]);
    wash(ctx, 0, sky, w, h - sky, [[0, "#d5e8ee"], [1, "#f6f5f0"]]);
    // Deeper blue towards the top corners, so the middle reads as open light.
    glow(ctx, 0, h * 0.14, w * (small ? 0.7 : 0.42), "#6fb0ee", 0.6);
    glow(ctx, w, h * 0.16, w * (small ? 0.7 : 0.4), "#74b4ee", 0.45);
    glow(ctx, w * 0.9, sky * 0.82, w * 0.3, "#fff1cf", 0.75);
    glow(ctx, w * 0.5, h * 0.46, Math.min(w * 0.42, h * 0.55), "#f2f8fb", 0.65);
    // High wisps.
    for (let i = 0; i < 10; i++) {
      const right = i % 2 === 0;
      streak(ctx, w * (right ? 0.74 + rand() * 0.26 : rand() * 0.24), h * (0.1 + rand() * 0.2), w * (0.04 + rand() * 0.1), 4 + rand() * 7, "#ffffff", 0.42);
    }
  }
  // Come in gently under the navbar.
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  wash(ctx, 0, 0, w, h * 0.13, [[0, "#000000ff"], [1, "#00000000"]]);
  ctx.restore();
}

function paintClouds(ctx: Ctx, frame: Frame) {
  const { w, h, night, small } = frame;
  const sea = horizonOf(frame);
  const colours: Cloud["colours"] = night ? ["#1b1c3a", "#34366a", "#8d8fc4", "#80486c"] : ["#9db0de", "#cbd6f2", "#fffdf6", "#e6dcea"];
  const c = (o: Omit<Cloud, "colours">) => cloud(ctx, { ...o, colours });
  const base = sea + h * 0.015;

  // The low bank far out over the sea.
  const far = small ? 0.075 : 0.085;
  c({ x: w * 0.3, base, width: w * 0.34, height: h * far * 0.8, peak: 0.3, sun: 1, seed: 41, alpha: night ? 0.55 : 0.75 });
  c({ x: w * 0.66, base, width: w * 0.4, height: h * far, peak: 0.7, sun: 1, seed: 57, alpha: night ? 0.55 : 0.8 });

  if (small) {
    const view = w - 80; // the canvas bleeds 40px past each side of the screen
    c({ x: 40 + view * 0.12, base, width: view * 0.62, height: h * 0.22, peak: 0.38, sun: 1, seed: 5, alpha: night ? 0.6 : 1 });
    c({ x: 40 + view * 0.93, base, width: view * 0.48, height: h * 0.17, peak: 0.6, sun: -1, seed: 23, alpha: night ? 0.55 : 1 });
  } else {
    const wide = Math.min(w * 0.36, h * 0.72);
    // The great thunderhead on the left and its smaller neighbour across the bay.
    c({ x: wide * 0.41, base, width: wide, height: h * 0.67, peak: 0.32, sun: 1, seed: 5, alpha: night ? 0.85 : 1 });
    c({ x: wide * 0.9, base, width: wide * 0.62, height: h * 0.2, peak: 0.55, sun: 1, seed: 14, alpha: night ? 0.75 : 0.95 });
    c({ x: w - wide * 0.34, base, width: wide * 0.88, height: h * 0.49, peak: 0.68, sun: -1, seed: 23, alpha: night ? 0.75 : 1 });
  }
}

function paintBay(ctx: Ctx, frame: Frame) {
  const { w, h, night, small } = frame;
  const top = horizonOf(frame);
  const amp = small ? h * 0.06 : h * 0.095;

  // Two ranges of the Ghats, high at the sides and almost gone in the middle.
  ridge(ctx, {
    x0: 0, x1: w, base: top + 2, height: amp,
    shape: (u) => 0.12 + bump(u, 0.04, 0.13) * 0.8 + bump(u, 0.2, 0.08) * 0.45 + bump(u, 0.36, 0.08) * 0.14 + bump(u, 0.8, 0.1) * 0.5 + bump(u, 0.97, 0.12) * 0.7,
    top: night ? "#36305c" : "#a6bbdf", bottom: night ? "#4d3658" : "#dbe5ee", rough: 0.035, seed: 3,
  });
  ridge(ctx, {
    x0: 0, x1: w, base: top + 2, height: amp * 0.66,
    shape: (u) => bump(u, -0.01, 0.15) * 0.95 + bump(u, 0.15, 0.08) * 0.4 + bump(u, 0.27, 0.07) * 0.16 - 0.015,
    top: night ? "#232246" : "#7f9cc6", bottom: night ? "#392c4d" : "#c4d6e4", rough: 0.035, seed: 19,
  });
  streak(ctx, w * 0.2, top - 3, w * 0.3, 14, night ? "#8c5a80" : "#fdf8ee", 0.6);

  // A little dusk behind the social icons, so they stay legible against the afterglow.
  if (night) streak(ctx, w * 0.5, top - (small ? 2 : 18), 190, 46, "#171430", 0.75);

  sea(ctx, {
    w, top, h: h - top, sunX: w * (small ? 0.8 : 0.82), seed: 29, glint: night ? "#ffd0c0" : "#ffffff",
    stops: night
      ? [[0, "#59395a"], [0.12, "#2d2748"], [0.45, "#14162c"], [1, "#080808"]]
      : [[0, "#bcd7e6"], [0.12, "#93bfda"], [0.5, "#b4d5e2"], [1, "#eef1ec"]],
  });
  // The clouds and sky lying on the water.
  const rand = seeded(63);
  for (let i = 0; i < 90; i++) {
    const depth = rand();
    const side = rand() < 0.6 ? rand() * 0.28 : 0.64 + rand() * 0.36;
    streak(ctx, w * side, top + 4 + depth * (h - top) * 0.75, 14 + rand() * 70 * (0.4 + depth), 1.2 + depth * 2.6, night ? "#6c639c" : rand() > 0.35 ? "#ffffff" : "#6f9fc9", night ? 0.35 : 0.6);
  }
  streak(ctx, w * 0.5, top, w * 0.5, 5, night ? "#f0a090" : "#ffffff", night ? 0.6 : 0.9);

  // A lone white sail, far out.
  if (!small) {
    const x = w * 0.27;
    const y = top + h * 0.028;
    ctx.fillStyle = night ? "#8d86ac" : "#ffffff";
    ctx.beginPath();
    ctx.moveTo(x, y - 17);
    ctx.quadraticCurveTo(x + 8, y - 7, x + 9, y - 2);
    ctx.lineTo(x, y - 2);
    ctx.fill();
    ctx.fillStyle = night ? "#12121f" : "#5d7896";
    ctx.fillRect(x - 6, y - 1, 16, 2);
    streak(ctx, x + 2, y + 6, 12, 2, night ? "#8d86ac" : "#ffffff", 0.7);
  }
}

function paintNose(ctx: Ctx, frame: Frame) {
  const { w, h, night, small } = frame;
  const water = horizonOf(frame) + h * 0.045;
  const x0 = w * (small ? 0.7 : 0.69);
  const x1 = w + 4;
  const height = h * (small ? 0.085 : 0.15);
  // The blunt nose rising from the water, a saddle, then the hill climbing out of frame.
  const shape = (u: number) => smooth(0, 0.14, u) * 0.4 + bump(u, 0.27, 0.15) * 0.2 + smooth(0.42, 1, u) * 0.6;
  const crest = (u: number) => water - shape(u) * height;

  const paintHill = () => {
    ridge(ctx, {
      x0, x1, base: water, height, shape,
      top: night ? "#161a30" : "#46757f", bottom: night ? "#1d1c33" : "#5f8d99", rough: 0.025, seed: 8,
    });
  };
  paintHill();

  // Dabs of forest, kept inside the hill.
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  const rand = seeded(91);
  for (let i = 0; i < 60; i++) {
    const u = rand();
    const y = crest(u) + rand() ** 1.3 * (water - crest(u));
    foliage(ctx, {
      x: x0 + u * (x1 - x0), y, rx: 10 + rand() * 24, ry: 5 + rand() * 9, size: 2.4, count: 34, seed: 200 + i,
      colours: night ? ["#10142455", "#1a1f3666", "#2c335266"] : ["#2f5f6a66", "#54898366", "#9dc09a80"],
    });
  }
  wash(ctx, x0, water - height * 0.3, x1 - x0, height * 0.3, night ? [[0, "#4a355800"], [1, "#4a3558aa"]] : [[0, "#d5e8ee00"], [1, "#d5e8ee80"]]);
  ctx.restore();

  // Tree crowns breaking the skyline.
  for (let i = 0; i < 46; i++) {
    const u = 0.06 + rand() * 0.94;
    if (Math.abs(u - 0.25) < 0.07) continue;
    foliage(ctx, {
      x: x0 + u * (x1 - x0), y: crest(u) + 2, rx: 6 + rand() * 9, ry: 3 + rand() * 4, size: 2, count: 26, seed: 400 + i,
      colours: night ? ["#141a2e", "#1c2239", "#2d3454"] : ["#4a7880", "#5f9088", "#94b99a"],
    });
  }

  // The lighthouse on the nose.
  const lx = x0 + 0.25 * (x1 - x0);
  const foot = crest(0.25) + 3;
  const t = small ? 28 : 52;
  if (night) {
    const beam = ctx.createLinearGradient(lx, 0, lx - w * 0.2, 0);
    beam.addColorStop(0, "#ffe7b066");
    beam.addColorStop(1, "#ffe7b000");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, foot - t);
    ctx.lineTo(lx - w * 0.2, foot - t - 26);
    ctx.lineTo(lx - w * 0.2, foot - t + 8);
    ctx.fill();
  }
  const tower = ctx.createLinearGradient(lx - t * 0.11, 0, lx + t * 0.11, 0);
  tower.addColorStop(0, night ? "#6c6888" : "#c9d3e6");
  tower.addColorStop(0.7, night ? "#b9b0c4" : "#ffffff");
  ctx.fillStyle = tower;
  ctx.beginPath();
  ctx.moveTo(lx - t * 0.12, foot);
  ctx.lineTo(lx - t * 0.075, foot - t * 0.86);
  ctx.lineTo(lx + t * 0.075, foot - t * 0.86);
  ctx.lineTo(lx + t * 0.12, foot);
  ctx.fill();
  ctx.fillStyle = night ? "#ffe6ac" : "#3f5f78";
  ctx.fillRect(lx - t * 0.06, foot - t * 1.04, t * 0.12, t * 0.16);
  ctx.fillStyle = night ? "#7a3f55" : "#d9705f";
  ctx.fillRect(lx - t * 0.1, foot - t * 0.9, t * 0.2, t * 0.06);
  ctx.beginPath();
  ctx.moveTo(lx - t * 0.09, foot - t * 1.03);
  ctx.lineTo(lx, foot - t * 1.18);
  ctx.lineTo(lx + t * 0.09, foot - t * 1.03);
  ctx.fill();
  if (night) glow(ctx, lx, foot - t * 0.96, t * 0.9, "#ffd98a", 0.85);

  // Surf at the foot, and the hill's shade on the water.
  for (let i = 0; i < 26; i++) {
    streak(ctx, x0 + rand() ** 1.4 * (x1 - x0) * 0.8, water + 1 + rand() * 2, 6 + rand() * 18, 1.4, night ? "#b9a6c8" : "#ffffff", night ? 0.4 : 0.85);
  }
  for (let i = 0; i < 40; i++) {
    const u = 0.1 + rand() * 0.9;
    streak(ctx, x0 + u * (x1 - x0), water + 5 + rand() ** 1.5 * height * 0.45, 12 + rand() * 40, 2.2, night ? "#0b0d1c" : "#5f93a4", 0.4);
  }
  if (night) streak(ctx, lx, water + height * 0.2, 4 + t * 0.1, height * 0.2, "#ffd98a", 0.4);
}

export const heroLayers: Layer[] = [
  { paint: paintSky, y: 0.35, x: 3 },
  { paint: paintClouds, y: 0.28, x: 7, drift: true },
  { paint: paintBay, y: 0.18, x: 10 },
  { paint: paintNose, y: 0.1, x: 15 },
];
