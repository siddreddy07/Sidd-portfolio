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

export type Layout = { wide: boolean; width: number; height: number; stations: Point[]; d: string };

/** A leg between two stations: straight, a 45° jog with rounded corners, straight. */
function leg(a: Point, b: Point, wide: boolean) {
  // Work as if the line always runs along x, then swap back for the vertical map.
  const flip = (p: Point) => (wide ? p : { x: p.y, y: p.x });
  const from = flip(a);
  const to = flip(b);
  const rise = to.y - from.y;
  const side = Math.sign(rise);
  const start = (from.x + to.x - Math.abs(rise)) / 2;
  const end = start + Math.abs(rise);
  const r = 18;
  const k = r * Math.SQRT1_2;
  const at = (x: number, y: number) => {
    const p = flip({ x, y });
    return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  };
  return [
    `L ${at(start - r, from.y)}`,
    `Q ${at(start, from.y)} ${at(start + k, from.y + side * k)}`,
    `L ${at(end - k, to.y - side * k)}`,
    `Q ${at(end, to.y)} ${at(end + r, to.y)}`,
    `L ${at(to.x, to.y)}`,
  ].join(" ");
}

export function layout(width: number): Layout {
  const wide = width >= 640;
  const height = wide ? 296 : 348;
  const stations = wide
    ? [
        { x: width * 0.15, y: 168 },
        { x: width * 0.5, y: 104 },
        { x: width * 0.85, y: 40 },
      ]
    : [
        { x: 30, y: 40 },
        { x: 68, y: 170 },
        { x: 30, y: 300 },
      ];
  const [a, b, c] = stations;
  return { wide, width, height, stations, d: `M ${a.x} ${a.y} ${leg(a, b, wide)} ${leg(b, c, wide)}` };
}

/** The distance along the path at which it reaches a station. The path only ever advances along one axis. */
export function lengthAt(path: SVGPathElement, station: Point, wide: boolean) {
  const axis = wide ? "x" : "y";
  let low = 0;
  let high = path.getTotalLength();
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (path.getPointAtLength(mid)[axis] < station[axis]) low = mid;
    else high = mid;
  }
  return high;
}
