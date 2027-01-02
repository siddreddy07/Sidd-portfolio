import { createPortal } from "react-dom";
import type { Project } from "../../types";
import { actionLinks } from "../../lib/projectLinks";
import { cn } from "../../lib/utils";

/** Mobile-only bar pinned to the bottom of the screen so Live / GitHub are always one tap away. */
export default function ProjectActionBar({ project }: { project: Project }) {
  const links = actionLinks(project);
  if (links.length === 0) return null;

  // On the body: a page that is still rising in would otherwise carry this fixed bar with it.
  return createPortal(
    <nav
      aria-label={`${project.name} links`}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 lg:hidden"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <ul className="pointer-events-auto flex items-center gap-1.5 liquid-glass rounded-full p-1">
        {links.map((l) => {
          const wide = l.kind === "live" || l.kind === "github";
          return (
            <li key={l.url}>
              <a
                href={l.url}
                target="_blank"
                rel="noreferrer"
                aria-label={l.label}
                className={cn(
                  "flex h-11 items-center justify-center gap-1.5 rounded-full text-sm font-medium transition-transform active:scale-[0.96]",
                  wide ? "px-4" : "w-11",
                  l.kind === "live" ? "bg-text-primary text-bg-studio" : "text-text-primary hover:bg-text-primary/10",
                )}
              >
                <l.Icon size={14} aria-hidden />
                {wide && (l.kind === "live" ? "Live" : "GitHub")}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>,
    document.body,
  );
}
