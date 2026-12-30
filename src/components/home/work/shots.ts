import type { Project } from "../../../types";
import { posterFor } from "../../../lib/media";

// Tall captures of each live site (720px wide, top 1800px), so a frame has something to scroll through.
import shipshot from "./shots/shipshot.webp";
import bolbhai from "./shots/bolbhai.webp";
import formly from "./shots/formly.webp";
import bsdk from "./shots/bsdk.webp";

const SHOTS: Record<string, string> = { shipshot, bolbhai, formly, bsdk };

export const shotFor = (p: Project): string | null => SHOTS[p.slug] ?? posterFor(p) ?? null;

/** One plain line under the name, taken from the project's own data. */
export function lineFor(p: Project): string {
  if (p.slug === "shipshot" || p.slug === "bolbhai") return p.descriptor ?? p.desc;
  return `${p.desc.split(". ")[0].replace(/\.$/, "")}.`;
}
