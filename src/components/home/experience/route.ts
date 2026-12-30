import { experience } from "../../../data";

export type Stop = { key: string; name: string; role: string; when: string; lines: string[] };

const entry = (company: string) => experience.find((e) => e.company.startsWith(company))!;

// Short lines, each a cut-down of the matching bullet in experience.json.
const school = entry("Andhra");
const reaidy = entry("reaidy.io");
const ten = entry("TEN");

/** In the order the line visits them. */
export const STOPS: Stop[] = [
  { key: "au", name: "Andhra University", role: "B.Tech, Computer Science", when: "Dec 2021 – Apr 2025", lines: ["College of Engineering", "Computer Science & Engineering", school.bullets[0]] },
  { key: "reaidy", name: reaidy.company, role: reaidy.role, when: reaidy.years, lines: ["Leaderboard ranked in MongoDB", "50% fewer scheduling DB trips", "Secure cookies, CSRF, rate limits"] },
  { key: "ten", name: ten.company, role: ten.role, when: ten.years, lines: ["HRMS APIs: onboarding, roles", "React cart, wishlist, filters", "Shared request validation"] },
];

export type Point = { x: number; y: number };

/** The route, sampled once per size so that a frame never has to measure anything. */
export type Route = {
  wide: boolean;
  width: number;
  height: number;
  stations: Point[];
  d: string;
  /** Points along the route with the distance flown and the (unwrapped) heading at each. */
  samples: { x: number; y: number; s: number; angle: number }[];
  length: number;
  /** Distance flown on arrival at each station. */
  marks: number[];
};

const STEPS = 90;

export function buildRoute(width: number, height: number): Route {
  const wide = width >= 640;
  const at = (x: number, y: number): Point => ({ x, y });
  const stations = wide
    ? [at(width * 0.21, height * 0.7), at(width * 0.5, height * 0.46), at(width * 0.81, height * 0.2)]
    : [at(30, height * 0.17), at(Math.min(84, width * 0.24), height * 0.5), at(30, height * 0.83)];
  const start = wide ? at(12, height * 0.94) : at(Math.min(96, width * 0.3), 30);
  const [a, b, c] = stations;

  // Each leg leaves and arrives level (upright on a phone), so the plane settles straight at every stop.
  const glide = (p: Point, q: Point): [Point, Point, Point, Point] =>
    wide
      ? [p, at(p.x + (q.x - p.x) * 0.55, p.y), at(q.x - (q.x - p.x) * 0.55, q.y), q]
      : [p, at(p.x, p.y + (q.y - p.y) * 0.55), at(q.x, q.y - (q.y - p.y) * 0.55), q];
  const launch: [Point, Point, Point, Point] = wide
    ? [start, at(start.x + 20, start.y - (start.y - a.y) * 0.8), at(a.x - (a.x - start.x) * 0.5, a.y), a]
    : [start, at(start.x - 20, start.y + 4), at(a.x, a.y - (a.y - start.y) * 0.7), a];
  const legs = [launch, glide(a, b), glide(b, c)];

  const samples: Route["samples"] = [];
  const marks: number[] = [];
  let s = 0;
  let angle = 0;
  let previous = start;
  legs.forEach(([p0, p1, p2, p3], leg) => {
    for (let i = leg ? 1 : 0; i <= STEPS; i++) {
      const t = i / STEPS;
      const u = 1 - t;
      const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
      const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
      const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
      const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
      const next = (Math.atan2(dy, dx) * 180) / Math.PI;
      angle = samples.length ? angle + ((((next - angle) % 360) + 540) % 360) - 180 : next;
      s += Math.hypot(x - previous.x, y - previous.y);
      previous = { x, y };
      samples.push({ x, y, s, angle });
    }
    marks.push(s);
  });

  const d = `M ${start.x} ${start.y} ` + legs.map(([, p, q, r]) => `C ${p.x} ${p.y} ${q.x} ${q.y} ${r.x} ${r.y}`).join(" ");
  return { wide, width, height, stations, d, samples, length: s, marks };
}

/** Where the route is after flying `s` pixels. */
export function pointAt({ samples }: Route, s: number) {
  let low = 0;
  let high = samples.length - 1;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (samples[mid].s < s) low = mid;
    else high = mid;
  }
  const a = samples[low];
  const b = samples[high];
  const f = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s || 1)));
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, angle: a.angle + (b.angle - a.angle) * f };
}

/** Scroll progress at which each flight starts and lands; between them the plane is parked. */
const FLIGHTS = [
  [0, 0.1],
  [0.24, 0.48],
  [0.62, 0.86],
];
/** The progress a stop is scrolled to when it is chosen: the middle of its rest. */
export const REST = [0.17, 0.55, 0.94];

export function flightAt({ marks }: Route, progress: number) {
  let s = 0;
  let active = 0;
  let parked = -1;
  let air = 0;
  for (let i = 0; i < FLIGHTS.length; i++) {
    const [from, to] = FLIGHTS[i];
    if (progress <= from) break;
    const t = Math.min(1, (progress - from) / (to - from));
    const eased = t * t * (3 - 2 * t);
    const origin = i ? marks[i - 1] : 0;
    s = origin + (marks[i] - origin) * eased;
    if (t > 0.6) active = i;
    parked = t === 1 ? i : -1;
    air = t === 1 ? 0 : Math.sin(Math.PI * eased);
  }
  return { s, active, parked, air };
}
