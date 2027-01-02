import { useState } from "react";
import { FiArrowUpRight, FiChevronDown } from "react-icons/fi";
import { SITE } from "../../config/site";
import { experience } from "../../data";
import { PROFILE } from "../../data/profile";
import Row, { PILL_PRIMARY } from "./activity/Row";

// Where the entry has a site of its own.
const LINKS: Record<string, string> = {
  "reaidy.io": "https://reaidy.io",
  "Andhra University College of Engineering": PROFILE.education.schoolUrl,
};
const INITIALS: Record<string, string> = { TEN: "TEN", "reaidy.io": "re", "Andhra University College of Engineering": "AU" };

export default function ExperienceList() {
  const [open, setOpen] = useState<string | null>(() => (window.matchMedia("(min-width: 1024px)").matches ? experience[0].company : null));

  return (
    <Row
      id="experience"
      label="Experience"
      title="Where I've worked"
      intro={
        <>
          <p>I did two backend and full stack internships while studying computer science.</p>
          <a href={SITE.resume} target="_blank" rel="noreferrer" className={`lg:mt-5 ${PILL_PRIMARY}`}>
            Read my resume <FiArrowUpRight aria-hidden />
          </a>
        </>
      }
    >
      <ul className="space-y-1.5 lg:space-y-2">
        {experience.map((e, i) => {
          const isOpen = open === e.company;
          const school = e.type === "EDUCATION";
          const name = school ? e.company : (PROFILE.companyNames[e.company] ?? e.company);
          return (
            <li key={e.company} className="rounded-2xl bg-surface-studio">
              <h3>
                <button
                  type="button"
                  id={`xp-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`xp-${i}-body`}
                  onClick={() => setOpen(isOpen ? null : e.company)}
                  className="group flex w-full items-center gap-2.5 rounded-2xl p-2 text-left transition-[scale] duration-150 ease-out motion-safe:active:scale-[0.99] lg:gap-4 lg:p-4"
                >
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-bg-studio text-xs lg:size-11 lg:rounded-xl lg:text-sm font-medium text-text-primary transition-transform duration-150 ease-out motion-safe:group-hover:scale-105">
                    {INITIALS[e.company] ?? e.company.slice(0, 2)}
                  </span>
                  <span className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
                    <span className="block min-w-0">
                      <span className="block text-[0.8125rem] font-medium leading-snug lg:text-[0.9375rem] text-text-primary">{name}</span>
                      <span className="block text-xs leading-snug text-text-secondary lg:text-[0.8125rem]">{e.role}</span>
                    </span>
                    <span className="block shrink-0 text-[0.6875rem] tabular-nums text-text-secondary lg:text-[0.8125rem]">{school ? "2021 – 2025" : e.years}</span>
                  </span>
                  <FiChevronDown aria-hidden className={`size-4 shrink-0 text-text-secondary transition-transform duration-200 group-hover:text-text-primary ${isOpen ? "rotate-180" : ""}`} />
                </button>
              </h3>
              <div
                id={`xp-${i}-body`}
                role="region"
                aria-labelledby={`xp-${i}`}
                className={`grid transition-[grid-template-rows,visibility] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <div className={`px-3 pb-2 text-[13px] leading-snug lg:px-4 lg:pb-4 lg:text-sm lg:leading-relaxed text-text-secondary transition-[opacity,translate] duration-250 ease-out motion-reduce:transition-none lg:pl-[4.75rem] ${isOpen ? "delay-50" : "opacity-0 motion-safe:-translate-y-2"}`}>
                    <ul className="list-disc space-y-1 pl-4 lg:space-y-1.5 marker:text-border-studio">
                      {e.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                    {LINKS[e.company] && (
                      <a href={LINKS[e.company]} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-8 items-center lg:min-h-11 gap-1 text-text-primary underline decoration-border-studio underline-offset-4 hover:decoration-current">
                        {new URL(LINKS[e.company]).hostname.replace("www.", "")} <FiArrowUpRight aria-hidden />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Row>
  );
}
