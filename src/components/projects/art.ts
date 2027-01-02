import type { Project } from "../../types";
import { posterFor } from "../../lib/media";
import { COPY, videoStill } from "../home/work/shots";

// One colour per project, picked by eye from its own screenshot or demo.
const ACCENT: Record<string, string> = {
  shipshot: "#8fb3d9",
  bolbhai: "#ee5a2a",
  formly: "#c8862a",
  bsdk: "#8a9a3c",
  "mew-claw": "#2f9fd8",
  "auto-browse": "#4f62ea",
  "shraddha-media": "#b0541c",
  "db-smash": "#5c7391",
  "hook-lens": "#10b981",
};

/** A project's colour, mixed into the page so both themes hold up. */
export const stageOf = (p: Project, amount = 30) => `color-mix(in srgb, ${ACCENT[p.slug] ?? "var(--text-2)"} ${amount}%, var(--surface))`;

/** The lightest picture there is: the small site capture, else a resized frame of the demo, else the screenshot file. */
export function stillOf(p: Project): string | null {
  return COPY[p.slug]?.shot ?? videoStill(p) ?? posterFor(p);
}
