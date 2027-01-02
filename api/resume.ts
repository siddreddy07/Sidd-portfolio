// Vercel function: reads the resume PDF from Drive and hands the /resume page its sections. The CDN keeps the answer for a
// day, so Drive is read about once a day and a replaced file shows up by the next. From the PDF's header only the name
// and headline are returned, never the contact line with the phone number.
import { extractText, getDocumentProxy } from "unpdf";

// The same file as SITE.resume.
const FILE = "https://drive.google.com/uc?export=download&id=1qlA6tiqI_o7G3VxqU3KrgzLLmO4n5sFQ";

const HEADINGS = { summary: /^summary$/i, work: /^(work history|experience|work experience)$/i, projects: /^projects$/i, skills: /^skills$/i, education: /^education$/i };
type Section = keyof typeof HEADINGS;

const MONTH = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.? \\d{4}";
const DATES = new RegExp(`^(.*?)\\s+(${MONTH}\\s*[-–]\\s*(?:${MONTH}|Present))$`);
const LINK_WORDS = /\s+((Live|GitHub|npm)(\s*\|\s*(Live|GitHub|npm))*)$/;

// A line broken inside a word: "Lang-" + "Graph" is one word, "speech-" + "to-text" keeps its hyphen.
const join = (a: string, b: string) => (/[a-z]-$/.test(a) ? (/^[A-Z]/.test(b) ? a.slice(0, -1) + b : a + b) : `${a} ${b}`);

interface Block {
  head: string;
  sub: string;
  points: string[];
}

// Title lines open a block, "•" lines are its points, anything else carries on the line before.
function blocks(lines: string[], isHead: (line: string) => boolean): Block[] {
  const out: Block[] = [];
  for (const line of lines) {
    const last = out[out.length - 1];
    if (isHead(line)) out.push({ head: line, sub: "", points: [] });
    else if (!last) continue;
    else if (line.startsWith("•")) last.points.push(line.slice(1).trim());
    else if (last.points.length) last.points[last.points.length - 1] = join(last.points[last.points.length - 1], line);
    else last.sub = last.sub ? join(last.sub, line) : line;
  }
  return out;
}

export function parse(text: string) {
  const found: Record<Section, string[]> = { summary: [], work: [], projects: [], skills: [], education: [] };
  let section: Section | null = null;
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  // Of the header only the name and the line under it are taken, and neither if it carries a number like a phone.
  const [name = "", headline = ""] = lines.slice(0, 2).map((l) => (/\d{5}/.test(l.replace(/[\s-]/g, "")) ? "" : l));
  for (const line of lines) {
    const heading = (Object.keys(HEADINGS) as Section[]).find((k) => HEADINGS[k].test(line));
    if (heading) section = heading;
    else if (section) found[section].push(line);
  }

  const dated = (b: Block) => {
    const [, name = b.head, when = ""] = b.head.match(DATES) ?? [];
    return { name: name.replace(/,\s*[^,]*$/, ""), when, role: b.sub, points: b.points };
  };

  const skills: { group: string; items: string[] }[] = [];
  let rest: string[] = [];
  for (const line of found.skills) {
    const m = line.match(/^([^:,]{2,40}):\s*(.*)$/);
    if (m) {
      skills.push({ group: m[1], items: [] });
      rest.push(m[2]);
    } else if (rest.length) rest[rest.length - 1] = join(rest[rest.length - 1], line);
  }
  skills.forEach((s, i) => (s.items = rest[i].split(",").map((x) => x.trim()).filter(Boolean)));

  return {
    name,
    headline,
    summary: found.summary.reduce(join, "").trim(),
    experience: blocks(found.work, (l) => DATES.test(l)).map(dated),
    projects: blocks(found.projects, (l) => !l.startsWith("•") && LINK_WORDS.test(l)).map((b) => {
      const [name, ...about] = b.head.replace(LINK_WORDS, "").split(/\s+[-–]\s+/);
      return { name, about: about.join(" - "), points: b.points };
    }),
    skills,
    education: blocks(found.education, (l) => DATES.test(l)).map(dated),
  };
}

export async function GET() {
  try {
    const res = await fetch(FILE, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`drive ${res.status}`);
    const pdf = await getDocumentProxy(new Uint8Array(await res.arrayBuffer()));
    const { text } = await extractText(pdf, { mergePages: false });
    // The owner asked for "ledger" wherever the PDF still says "khata".
    const data = parse(text.join("\n").replace(/khata/gi, "ledger"));
    // A layout the reader no longer understands must not blank the page; the site's own copy stays up instead.
    if (!data.experience.length || !data.projects.length || !data.skills.length) throw new Error("unreadable resume");
    return Response.json(data, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400" } });
  } catch (error) {
    console.error("resume", error);
    return Response.json({ error: "resume unavailable" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
