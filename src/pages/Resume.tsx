import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router";
import { FiArrowUpRight, FiDownload } from "react-icons/fi";
import { SITE } from "../config/site";
import { NPM_PACKAGE_COUNT } from "../config/site";
import { projects } from "../data";
import { getIcon } from "../data/iconMap";
import { toolIcons } from "../data/toolIcons";
import { actionLinks } from "../lib/projectLinks";
import { PROFILE } from "../data/profile";
import { useResume, type ResumeData } from "../lib/resume";
import { PROJECT_ICONS as ICONS } from "../lib/projectIcons";
import { resumeMeta } from "../lib/seo";
import { useSeo } from "../lib/useSeo";

const DOWNLOAD = SITE.resume.replace(/.*\/d\/([^/]+).*/, "https://drive.google.com/uc?export=download&id=$1");
const BUTTON = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium lg:min-h-11 lg:gap-2 lg:px-5 lg:text-sm transition-[scale,opacity] duration-150 ease-out hover:opacity-85 active:scale-[0.96]";

// "React.js" also finds "React", and a short name never matches inside a longer word.
const matcher = (skill: string) =>
  new RegExp(`(?<![A-Za-z])(${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace("\\.js", "(?:\\.js)?")})(?![A-Za-z])`, "gi");

/** The skills the work actually mentions, with how often. Only these can be highlighted. */
function used(data: ResumeData) {
  const text = [...data.experience, ...data.projects].flatMap((e) => e.points).join("\n");
  return data.skills
    .flatMap((s) => s.items)
    .map((name) => ({ name, count: text.match(matcher(name))?.length ?? 0 }))
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count);
}

// A marker stroke is drawn across each mention of the picked skill.
function Marked({ text, skill }: { text: string; skill: string | null }) {
  if (!skill) return <>{text}</>;
  return (
    <>
      {text.split(matcher(skill)).map((part, i) =>
        i % 2 ? (
          <motion.mark
            key={`${skill}-${i}`}
            className="rounded-[3px] bg-[linear-gradient(#fde047,#fde047)] bg-left bg-no-repeat px-0.5 text-black [box-decoration-break:clone]"
            style={{ backgroundColor: "transparent" }}
            initial={{ backgroundSize: "0% 100%" }}
            animate={{ backgroundSize: "100% 100%" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {part}
          </motion.mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

// The tool's own logo, where it has one.
function Logo({ name }: { name: string }) {
  const Icon = getIcon(toolIcons[name.replace(/^React\.js$/, "React")] ?? toolIcons[name] ?? "");
  return Icon ? <Icon size={13} aria-hidden className="mr-1.5 shrink-0" /> : null;
}

// On the sheet: the section's name in the margin, its content beside it.
function Part({ title, at, children }: { title: string; at: number; children: ReactNode }) {
  return (
    <section style={{ "--d": `${at}s` } as CSSProperties} className="cv-in cv-rule relative grid gap-1.5 py-2.5 sm:gap-4 sm:py-4 before:absolute before:inset-x-0 before:top-0 before:h-px before:origin-left before:bg-text-primary/10 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-text-primary sm:text-[17px] sm:font-medium sm:normal-case sm:tracking-[-0.01em]">{title}</h2>
      <div className="min-w-0 space-y-2 sm:space-y-3">{children}</div>
    </section>
  );
}

function Points({ items, skill, className = "" }: { items: string[]; skill: string | null; className?: string }) {
  return (
    <ul className={`${className} mt-1 list-disc space-y-0.5 pl-4 text-[12px] leading-snug sm:text-[13.5px] sm:leading-relaxed text-text-primary/75 marker:text-text-primary/30`}>
      {items.map((p) => (
        <li key={p}>
          <Marked text={p} skill={skill} />
        </li>
      ))}
    </ul>
  );
}

// The resume on a sheet of paper.
export default function Resume() {
  useSeo(resumeMeta());
  const data = useResume();
  const reduce = useReducedMotion();
  const [skill, setSkill] = useState<string | null>(null);
  // On a phone a project's points open on request, so the sheet stays short.
  const [opened, setOpened] = useState<string | null>(null);
  const skills = useMemo(() => used(data), [data]);

  const pick = (name: string) => {
    const next = name === skill ? null : name;
    setSkill(next);
    // Bring the first mention into view when none is on screen.
    if (next)
      window.setTimeout(() => {
        const marks = [...document.querySelectorAll("#sheet mark")];
        const seen = marks.some((m) => m.getBoundingClientRect().top > 90 && m.getBoundingClientRect().bottom < window.innerHeight - 90);
        if (!seen) marks[0]?.scrollIntoView({ block: "center", behavior: reduce ? "instant" : "smooth" });
      }, 60);
  };

  return (
    <div className="relative isolate mx-auto grid max-w-[1200px] gap-3 px-3 pb-6 pt-1 md:px-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-6 lg:pt-3">
      {/* A soft colour rising behind the sheet. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-40 -z-10 h-[36rem] bg-[radial-gradient(60%_60%_at_60%_50%,rgb(250_204_21/0.16),transparent_70%)]" />

      <aside className="cv-in [--d:0.08s] min-w-0 lg:sticky lg:top-24 lg:self-start">
        <div className="flex gap-2 lg:flex-col">
          <a href={DOWNLOAD} className={`${BUTTON} flex-1 bg-text-primary text-bg-studio lg:flex-none`}>
            <FiDownload aria-hidden /> Download CV
          </a>
          <a href={SITE.resume} target="_blank" rel="noreferrer" className={`${BUTTON} flex-1 bg-surface-studio text-text-primary lg:flex-none`}>
            Original PDF <FiArrowUpRight aria-hidden />
          </a>
        </div>

        <h2 className="mb-2 mt-3 text-[13px] text-text-secondary max-lg:hidden">Tap a skill to see where I used it.</h2>
        <ul className="hidden flex-wrap gap-1.5 lg:flex">
          {skills.map(({ name }, i) => {
            const on = skill === name;
            return (
              <li key={name} className="cv-pop shrink-0" style={{ "--d": `${0.25 + i * 0.035}s` } as CSSProperties}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(name)}
                  className={`inline-flex min-h-9 cursor-pointer items-center rounded-full px-3 text-[13px] transition-[background-color,color,scale] duration-150 ease-out active:scale-95 ${on ? "bg-[#fde047] font-medium text-black" : "bg-surface-studio text-text-primary hover:bg-text-primary/10"}`}
                >
                  <Logo name={name} />
                  {name}
                </button>
              </li>
            );
          })}
        </ul>

        <dl className="mt-3 hidden grid-cols-2 gap-1.5 lg:grid">
          {[
            [data.experience.length, "internships"],
            [data.projects.length, "projects here"],
            [NPM_PACKAGE_COUNT, "npm packages"],
            ["2025", "B.Tech, CSE"],
          ].map(([n, label]) => (
            <div key={label} className="rounded-2xl bg-surface-studio px-3 py-2.5">
              <dt className="sr-only">{label}</dt>
              <dd className="text-2xl font-medium tabular-nums leading-tight text-text-primary">{n}</dd>
              <dd aria-hidden className="text-xs text-text-secondary">{label}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <div className="min-w-0">
        <article
          id="sheet"
          className="cv-sheet w-full rounded-md sm:rounded-2xl border border-text-primary/[0.08] bg-surface-studio px-3.5 py-4 text-text-primary sm:px-8 sm:py-7"
        >
          <header className="cv-in [--d:0.12s] grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 pb-3 sm:gap-x-5 sm:gap-y-2 sm:pb-4">
            <h1 className="col-start-1 text-[1.25rem] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[1.75rem]">
              {data.name || "N Siddharth Reddy"}
            </h1>
            <div className="col-span-2 text-[12px] leading-snug sm:col-span-1 sm:col-start-1 sm:text-[13.5px] sm:leading-relaxed">
              <p className="font-medium">{data.headline || "Full Stack Developer"}</p>
              <ul className="mt-1 flex flex-wrap gap-x-3 text-text-primary/60 sm:gap-x-4">
                {[
                  { href: SITE.url, text: SITE.url.replace(/^https?:\/\/(www\.)?/, "") },
                  { href: `mailto:${SITE.email}`, text: SITE.email },
                  { href: SITE.github, text: "github.com/siddreddy07", short: "GitHub" },
                  { href: SITE.linkedin, text: "linkedin.com/in/n-siddharth-reddy", short: "LinkedIn" },
                  { href: SITE.x, text: "x.com/siddreddy007", short: "X" },
                ].map((c) => (
                  <li key={c.href}>
                    <a href={c.href} target={c.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" className="underline decoration-text-primary/20 underline-offset-2 transition-colors [overflow-wrap:anywhere] hover:text-text-primary hover:decoration-text-primary">
                      {c.short ? (
                        <>
                          <span className="sm:hidden">{c.short}</span>
                          <span className="max-sm:hidden">{c.text}</span>
                        </>
                      ) : (
                        c.text
                      )}
                    </a>
                  </li>
                ))}
                <li>{PROFILE.city}, India</li>
              </ul>
            </div>
            <img src="/DP.jpeg" alt="" width={80} height={80} className="cv-pop [--d:0.35s] col-start-2 row-start-1 size-12 rounded-lg object-cover transition-[rotate,scale] duration-300 ease-out motion-safe:hover:rotate-3 motion-safe:hover:scale-105 sm:row-span-2 sm:size-24 sm:rounded-xl" />
          </header>

          <Part title="About" at={0.22}>
            <p className="text-[12px] leading-snug text-text-primary/75 sm:text-[13.5px] sm:leading-relaxed">
              <Marked text={data.summary} skill={skill} />
            </p>
          </Part>

          <Part title="Experience" at={0.31}>
            {data.experience.map((e) => (
              <div key={e.name}>
                <h3 className="text-[13px] leading-snug sm:text-[15px]">
                  <strong>{e.name}</strong> <span className="text-text-primary/60">| {e.role}</span>
                </h3>
                <p className="text-[11.5px] tabular-nums text-text-primary/45 sm:text-[12.5px]">{e.when}</p>
                <Points items={e.points} skill={skill} />
              </div>
            ))}
          </Part>

          <Part title="Projects" at={0.40}>
            {data.projects.map((p) => {
              const page = projects.find((x) => x.name.toLowerCase() === p.name.toLowerCase());
              return (
                <div key={p.name}>
                  <div className="max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-2">
                  <h3 className="text-[13px] leading-snug sm:text-[15px]">
                    {page && ICONS[page.slug] && <img src={`/project-icons/${ICONS[page.slug]}`} alt="" width={18} height={18} className="mr-1.5 inline-block size-[18px] rounded-[4px] object-contain align-[-0.2em]" />}
                    {page ? (
                      <Link to={`/projects/${page.slug}`} className="group inline-flex items-center gap-1 font-bold underline decoration-text-primary/20 underline-offset-4 hover:decoration-text-primary">
                        {p.name}
                        <FiArrowUpRight size={14} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                    ) : (
                      <strong>{p.name}</strong>
                    )}{" "}
                    <span className="text-text-primary/60 max-sm:hidden">| {p.about}</span>
                  </h3>
                  {page && (
                    <p className="flex gap-x-3 text-[12.5px] max-sm:shrink-0 sm:mt-0.5 sm:flex-wrap">
                      {actionLinks(page).map((l) => (
                        <a key={l.url} href={l.url} target="_blank" rel="noreferrer" aria-label={`${p.name}: ${l.label}`} className="inline-flex items-center gap-1 py-1 text-text-primary/55 transition-colors hover:text-text-primary">
                          <l.Icon size={12} aria-hidden />
                          <span className="max-sm:sr-only">{l.kind === "live" ? "Live" : l.kind === "github" ? "GitHub" : l.kind === "npm" ? "npm" : l.label}</span>
                        </a>
                      ))}
                    </p>
                  )}
                  </div>
                  <button type="button" aria-expanded={opened === p.name} onClick={() => setOpened(opened === p.name ? null : p.name)} className="cursor-pointer text-left text-[12px] leading-snug text-text-primary/60 sm:hidden">
                    {p.about} <span className="font-medium text-text-primary underline underline-offset-2">{opened === p.name ? "Less" : "More"}</span>
                  </button>
                  <Points items={p.points} skill={skill} className={opened === p.name ? "" : "max-sm:hidden"} />
                </div>
              );
            })}
          </Part>

          <Part title="Skills" at={0.49}>
            <div className="space-y-1">
            {data.skills.map((s) => (
              <p key={s.group} className="text-[12px] leading-snug sm:text-[13.5px] sm:leading-relaxed text-text-primary/75">
                <strong className="text-text-primary">{s.group}:</strong> <Marked text={s.items.join(", ")} skill={skill} />
              </p>
            ))}
            </div>
          </Part>

          <Part title="Education" at={0.58}>
            {data.education.map((e) => (
              <div key={e.name}>
                <h3 className="text-[13px] font-bold leading-snug sm:text-[15px]">{e.name}</h3>
                <p className="text-[12px] text-text-primary/75 sm:text-[13.5px]">{e.role}</p>
                <p className="text-[11.5px] sm:text-[12.5px] tabular-nums text-text-primary/45">{e.when}</p>
              </div>
            ))}
          </Part>
        </article>
      </div>
    </div>
  );
}
