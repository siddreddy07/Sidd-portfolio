import { SITE } from "../../../config/site";

// The headline and the three jobs it can be given. Each job is one of the real projects, and its result is
// written in the headline's own letters.
export type Scene = "rest" | "bill" | "docs" | "ask" | "yes" | "no";

export type Segment = string | { label: string; go: Scene; primary?: boolean } | { note: string };

// `icon` is the project's own site icon; a project without a site gets its initial.
type Project = { slug: string; name: string; icon?: string };

const bolbhai: Project = { slug: "bolbhai", name: "BolBhai", icon: "/project-icons/bolbhai.png" };
const bsdk: Project = { slug: "bsdk", name: "BotSDK", icon: "/project-icons/bsdk.png" };
const mewClaw: Project = { slug: "mew-claw", name: "Mew-Claw" };

export const SCENES: Record<Scene, { lines: Segment[][]; say: string; caption: string; project?: Project }> = {
  rest: {
    lines: [["I build AI that"], ["does the work."]],
    say: SITE.headline,
    caption: "",
  },
  bill: {
    lines: [["Rice × 2, oil × 1."], ["Bill made."]],
    say: "Rice times 2, oil times 1. Bill made.",
    caption: "BolBhai hears an order, matches it to stock and bills it.",
    project: bolbhai,
  },
  docs: {
    lines: [["Agents, doc chat"], ["and voice apps."]],
    say: "Agents, doc chat and voice apps.",
    caption: "BotSDK adds an AI chat to any site that answers from your own documents.",
    project: bsdk,
  },
  ask: {
    lines: [["Run rm ./logs?"], [{ label: "Yes, run it", go: "yes", primary: true }, { label: "No", go: "no" }]],
    say: "Run the command rm ./logs? Choose yes or no.",
    caption: "Mew-Claw waits for your yes before it runs a command.",
    project: mewClaw,
  },
  yes: {
    lines: [["You said yes."], ["Logs cleared."]],
    say: "You said yes. Logs cleared.",
    caption: "Only a demo: nothing on your device was touched.",
    project: mewClaw,
  },
  no: {
    lines: [["You said no."], ["Nothing ran."]],
    say: "You said no. Nothing ran.",
    caption: "That is the point of asking first.",
    project: mewClaw,
  },
};

export const JOBS: { scene: Scene; text: string; hint: string }[] = [
  { scene: "bill", text: "Two rice, one oil", hint: "Speak an order to BolBhai" },
  { scene: "docs", text: "What does he build?", hint: "Ask BotSDK a question" },
  { scene: "ask", text: "Delete the old logs", hint: "Tell Mew-Claw to act" },
];
