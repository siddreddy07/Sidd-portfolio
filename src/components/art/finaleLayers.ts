// Dusk over the Vizag bay, behind Contact and the footer: ember sky, the Ghats, Dolphin's Nose with its
// lighthouse, a still sea and a low grassy shore.
import type { Frame, Layer } from "./Scenery";
import { bump, glow, ridge, sea, seeded, wash, type Ctx } from "./paint";

const TAU = Math.PI * 2;

/** Where the horizon and the sun sit at rest (page scrolled to the end). */
function place({ w, h, small }: Frame) {
  const horizon = h - (small ? 192 : 375);
  return { horizon, sunX: w * (small ? 0.7 : 0.69), sunY: horizon - (small ? 24 : 58), k: small ? 0.6 : 1 };
}

const alpha = (a: number) =>
  Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, "0");

function dot(ctx: Ctx, x: number, y: number, rx: number, ry: number, colour: string, turn = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
  ctx.fill();
}

/** A long soft-ended brush stroke, for high thin cloud and mist. */
function streak(ctx: Ctx, x: number, y: number, len: number, thick: number, colour: string, a: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(len / 2, thick / 2);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, colour + alpha(a));
  g.addColorStop(0.55, colour + alpha(a * 0.65));
  g.addColorStop(1, colour + "00");
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

/** A tall cumulus lit from underneath: cool crown, and a burning rim on every puff that faces the low sun. */
function thunderhead(
  ctx: Ctx,
  o: { x: number; base: number; width: number; height: number; crown: string; belly: string; rim: string; sunX: number; sunY: number; seed: number; alpha: number },
) {
  const rand = seeded(o.seed);
  const pad = o.width * 0.2;
  const w = Math.ceil(o.width + pad * 2);
  const h = Math.ceil(o.height + pad * 2);
  const scale = ctx.getTransform().a;
  const off = document.createElement("canvas");
  off.width = w * scale;
  off.height = h * scale;
  const c = off.getContext("2d")!;
  c.scale(scale, scale);
  const floor = h - pad;
  const left = o.x - w / 2;
  const top = o.base - floor;

  // Great columns filled solid from the base up, their heads crusted with smaller puffs.
  const puffs: { x: number; y: number; r: number }[] = [];
  const heads = 13;
  for (let i = 0; i < heads; i++) {
    const u = (i + 0.2 + rand() * 0.6) / heads;
    const dome = Math.sin(u * Math.PI) ** 1.1 * (0.6 + 0.4 * rand());
    const r = o.width * (0.075 + rand() * 0.035);
    const x = pad + u * o.width;
    const summit = floor - Math.max(r, dome * (o.height - r));
    for (let y = floor - r * 0.4; ; y -= r * 0.55) {
      const cy = Math.max(summit, y);
      puffs.push({ x: x + (rand() - 0.5) * r * 0.6, y: cy, r: r * (0.85 + rand() * 0.3) });
      for (let j = 0; j < 4; j++) {
        const a = -Math.PI * rand();
        puffs.push({ x: x + Math.cos(a) * r * 0.9, y: cy + Math.sin(a) * r * 0.75, r: r * (0.18 + rand() * 0.26) });
      }
      if (cy === summit) break;
    }
  }
  puffs.sort((a, b) => a.y - b.y);

  for (const p of puffs) dot(c, p.x, p.y, p.r, p.r, o.crown);
  c.globalCompositeOperation = "source-atop";
  wash(c, 0, floor - o.height, w, o.height + pad, [[0, o.belly + "00"], [0.45, o.belly + "55"], [1, o.belly + "ee"]]);
  // Each puff: a shadowed top, then light caught along the side facing the sun.
  for (const p of puffs) {
    const dx = o.sunX - (left + p.x);
    const dy = o.sunY - (top + p.y);
    const d = Math.hypot(dx, dy) || 1;
    const nx = dx / d;
    const ny = Math.max(0.35, dy / d);
    const near = Math.max(0.25, 1 - d / (o.width * 3.2));
    const cx = p.x - nx * p.r * 0.35;
    const cy = p.y - ny * p.r * 0.35;
    const g = c.createRadialGradient(cx, cy, p.r * 0.55, cx, cy, p.r * 1.4);
    g.addColorStop(0, o.rim + "00");
    g.addColorStop(0.55, o.rim + alpha(near * 0.2));
    g.addColorStop(0.85, o.rim + alpha(near * 0.7));
    g.addColorStop(1, o.rim + alpha(near * 0.35));
    c.fillStyle = g;
    c.beginPath();
    c.arc(p.x, p.y, p.r, 0, TAU);
    c.fill();
  }
  c.globalCompositeOperation = "destination-out";
  wash(c, 0, floor - o.height * 0.22, w, o.height * 0.22 + pad, [[0, "#00000000"], [0.7, "#000000ff"], [1, "#000000ff"]]);

  ctx.save();
  ctx.globalAlpha = o.alpha;
  ctx.filter = `blur(${2.2 * scale}px)`;
  ctx.drawImage(off, left, top, w, h);
  ctx.restore();
}

function paintSky(ctx: Ctx, frame: Frame) {
  const { w, h, night } = frame;
  const { horizon, sunX, k } = place(frame);
  const stops: [number, string][] = night
    ? [[0, "#08080800"], [0.16, "#0b0a1aaa"], [0.32, "#121236"], [0.52, "#27205a"], [0.68, "#4a275f"], [0.8, "#823052"], [0.9, "#c4472f"], [0.97, "#f07a2c"], [1, "#ffac48"]]
    : [[0, "#f6f5f000"], [0.14, "#dfe8eaaa"], [0.34, "#b4cfe2"], [0.56, "#c9d8d8"], [0.72, "#f0dcb2"], [0.85, "#ffc57a"], [0.95, "#ff9c4a"], [1, "#ffb65c"]];
  wash(ctx, 0, 0, w, horizon, stops);
  wash(ctx, 0, horizon - 1, w, h - horizon + 1, [[0, night ? "#ffac48" : "#ffb65c"], [0.3, night ? "#1b1230" : "#e8b98a"], [1, night ? "#08080c" : "#d9a878"]]);

  // Heat of the sunset spreading along the horizon.
  ctx.save();
  ctx.translate(sunX, horizon);
  ctx.scale(2.6, 1);
  glow(ctx, 0, 0, 260 * k, night ? "#ff7a22" : "#ffd27a", night ? 0.6 : 0.85);
  ctx.restore();

  const rand = seeded(11);
  if (night) {
    for (let i = 0; i < 170; i++) {
      const y = horizon * (0.1 + rand() ** 1.5 * 0.5);
      ctx.globalAlpha = (0.2 + rand() * 0.6) * (1 - y / (horizon * 0.65)) * Math.min(1, y / (horizon * 0.25));
      const r = 0.4 + rand() ** 4 * 1.3;
      dot(ctx, rand() * w, y, r, r, "#f4efe2");
    }
    ctx.globalAlpha = 1;
  }

  // High brush-strokes of cloud, their undersides catching fire towards the horizon.
  for (let i = 0; i < 46; i++) {
    const t = rand();
    const y = horizon * (0.34 + t * 0.6);
    const x = rand() * w;
    const len = (90 + rand() * 340) * (0.6 + k * 0.4);
    const side = Math.min(1, Math.abs(x - w / 2) / (w * 0.42)); // calmer behind the words
    const a = (0.16 + rand() * 0.34) * (0.45 + side * 0.55);
    const thick = 4 + rand() * 12;
    streak(ctx, x, y, len, thick, night ? "#1c1440" : "#9fb4cc", a);
    streak(ctx, x + 6, y + thick * 0.32, len * 0.85, thick * 0.4, night ? (t > 0.55 ? "#ff8a3c" : "#a8508a") : t > 0.5 ? "#ffe0a0" : "#fff6e4", a * 1.5);
  }
}

function paintSunAndClouds(ctx: Ctx, frame: Frame) {
  const { w, night, small } = frame;
  const { horizon, sunX, sunY, k } = place(frame);

  // God rays fanning up out of the sun.
  const rand = seeded(5);
  ctx.save();
  ctx.globalCompositeOperation = night ? "screen" : "soft-light";
  ctx.filter = "blur(6px)";
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI * (0.04 + (i / 13) * 0.92 + rand() * 0.04);
    const spread = 0.012 + rand() * 0.035;
    const reach = (300 + rand() * 420) * (0.5 + k * 0.5);
    const g = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, reach);
    g.addColorStop(0, night ? "#ffb35a66" : "#ffffffcc");
    g.addColorStop(1, night ? "#ffb35a00" : "#ffffff00");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.arc(sunX, sunY, reach, a - spread, a + spread);
    ctx.fill();
  }
  ctx.restore();

  glow(ctx, sunX, sunY, 250 * k, night ? "#ff8a2a" : "#ffcf6a", 0.85);
  glow(ctx, sunX, sunY, 90 * k, night ? "#ffd27a" : "#fff0b8", 1);
  dot(ctx, sunX, sunY, 30 * k, 30 * k, night ? "#fff0c4" : "#fffbe6");

  const tones = night ? { crown: "#241c4c", belly: "#7a2f4c", rim: "#ff9a42" } : { crown: "#a9a6bd", belly: "#f0a06a", rim: "#fff0bc" };
  const towers = small
    ? [
        { x: w * 0.1, width: 210, height: 190, lift: 28, seed: 21, a: 0.96 },
        { x: w * 0.97, width: 190, height: 150, lift: 40, seed: 34, a: 0.95 },
      ]
    : [
        { x: w * 0.09, width: w * 0.3, height: 430, lift: 42, seed: 21, a: 0.97 },
        { x: w * 0.94, width: w * 0.25, height: 340, lift: 50, seed: 34, a: 0.96 },
        { x: w * 0.36, width: w * 0.2, height: 100, lift: 22, seed: 8, a: 0.7 },
        { x: w * 0.8, width: w * 0.14, height: 110, lift: 16, seed: 55, a: 0.8 },
      ];
  for (const t of towers) {
    thunderhead(ctx, { ...tones, x: t.x, base: horizon - t.lift * k, width: t.width, height: t.height, sunX, sunY: sunY + 60, seed: t.seed, alpha: t.a });
  }

  // A quiet pool behind the links, so the words stay easy to read.
  ctx.save();
  ctx.translate(w / 2, horizon - 190 * k);
  ctx.scale(1.7, 1);
  glow(ctx, 0, 0, 230 * k, night ? "#140c2c" : "#fdf1d8", night ? 0.75 : 0.6);
  ctx.restore();

  // Thin bars of cloud crossing in front of the sun.
  streak(ctx, sunX - 40 * k, sunY + 8, 330 * k, 9 * k, night ? "#8a2f48" : "#e8865a", 0.85);
  streak(ctx, sunX + 70 * k, sunY - 16 * k, 220 * k, 6 * k, night ? "#5a2858" : "#d9909a", 0.7);
}

function lighthouse(ctx: Ctx, x: number, ground: number, k: number, night: boolean) {
  const tall = 40 * k;
  ctx.fillStyle = night ? "#cdbfb4" : "#fdf3e2";
  ctx.beginPath();
  ctx.moveTo(x - 5 * k, ground);
  ctx.lineTo(x - 3 * k, ground - tall);
  ctx.lineTo(x + 3 * k, ground - tall);
  ctx.lineTo(x + 5 * k, ground);
  ctx.fill();
  ctx.fillStyle = night ? "#7c2a22" : "#b8442e";
  ctx.fillRect(x - 4 * k, ground - tall * 0.62, 8 * k, tall * 0.18);
  ctx.fillRect(x - 4.5 * k, ground - tall - 2 * k, 9 * k, 2.5 * k);
  ctx.fillRect(x - 2.5 * k, ground - tall - 9 * k, 5 * k, 3 * k);
  if (night) glow(ctx, x, ground - tall - 4 * k, 46 * k, "#ffdf9a", 0.9);
  dot(ctx, x, ground - tall - 4 * k, 2.4 * k, 2.8 * k, "#fff3c8");
}

function paintLandAndSea(ctx: Ctx, frame: Frame) {
  const { w, h, night } = frame;
  const { horizon, sunX, k } = place(frame);
  const base = horizon + 2;

  // The Eastern Ghats, each range nearer and darker than the one behind.
  ridge(ctx, {
    x0: 0, x1: w, base, height: 108 * k, seed: 3, rough: 0.035,
    top: night ? "#6a3a68" : "#b7a0b4", bottom: night ? "#c25a48" : "#f4bd8c",
    shape: (u) => 0.75 * bump(u, 0.16, 0.14) + 0.95 * bump(u, 0.37, 0.09) + 0.45 * bump(u, 0.52, 0.07) + 0.35 * bump(u, 0.98, 0.1),
  });
  streak(ctx, w * 0.3, horizon - 14 * k, w * 0.75, 40 * k, night ? "#ff8a50" : "#ffe4b4", 0.45);
  ridge(ctx, {
    x0: 0, x1: w * 0.52, base, height: 138 * k, seed: 9, rough: 0.045,
    top: night ? "#321f48" : "#7d6c8c", bottom: night ? "#6e3048" : "#cc9078",
    shape: (u) => (0.85 * bump(u, 0.1, 0.24) + 0.55 * bump(u, 0.46, 0.16) + 0.3 * bump(u, 0.7, 0.1)) * Math.min(1, (1 - u) * 3),
  });
  streak(ctx, w * 0.14, horizon - 8, w * 0.4, 30 * k, night ? "#c4584a" : "#ffd6a4", 0.5);

  // Dolphin's Nose: a long blunt headland running out into the bay.
  const nose = w * 0.73;
  const head = (u: number) => {
    const rise = Math.min(1, u / 0.3);
    return rise ** 0.55 * (0.66 + 0.14 * u + 0.2 * bump(u, 0.3, 0.1) + 0.12 * bump(u, 0.8, 0.2));
  };
  const headHeight = 112 * k;
  ridge(ctx, {
    x0: nose, x1: w, base: base + 3, height: headHeight, seed: 14, rough: 0.025,
    top: night ? "#160f28" : "#4e4660", bottom: night ? "#2c1730" : "#8a6258", shape: head,
  });
  const lx = nose + (w - nose) * 0.32;
  lighthouse(ctx, lx, base + 3 - head(0.32) * headHeight + 4, k, night);

  const depth = h - horizon;
  sea(ctx, {
    w, top: horizon, h: depth, sunX, seed: 17, glint: night ? "#ffb45e" : "#fff4cc",
    stops: night
      ? [[0, "#d8683a"], [0.06, "#86364e"], [0.22, "#33204a"], [0.5, "#14112a"], [1, "#07070d"]]
      : [[0, "#ffc47c"], [0.1, "#e7ad94"], [0.32, "#a7a9b8"], [0.65, "#8fa9b0"], [1, "#b9c2b4"]],
  });

  // Headland and hills mirrored faintly in the water.
  const rand = seeded(29);
  for (let i = 0; i < 70; i++) {
    const t = rand();
    const onNose = i % 2 === 0;
    const x = onNose ? nose + 20 + rand() * (w - nose) : rand() * w * 0.34;
    streak(ctx, x, horizon + 4 + t * 34 * k, 30 + rand() * 80, 3, night ? "#120c22" : "#6a5470", 0.6 * (1 - t));
  }

  // The sun's road across the bay.
  for (let i = 0; i < 260; i++) {
    const t = rand() ** 1.3;
    const y = horizon + 3 + t * depth * 0.72;
    const x = sunX + (rand() - 0.5) * (30 + t * 230) * k;
    const len = (8 + rand() * 34) * (0.45 + t) * k;
    ctx.globalAlpha = (1 - t * 0.75) * (0.35 + rand() * 0.65);
    dot(ctx, x, y, len / 2, 0.7 + t * 1.6, i % 4 === 0 ? "#fff0c0" : night ? "#ff9038" : "#fff8dc");
  }
  ctx.globalAlpha = 1;
  streak(ctx, w / 2, horizon + 1, w * 1.3, 7, night ? "#ffc478" : "#fff0cc", 0.8);

  // Two fishing boats heading home.
  for (const [u, down, s] of [[0.6, 30, 1], [0.27, 16, 0.65]] as const) {
    const x = w * u;
    const y = horizon + down * k;
    const z = s * k;
    ctx.fillStyle = night ? "#0d0818" : "#4a3848";
    ctx.beginPath();
    ctx.moveTo(x - 18 * z, y - 3 * z);
    ctx.quadraticCurveTo(x, y + 9 * z, x + 20 * z, y - 5 * z);
    ctx.quadraticCurveTo(x, y, x - 18 * z, y - 3 * z);
    ctx.fill();
    ctx.fillRect(x - 1, y - 22 * z, 1.6, 21 * z);
    ctx.beginPath();
    ctx.moveTo(x + 1, y - 22 * z);
    ctx.lineTo(x + 12 * z, y - 6 * z);
    ctx.lineTo(x + 1, y - 5 * z);
    ctx.fill();
    streak(ctx, x, y + 9 * z, 40 * z, 3, night ? "#0d0818" : "#4a3848", 0.55);
  }
}

// ---- the near shore ----

/** A low grassy shore: short natural blades, their tips catching the last light. */
function paintShore(ctx: Ctx, frame: Frame) {
  const { w, h, night, small } = frame;
  const { sunX, k } = place(frame);
  const blades = night ? ["#050a08", "#0a140f", "#122016", "#22301a"] : ["#3c4a22", "#55662a", "#76822e", "#a2983c"];
  const rim = night ? "#d8893a" : "#ffe08a";

  // Height of the ground above the bottom edge: a little higher at the sides, low behind the name.
  const bank = (u: number) =>
    (small ? 16 : 26) + (small ? 30 : 66) * Math.max(0, 1 - u / 0.34) ** 1.6 + (small ? 22 : 46) * Math.max(0, (u - 0.68) / 0.32) ** 1.6 + 5 * Math.sin(u * 15) * k;
  const ground = (x: number) => h - bank(x / w);

  const rand = seeded(71);
  const turf = (count: number, root: () => [number, number], tall: number) => {
    for (let i = 0; i < count; i++) {
      const [x, y] = root();
      const len = tall * (0.35 + rand() * 0.75);
      const bend = (rand() - 0.4) * len * 0.7;
      ctx.fillStyle = blades[Math.floor(rand() ** 1.5 * blades.length)];
      ctx.beginPath();
      ctx.moveTo(x - 1.4, y);
      ctx.quadraticCurveTo(x + bend * 0.2, y - len * 0.7, x + bend, y - len);
      ctx.quadraticCurveTo(x + bend * 0.35, y - len * 0.55, x + 1.4, y);
      ctx.fill();
      if (rand() > 0.95) {
        ctx.globalAlpha = Math.max(0.25, 1 - Math.abs(x - sunX) / (w * 0.6));
        dot(ctx, x + bend, y - len, 1, 1.4, rim);
        ctx.globalAlpha = 1;
      }
    }
  };
  const along = (deep: number) => (): [number, number] => {
    const x = rand() * w;
    return [x, ground(x) + 3 + rand() * deep];
  };

  turf(Math.round(w * 0.8), along(8), small ? 14 : 22);
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w + 12; x += 12) ctx.lineTo(x, ground(x) + 2);
  ctx.lineTo(w, h);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, h - (small ? 50 : 100), 0, h);
  g.addColorStop(0, blades[1]);
  g.addColorStop(1, blades[0]);
  ctx.fillStyle = g;
  ctx.fill();
  turf(Math.round(w * 1.1), () => {
    const x = rand() * w;
    return [x, ground(x) + 4 + rand() * (h - ground(x))];
  }, small ? 16 : 26);
}

export const finaleLayers: Layer[] = [
  { paint: paintSky, y: 0 },
  { paint: paintSunAndClouds, y: -0.1, x: 4, drift: true },
  { paint: paintLandAndSea, y: 0.07, x: 7 },
  { paint: paintShore, y: 0.12, x: 12 },
];
