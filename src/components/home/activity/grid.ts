// The year as GitHub's week-by-day grid, on one canvas. Every square's place in the entrance is a pure function of a
// single number (`progress`), played forwards once.
import type { Day } from "../../../lib/github";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 4;
const backOut = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
/** Room around the grid for squares that are still flying in. */
export const BLEED = { x: 16, top: 84, bottom: 84 };
const LABEL = 18; // month names above each band
const GAP = 14; // between bands

interface Cell {
  i: number;
  col: number;
  row: number;
  x: number;
  y: number;
  level: number;
  count: number;
  band: number;
  /** When this square sets off, and where from. */
  delay: number;
  dx: number;
  dy: number;
  turn: number;
  best: boolean;
}

type Lch = [number, number, number];
const oklch = ([l, c, h]: Lch, a = 1) => `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h.toFixed(1)} / ${a})`;

/** Any CSS colour to OKLCH, by letting a canvas resolve it to sRGB first. */
function toLch(css: string): Lch {
  const probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  const g = probe.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#3fb950";
  g.fillStyle = css;
  g.fillRect(0, 0, 1, 1);
  const [r, gr, b] = Array.from(g.getImageData(0, 0, 1, 1).data).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * gr + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * gr + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * gr + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

/** Steady pseudo-random numbers, so a square always flies in from the same place. */
const noise = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export class Grid {
  private ctx: CanvasRenderingContext2D;
  private cells: Cell[] = [];
  private labels: { text: string; x: number; y: number; delay: number }[] = [];
  private tiles: HTMLCanvasElement[] = [];
  private back!: HTMLCanvasElement;
  private glow!: HTMLCanvasElement;
  /** The empty sockets, always there, so the grid is never blank while squares are away. */
  private bed = document.createElement("canvas");
  private bands: { top: number; left: number }[] = [];
  private dark = true;
  private ink = "";
  private quiet = "";
  private w = 0;
  private h = 0;
  private dpr = 1;
  private cols = 0;
  private pointer = { x: 0, y: 0, toX: 0, toY: 0, on: 0, here: false };
  private ripples: { x: number; y: number; age: number }[] = [];

  pitch = 0;
  size = 0;
  progress = 1;
  /** 1: squares come from (and leave) above; -1: below. */
  dir = 1;
  selected = -1;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
  }

  /** Lay the weeks out for this width and return the height the grid needs. */
  layout(days: Day[], width: number) {
    // The whole year in one row, as on GitHub. On phones the squares get small; the nearest one to a tap is picked.
    const bands: number = 1;
    const side = width >= 430 ? 28 : 0;
    const lead = new Date(days[0].date + "T00:00:00").getDay();
    const weeks = Math.ceil((days.length + lead) / 7);
    const perBand = Math.ceil(weeks / bands);
    // On short screens the height decides, so the whole year still fits in one view.
    const room = width >= 600 ? (window.innerHeight - 300) / (bands * 7 + 0.7) : Infinity;
    this.pitch = Math.min((width - side) / perBand, Math.max(16, room));
    this.size = this.pitch * 0.84;
    const inset = (width - side - perBand * this.pitch) / 2;
    const bandH = LABEL + this.pitch * 7;
    const height = Math.ceil(bands * bandH + (bands - 1) * GAP);
    this.bands = Array.from({ length: bands }, (_, k) => ({ top: k * (bandH + GAP) + LABEL, left: side + inset }));
    this.cols = perBand;

    const top = Math.max(...days.map((d) => d.count));
    const hot = new Set(
      days.map((d, i) => [d.count, i]).filter(([c]) => c > 0).sort((a, b) => b[0] - a[0]).slice(0, 5).map(([, i]) => i),
    );
    this.labels = [];
    let month = "";
    let lastLabel = { band: -1, col: -9 };
    this.cells = days.map((d, i) => {
      const week = Math.floor((i + lead) / 7);
      const band = Math.floor(week / perBand);
      const col = week - band * perBand;
      const row = (i + lead) % 7;
      const x = side + inset + col * this.pitch + this.pitch / 2;
      const y = band * (bandH + GAP) + LABEL + row * this.pitch + this.pitch / 2;
      // One slanted front crosses every half together, each lower half a beat behind.
      const delay = (col / perBand) * 0.46 + (row / 7) * 0.08 + (band / bands) * 0.13 + noise(i, 1) * 0.02;
      const key = d.date.slice(0, 7);
      if (key !== month && (row === 0 || i === 0)) {
        month = key;
        const text = new Date(d.date + "T00:00:00").toLocaleDateString("en-GB", { month: "short" });
        const label = { text, x: x - this.size / 2, y: band * (bandH + GAP) + 10, delay };
        // A month with only a sliver showing gives way to the next one.
        if (band === lastLabel.band && col - lastLabel.col < 3) this.labels.pop();
        // Where the columns are narrow, a month is left unnamed rather than printed over its neighbour.
        const crowded = band === lastLabel.band && col - lastLabel.col >= 3 && (col - lastLabel.col) * this.pitch < 28;
        if (!crowded) {
          if (label.x + 22 < width) this.labels.push(label);
          lastLabel = { band, col };
        }
      }
      return {
        i,
        col,
        row,
        x,
        y,
        level: d.count > 0 ? Math.max(1, d.level) : 0,
        count: d.count,
        band,
        delay,
        dx: (noise(i, 2) - 0.5) * 56,
        dy: -28 - noise(i, 3) * 48,
        turn: (noise(i, 4) - 0.5) * 2.6,
        best: hot.has(i) && top > 0,
      };
    });
    if (side) {
      for (let band = 0; band < bands; band++)
        ["Mon", "Wed", "Fri"].forEach((text, k) =>
          this.labels.push({ text, x: inset, y: band * (bandH + GAP) + LABEL + (k * 2 + 1.5) * this.pitch, delay: 0 }),
        );
    }

    this.w = width;
    this.h = height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round((width + BLEED.x * 2) * this.dpr);
    this.canvas.height = Math.round((height + BLEED.top + BLEED.bottom) * this.dpr);
    this.canvas.style.width = `${width + BLEED.x * 2}px`;
    this.canvas.style.height = `${height + BLEED.top + BLEED.bottom}px`;
    return height;
  }

  /** Squares are painted once per colour change; frames only place copies of them. */
  paint(accent: string, text: string, dark: boolean) {
    const [l, c, h] = toLch(accent);
    const chroma = c < 0.03 ? c : clamp(c, 0.09, 0.2);
    const ramp = dark ? [0.41, 0.55, 0.69, clamp(l + 0.12, 0.83, 0.9)] : [0.83, 0.72, 0.58, clamp(l - 0.14, 0.41, 0.48)];
    const s = Math.max(8, Math.ceil(this.size * this.dpr * 2));
    const tile = (top: string, bottom: string, rim: string, lip?: string) => {
      const c2 = document.createElement("canvas");
      c2.width = c2.height = s;
      const g = c2.getContext("2d")!;
      const fill = g.createLinearGradient(0, 0, 0, s);
      fill.addColorStop(0, top);
      fill.addColorStop(1, bottom);
      g.beginPath();
      g.roundRect(0, 0, s, s, s * 0.26);
      g.fillStyle = fill;
      g.fill();
      g.clip();
      // A lit edge above and a shaded lip below give each square some thickness.
      g.lineWidth = s * 0.1;
      g.strokeStyle = rim;
      g.beginPath();
      g.roundRect(0, 0, s, s * 1.1, s * 0.26);
      g.stroke();
      if (lip) {
        g.fillStyle = lip;
        g.fillRect(0, s * 0.9, s, s * 0.1);
      }
      return c2;
    };
    const socket = dark
      ? tile("rgb(255 255 255 / 0.05)", "rgb(255 255 255 / 0.095)", "rgb(0 0 0 / 0.35)")
      : tile("rgb(21 20 15 / 0.105)", "rgb(21 20 15 / 0.07)", "rgb(21 20 15 / 0.05)");
    this.tiles = [
      socket,
      ...ramp.map((L, k) => {
        const C = chroma * [0.6, 0.8, 0.95, 1][k];
        return tile(oklch([L + 0.045, C, h]), oklch([L - 0.025, C, h]), "rgb(255 255 255 / 0.22)", "rgb(0 0 0 / 0.2)");
      }),
    ];
    // The underside seen mid-flip.
    const under = oklch([dark ? 0.3 : 0.93, chroma * 0.3, h]);
    this.back = tile(under, under, oklch([dark ? 0.8 : 0.55, chroma, h]));
    this.glow = document.createElement("canvas");
    this.glow.width = this.glow.height = 96;
    const g = this.glow.getContext("2d")!;
    const fill = g.createRadialGradient(48, 48, 8, 48, 48, 48);
    const light: Lch = [dark ? 0.82 : 0.66, chroma, h];
    fill.addColorStop(0, oklch(light, dark ? 0.6 : 0.45));
    fill.addColorStop(1, oklch(light, 0));
    g.fillStyle = fill;
    g.fillRect(0, 0, 96, 96);
    this.ink = text;
    this.quiet = dark ? "#f0ece4" : "#15140f";
    this.dark = dark;

    this.bed.width = this.canvas.width;
    this.bed.height = this.canvas.height;
    const bed = this.bed.getContext("2d")!;
    bed.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    for (const c of this.cells) bed.drawImage(this.tiles[0], BLEED.x + c.x - this.size / 2, BLEED.top + c.y - this.size / 2, this.size, this.size);
  }

  point(x: number, y: number) {
    const p = this.pointer;
    if (p.on < 0.01) Object.assign(p, { x, y });
    Object.assign(p, { toX: x, toY: y, here: true });
  }

  leave() {
    this.pointer.here = false;
  }

  ripple(i: number) {
    const c = this.cells[i];
    if (c) this.ripples.push({ x: c.x, y: c.y, age: 0 });
  }

  centre(i: number) {
    return this.cells[i];
  }

  /** The square nearest the pointer, if the pointer is on the grid. */
  at(x: number, y: number) {
    let best = -1;
    let near = this.pitch * 1.1;
    for (const c of this.cells) {
      const d = Math.hypot(c.x - x, c.y - y);
      if (d < near) {
        near = d;
        best = c.i;
      }
    }
    return best;
  }

  /** Up/down moves a day, left/right a week, as on GitHub. */
  step(i: number, key: string) {
    const move: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7, Home: -this.cells.length, End: this.cells.length };
    return key in move ? clamp(i + move[key], 0, this.cells.length - 1) : -1;
  }

  /** Contributions on the squares that have turned face up, for the counter. */
  landed() {
    return this.cells.reduce((n, c) => (this.progress >= c.delay + 0.14 ? n + c.count : n), 0);
  }

  /** Draw one frame. Returns whether anything is still moving by itself. */
  render(dt: number) {
    const g = this.ctx;
    const d = this.dpr;
    const p = this.progress;
    const pointer = this.pointer;
    const ease = 1 - Math.exp(-dt * 16);
    pointer.x += (pointer.toX - pointer.x) * ease;
    pointer.y += (pointer.toY - pointer.y) * ease;
    pointer.on += ((pointer.here ? 1 : 0) - pointer.on) * (1 - Math.exp(-dt * 8));
    this.ripples.forEach((r) => (r.age += dt));
    this.ripples = this.ripples.filter((r) => r.age < 1.3);

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!this.tiles.length) return false;
    const ox = BLEED.x;
    const oy = BLEED.top;

    g.drawImage(this.bed, 0, 0);
    g.font = `${this.w < 430 ? 10 : 11}px Satoshi, system-ui, sans-serif`;
    g.textBaseline = "middle";
    g.fillStyle = this.ink;
    g.setTransform(d, 0, 0, d, 0, 0);
    for (const l of this.labels) {
      const t = smooth(clamp((p - l.delay) / 0.2));
      if (!t) continue;
      g.globalAlpha = t;
      g.fillText(l.text, ox + l.x, oy + l.y + (1 - t) * 6);
    }

    // A last ring runs back from today once everything has landed.
    const settle = clamp((p - 0.82) / 0.18);
    const today = this.cells[this.cells.length - 1];
    const reach = this.w * 1.15;

    // A soft bar of light rides the front of the wave across each half.
    if (p > 0 && p < 0.86) {
      this.bands.forEach((band, k) => {
        const at = (p - 0.07 - (k / this.bands.length) * 0.13) / 0.46;
        if (at <= 0 || at >= 1) return;
        g.globalAlpha = Math.sin(at * Math.PI) * (this.dark ? 0.75 : 0.5);
        g.drawImage(this.glow, ox + band.left + at * this.cols * this.pitch - this.pitch * 2, oy + band.top - this.pitch, this.pitch * 4, this.pitch * 9);
      });
    }

    // Two passes: squares at rest first, then anything lifted, so it sits on top.
    const lifted: (() => void)[] = [];
    for (const c of this.cells) {
      const t = clamp((p - c.delay) / 0.26);
      if (t <= 0) continue;
      const e = easeOut(t);
      let x = c.x + c.dx * (1 - e);
      let y = c.y + c.dy * this.dir * (1 - backOut(t));
      // Picked up large, set down into its socket.
      let scale = 1.75 - 0.75 * e;
      let flash = 0;

      if (settle > 0 && settle < 1) {
        const off = Math.abs(Math.hypot(c.x - today.x, c.y - today.y) - settle * reach);
        if (off < 46) scale += Math.sin((1 - off / 46) * (Math.PI / 2)) ** 2 * 0.28 * Math.sin(settle * Math.PI);
      }
      if (pointer.on > 0.01) {
        const dist = Math.hypot(c.x - pointer.x, c.y - pointer.y);
        const near = smooth(clamp(1 - dist / (this.pitch * 4.2))) * pointer.on;
        if (near) {
          scale += near * 0.42;
          x += ((c.x - pointer.x) / (dist || 1)) * near * this.pitch * 0.16;
          y += ((c.y - pointer.y) / (dist || 1)) * near * this.pitch * 0.16;
        }
      }
      for (const r of this.ripples) {
        const off = Math.abs(Math.hypot(c.x - r.x, c.y - r.y) - r.age * 420);
        if (off < 40) {
          const power = smooth(1 - off / 40) * (1 - r.age / 1.3);
          scale += power * 0.55;
          y -= power * this.pitch * 0.45;
          flash = Math.max(flash, power);
        }
      }
      // The five busiest days light up once at the end.
      const beat = c.best ? Math.sin(clamp((p - 0.84) / 0.16) * Math.PI) : 0;
      scale += beat * 0.35;
      const chosen = c.i === this.selected;
      if (chosen) scale = Math.max(scale, 1.4);

      // Squares turn over as they arrive: underside first, then the day's colour.
      const flip = Math.cos(smooth(clamp(t * 1.15)) * Math.PI);
      const img = flip > 0 && t < 1 ? this.back : this.tiles[c.level];
      const wide = t < 1 ? Math.max(0.08, Math.abs(flip)) : 1;
      const angle = c.turn * (1 - e) ** 1.5;
      const alpha = smooth(clamp(t * 2.4));

      const squash = t > 0.6 && t < 1 ? Math.sin(((t - 0.6) / 0.4) * Math.PI) * 0.14 : 0;
      // An empty day at rest is just its socket, already on the bed.
      if (!c.level && t >= 1 && !chosen && Math.abs(scale - 1) < 0.01 && Math.abs(y - c.y) < 0.3) continue;
      // The brighter days give off a little light where they sit.
      const halo = this.dark && c.level > 2 && t >= 1 ? (c.level - 2) * 0.13 : 0;

      const draw = () => {
        const size = this.size * scale;
        const glow = Math.max(beat, flash * 0.8, chosen ? 0.9 : 0);
        if (glow > 0.02 || halo || (t < 1 && c.level > 2)) {
          g.setTransform(d, 0, 0, d, (ox + x) * d, (oy + y) * d);
          g.globalAlpha = Math.max(glow, halo, t < 1 ? Math.sin(t * Math.PI) * 0.8 : 0);
          g.drawImage(this.glow, -size * 1.7, -size * 1.7, size * 3.4, size * 3.4);
        }
        const cos = Math.cos(angle) * d;
        const sin = Math.sin(angle) * d;
        g.setTransform(cos, sin, -sin, cos, (ox + x) * d, (oy + y) * d);
        g.globalAlpha = alpha;
        const w = size * wide * (1 + squash);
        const h = size * (1 - squash);
        g.drawImage(img, -w / 2, -h / 2, w, h);
        if (chosen) {
          g.globalAlpha = 1;
          g.strokeStyle = this.quiet;
          g.lineWidth = 1.5;
          g.beginPath();
          g.roundRect(-size / 2 - 1.5, -size / 2 - 1.5, size + 3, size + 3, size * 0.28);
          g.stroke();
        }
      };
      if (chosen || scale > 1.03 || (t < 1 && t > 0)) lifted.push(draw);
      else draw();
    }
    for (const draw of lifted) draw();
    g.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
    return this.ripples.length > 0 || Math.abs(pointer.on - (pointer.here ? 1 : 0)) > 0.005 || Math.hypot(pointer.toX - pointer.x, pointer.toY - pointer.y) > 0.3;
  }

  get height() {
    return this.h;
  }
}
