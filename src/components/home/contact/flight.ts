// The round trip, worked out once at launch and handed to the Web Animations API, so it runs on the compositor and
// stays smooth while the main thread is busy.

const DEG = 180 / Math.PI;
const PITCH = -30; // how far we look down on the plane
const YAW = 18; // turned a little away from us at rest
const TILT = -14; // nose up at rest

const noseAt = (yaw: number) => Math.atan(Math.sin(PITCH / DEG) * Math.tan(yaw / DEG)) * DEG;
/** The screen angle of the resting nose: the flight leaves and arrives on this line. */
const HEADING = TILT + noseAt(YAW);

/** The transform of the plane's body: its angle on screen, how far it is still turned away, and its bank. */
const pose = (heading: number, yaw: number, roll: number) =>
  `rotateZ(${(heading - noseAt(yaw)).toFixed(2)}deg) rotateX(${PITCH}deg) rotateY(${yaw.toFixed(2)}deg) rotateX(${roll.toFixed(2)}deg)`;

export const REST = pose(HEADING, YAW, 0);

const OFF = 110; // far enough past an edge for the plane to be gone
const FRAMES = 160;
const SIZE = 0.42; // how small it gets out in the open
const DASHES = 24;

type P = [number, number];
type Sample = { x: number; y: number; angle: number; time: number };

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (v: number) => {
  const k = clamp(v);
  return k * k * (3 - 2 * k);
};

function curve(segments: [P, P, P, P][]) {
  const points: P[] = [segments[0][0]];
  for (const [a, b, c, d] of segments) {
    for (let i = 1; i <= 80; i++) {
      const t = i / 80;
      const u = 1 - t;
      const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
      points.push([at(0), at(1)]);
    }
  }
  return points;
}

/**
 * Thrown up to the right, it slows over a crest, gathers speed in the dip and climbs out of sight; then it comes back
 * in from the left, sinks below home and flares up into it. Speed follows height, as it does for any glider.
 */
function route(x: number, y: number) {
  const vw = window.innerWidth;
  const rise = clamp(y - 90, 60, window.innerHeight * 0.24);
  const ux = Math.cos(HEADING / DEG);
  const uy = Math.sin(HEADING / DEG);
  const reach = Math.min(vw * 0.14, 180);
  const top = y - rise;
  const crest: P = [x + vw * 0.22, top];
  const lean = vw * 0.11;
  const out = curve([
    [[x, y], [x + ux * reach, y + uy * reach], [crest[0] - lean, top], crest],
    [crest, [crest[0] + lean, top], [vw * 0.9, top + rise], [vw + OFF, top - rise * 0.3]],
  ]);
  const glide = clamp(x * 0.55, 90, 260);
  const back = curve([[[-OFF, top], [x * 0.25 - 60, top + rise * 0.3], [x - ux * glide, y - uy * glide + 24], [x, y]]]);

  const path: Sample[] = [];
  let length = 0;
  const all = out.concat(back);
  for (let i = 1; i < all.length; i++) if (i !== out.length) length += Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]);
  let s = 0;
  let time = 0;
  let angle = HEADING;
  all.forEach(([px, py], i) => {
    const jump = i === out.length;
    const a = all[i === 0 || jump ? i : i - 1];
    const b = all[i === 0 || jump ? i + 1 : i];
    const next = Math.atan2(b[1] - a[1], b[0] - a[0]) * DEG;
    angle = i === 0 || i === all.length - 1 ? HEADING : jump ? next : angle + ((((next - angle) % 360) + 540) % 360) - 180;
    if (i && !jump) {
      const step = Math.hypot(b[0] - a[0], b[1] - a[1]);
      s += step;
      let speed = Math.sqrt(0.3 + clamp((py - top) / (rise * 1.3)));
      speed *= 1 + 0.9 * Math.exp(-s / 200); // the throw
      speed *= clamp(0.3 + s / 70); // leaving the hand
      speed *= clamp(Math.sqrt((length - s) / 280), 0.12); // the flare
      time += step / speed;
    }
    path.push({ x: px, y: py, angle, time });
  });
  for (const point of path) point.time /= time;
  return { path, join: out.length, duration: clamp(vw * 3, 3600, 4400) };
}

/** Flies the plane from (x, y) and back. `dashes` is the trail it lays behind it. */
export function fly(plane: HTMLElement, body: HTMLElement, trail: HTMLElement[], x: number, y: number) {
  const { path, join, duration } = route(x, y);
  const places: Keyframe[] = [];
  const poses: Keyframe[] = [];
  let bank = 0;
  let last = HEADING;

  const frame = (at: Sample, offset: number) => {
    // 0 at both ends (exactly the resting pose), 1 while it is properly in the air.
    const air = smooth(Math.min(offset / 0.12, (1 - offset) / 0.18));
    const far = smooth(Math.min(offset / 0.24, (1 - offset) / 0.26));
    const turn = clamp((at.angle - last) * 7, -32, 32);
    last = at.angle;
    bank += (turn - bank) * 0.12;
    places.push({ offset, transform: `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0) scale(${(1 - (1 - SIZE) * far).toFixed(3)})` });
    poses.push({ offset, transform: pose(at.angle, YAW * (1 - air), bank * air) });
  };
  const lerp = (a: Sample, b: Sample, t: number): Sample => {
    const f = clamp((t - a.time) / (b.time - a.time || 1));
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, angle: a.angle + (b.angle - a.angle) * f, time: t };
  };

  // Evenly spaced in time, plus the two ends of the hop from the right edge to the left one at the same instant.
  const gap = path[join].time;
  let i = 1;
  let hopped = false;
  for (let n = 0; n <= FRAMES; n++) {
    const t = n / FRAMES;
    if (!hopped && t >= gap) {
      hopped = true;
      frame(path[join - 1], gap);
      last = path[join].angle;
      bank = 0;
      frame(path[join], gap);
      i = join + 1;
    }
    while (i < path.length - 1 && path[i].time < t) i++;
    frame(lerp(path[i - 1], path[i], t), t);
  }

  const timing = { duration, fill: "both" as const };
  const animations = [plane.animate(places, timing), body.animate(poses, timing)];

  // Each dash sits where the plane has just been and fades out after it.
  let j = 1;
  trail.forEach((dash, n) => {
    const t = 0.04 + (n / trail.length) * 0.84;
    while (j < path.length - 1 && path[j].time < t) j++;
    const at = lerp(path[j - 1], path[j], t);
    const shown = Math.min(1, t + 0.03);
    animations.push(
      dash.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 0, offset: shown },
          { opacity: 0.45, offset: shown },
          { opacity: 0, offset: Math.min(1, shown + 0.14) },
          { opacity: 0, offset: 1 },
        ],
        timing,
      ),
    );
    dash.style.transform = `translate(${at.x}px, ${at.y}px) rotate(${at.angle}deg)`;
  });

  return { animations, done: animations[0].finished };
}

export const TRAIL = DASHES;
