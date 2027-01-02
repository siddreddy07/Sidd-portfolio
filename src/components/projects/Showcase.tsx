import type { Project } from "../../types";
import ProjectCard from "./ProjectCard";

// One big, then a few to swipe through, and again.
const ROW = 3;

/** The phone and tablet layout. Only the swipe row moves sideways, never the page. */
export default function Showcase({ projects, per = ROW }: { projects: Project[]; per?: number }) {
  const groups: Project[][] = [];
  for (let i = 0; i < projects.length; i += per + 1) groups.push(projects.slice(i, i + per + 1));

  return (
    <div className="space-y-3 md:space-y-4">
      {groups.map(([lead, ...rest]) => {
        // A row of one is no row: it is shown big instead.
        const big = rest.length === 1 ? [lead, ...rest] : [lead];
        const row = rest.length === 1 ? [] : rest;
        return (
          <div key={lead.slug} className="space-y-3 md:space-y-4">
            {big.map((p) => (
              <div key={p.slug} data-card>
                <ProjectCard project={p} big />
              </div>
            ))}
            {row.length > 0 && (
              <ul
                aria-label="More projects, swipe sideways"
                className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none] md:-mx-6 md:scroll-px-6 md:gap-4 md:px-6"
              >
                {row.map((p) => (
                  <li key={p.slug} data-card className="w-[58%] shrink-0 snap-start md:w-[56%]">
                    <ProjectCard project={p} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
