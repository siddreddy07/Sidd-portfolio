import type { Project } from "../../../types";
import { posterFor } from "../../../lib/media";

// Tall captures of each live site (720px wide, top 1800px), so a frame has something to scroll through.
import shipshot from "./shots/shipshot.webp";
import bolbhai from "./shots/bolbhai.webp";
import formly from "./shots/formly.webp";
import bsdk from "./shots/bsdk.webp";

const SHOTS: Record<string, string> = { shipshot, bolbhai, formly, bsdk };

export const shotFor = (p: Project): string | null => SHOTS[p.slug] ?? posterFor(p) ?? null;

interface CardCopy {
  /** The mat behind the screenshot, taken from each site's own colour so the four read apart at a glance. */
  tone: string;
  /** One line under the name (two on a phone). */
  line: string;
  /** The few tools that say most about the build (a subset of the project's tags). */
  stack: string[];
}

const COPY: Record<string, CardCopy> = {
  shipshot: {
    tone: "#6f95c2",
    line: "Your coding agent writes the post for you.",
    stack: ["TypeScript", "MCP SDK", "Playwright"],
  },
  bolbhai: {
    tone: "#2f8f9d",
    line: "Voice-first billing and khata for shops.",
    stack: ["Next.js", "LangGraph", "Groq"],
  },
  formly: {
    tone: "#d98a2b",
    line: "Drag-and-drop forms with drop-off analytics.",
    stack: ["Next.js", "Express.js", "Neon"],
  },
  bsdk: {
    tone: "#7fa650",
    line: "A chat widget SDK for AI-native websites.",
    stack: ["Vercel AI SDK", "Pinecone", "Gemini"],
  },
};

export const copyFor = (p: Project): CardCopy =>
  COPY[p.slug] ?? { tone: "var(--text-2)", line: p.descriptor || p.desc, stack: p.tags.slice(0, 3) };
