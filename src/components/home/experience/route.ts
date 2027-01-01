import { experience } from "../../../data";
import { PROFILE } from "../../../data/profile";

export type Stop = {
  key: string;
  name: string;
  role: string;
  when: string;
  lines: string[];
  link?: { href: string; label: string };
};

const entry = (company: string) => experience.find((e) => e.company.startsWith(company))!;

const school = entry("Andhra");
const reaidy = entry("reaidy.io");
const ten = entry("TEN");

/** In the order the line visits them. */
export const STOPS: Stop[] = [
  {
    key: "au",
    name: "Andhra University",
    role: "B.Tech, Computer Science",
    when: "Dec 2021 – Apr 2025",
    lines: ["College of Engineering, Visakhapatnam", "Computer Science and Engineering", school.bullets[0]],
    link: { href: PROFILE.education.schoolUrl, label: "andhrauniversity.edu.in" },
  },
  { key: "reaidy", name: reaidy.company, role: reaidy.role, when: reaidy.years, lines: reaidy.bullets, link: { href: "https://reaidy.io", label: "reaidy.io" } },
  { key: "ten", name: ten.company, role: ten.role, when: ten.years, lines: ten.bullets },
];

export type Point = { x: number; y: number };

/** The route, sampled once per size so that a frame never has to measure anything. */
export type Route = {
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

/** Three stops climbing left to right, each in the middle of its third, with room for a name underneath. */
export function buildRoute(width: number, height: number): Route {
  const at = (x: number, y: number): Point => ({ x, y });
  const low = height - 72;
  const high = 46;
  const stations = [at(width / 6, low), at(width / 2, (low + high) / 2), at((width * 5) / 6, high)];

  const samples: Route["samples"] = [];
  const marks = [0];
  let d = `M ${stations[0].x} ${stations[0].y}`;
  let s = 0;
  let angle = 0;
  let previous = stations[0];
  for (let leg = 0; leg < stations.length - 1; leg++) {
    const p0 = stations[leg];
    const p3 = stations[leg + 1];
    // Each leg leaves and arrives level, so the plane settles straight at every stop.
    const reach = (p3.x - p0.x) * 0.55;
    const p1 = at(p0.x + reach, p0.y);
    const p2 = at(p3.x - reach, p3.y);
    d += ` C ${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`;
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
  }

  return { width, height, stations, d, samples, length: s, marks };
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

/** Scroll progress at which each flight starts and lands; outside them the plane is parked. */
const FLIGHTS = [
  [0.1, 0.42],
  [0.58, 0.9],
];
/** The progress a stop is scrolled to when it is chosen: the middle of its rest. */
export const REST = [0.03, 0.5, 0.97];

export function flightAt({ marks }: Route, progress: number) {
  let s = 0;
  let active = 0;
  let air = 0;
  for (let i = 0; i < FLIGHTS.length; i++) {
    const [from, to] = FLIGHTS[i];
    if (progress <= from) break;
    const t = Math.min(1, (progress - from) / (to - from));
    const eased = t * t * (3 - 2 * t);
    s = marks[i] + (marks[i + 1] - marks[i]) * eased;
    if (t > 0.5) active = i + 1;
    air = t === 1 ? 0 : Math.sin(Math.PI * eased);
  }
  return { s, active, air };
}
