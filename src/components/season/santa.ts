// Santa for the theme switch. One outline, in curves around (0, 0) with y pointing down, is used twice: as the shape
// the new theme is revealed through, and as the body of the drawing laid over it.

const START = [-0.62, -0.42];
// [control x, y, end x, y]
const CURVES = [
  // up the hat and over to where its tail flops down on the right
  [-0.5, -1.0, 0.05, -1.08], [0.66, -1.14, 0.9, -0.64],
  // pom-pom
  [1.2, -0.66, 1.18, -0.4], [1.16, -0.16, 0.92, -0.2], [0.7, -0.24, 0.76, -0.48],
  // back under the tail, then the brim
  [0.68, -0.66, 0.54, -0.5], [0.82, -0.52, 0.82, -0.36], [0.84, -0.2, 0.64, -0.2],
  // face pinches in, beard swells out in rounded locks
  [0.44, -0.08, 0.5, 0.08], [0.96, 0.0, 0.76, 0.36], [0.96, 0.58, 0.54, 0.62], [0.6, 0.94, 0.24, 0.84],
  [0.14, 1.14, 0, 1.16], [-0.14, 1.14, -0.24, 0.84], [-0.6, 0.94, -0.54, 0.62], [-0.96, 0.58, -0.76, 0.36],
  [-0.96, 0.0, -0.5, 0.08], [-0.44, -0.08, -0.64, -0.2],
  // left end of the brim
  [-0.86, -0.2, -0.84, -0.32], [-0.84, -0.44, -0.62, -0.42],
];

/** The outline as points, for a clip-path polygon. */
export const SANTA: number[][] = CURVES.flatMap(([cx, cy, x, y], i) => {
  const [px, py] = i ? CURVES[i - 1].slice(2) : START;
  return [1, 2, 3, 4, 5, 6].map((step) => {
    const t = step / 6;
    const u = 1 - t;
    return [u * u * px + 2 * u * t * cx + t * t * x, u * u * py + 2 * u * t * cy + t * t * y];
  });
});
export const SANTA_INNER = 0.46; // closest the outline comes to its centre

const outline = `M${START} ${CURVES.map((c) => `Q${c}`).join(" ")}Z`;

// The drawing's box, in outline units.
export const SANTA_BOX = { left: -1.3, top: -1.2, width: 2.6, height: 2.5 };

export const SANTA_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SANTA_BOX.left} ${SANTA_BOX.top} ${SANTA_BOX.width} ${SANTA_BOX.height}" width="100%" height="100%">
  <path d="${outline}" fill="#fbf8f2"/>
  <!-- beard locks -->
  <g fill="none" stroke="#d3dbe8" stroke-width=".035" stroke-linecap="round">
    <path d="M-.66 .3q.1 .2 .28 .2M.66 .3q-.1 .2-.28 .2M-.44 .6q.08 .18 .24 .18M.44 .6q-.08 .18-.24 .18M-.14 .78q.14 .18 .28 0"/>
  </g>
  <!-- face -->
  <path d="M-.56-.3H.56Q.62 .26 0 .3Q-.62 .26-.56-.3Z" fill="#f4c7a1"/>
  <!-- hat, with a lighter fold -->
  <path d="M${START} Q-.5-1 .05-1.08 Q.66-1.14 .9-.64 L.78-.5 Q.68-.66 .54-.5 L.62-.42Z" fill="#d6322c"/>
  <path d="M.2-1.02Q.7-.98 .84-.6Q.62-.78 .42-.74Q.46-.9 .2-1.02Z" fill="#a9201c"/>
  <circle cx=".96" cy="-.43" r=".23" fill="#fbf8f2" stroke="#d3dbe8" stroke-width=".03"/>
  <rect x="-.82" y="-.5" width="1.62" height=".28" rx=".14" fill="#fff" stroke="#d3dbe8" stroke-width=".03"/>
  <!-- eyebrows and eyes; the right one winks -->
  <path d="M-.34-.14q.12-.09 .24-.02M.34-.14q-.12-.09-.24-.02" fill="none" stroke="#fff" stroke-width=".07" stroke-linecap="round"/>
  <circle cx="-.21" cy="-.04" r=".058" fill="#2a1a12"/>
  <circle cx="-.19" cy="-.06" r=".018" fill="#fff"/>
  <path d="M.13-.03q.08-.09 .17 0" fill="none" stroke="#2a1a12" stroke-width=".042" stroke-linecap="round"/>
  <!-- cheeks, moustache, mouth, nose -->
  <circle cx="-.36" cy=".09" r=".1" fill="#f08f86" opacity=".65"/>
  <circle cx=".36" cy=".09" r=".1" fill="#f08f86" opacity=".65"/>
  <path d="M-.13 .3Q0 .5 .13 .3Z" fill="#8c2f2a"/>
  <path d="M0 .16C-.14 .06-.32 .12-.36 .22C-.42 .36-.58 .34-.62 .24C-.62 .5-.28 .54 0 .3C.28 .54 .62 .5 .62 .24C.58 .34 .42 .36 .36 .22C.32 .12 .14 .06 0 .16Z" fill="#fff" stroke="#c9d3e3" stroke-width=".03" stroke-linejoin="round"/>
  <ellipse cx="0" cy=".11" rx=".12" ry=".1" fill="#ee9c86"/>
  <circle cx="-.035" cy=".08" r=".03" fill="#fff" opacity=".7"/>
</svg>`;
