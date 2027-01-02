import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { Project } from "../../types";
import { videoFor } from "../../lib/media";
import { actionLinks } from "../../lib/projectLinks";
import { takeOff, useLanding } from "./flight";
import LinkPill from "./LinkPill";
import Screen from "./Screen";
import { PlayIcon } from "./ui";

/** A large picture, the name and one line. Everything else lives on the case page. */
export default function ProjectCard({ project: p, eager = false, big = false }: { project: Project; eager?: boolean; big?: boolean }) {
  // Coming back from its case page, the picture lands here.
  const media = useLanding<HTMLDivElement>(p.slug, true);
  const [playing, setPlaying] = useState(false);
  const page = `/projects/${p.slug}`;

  // A demo scrolled out of sight stops.
  useEffect(() => {
    if (!playing || !media.current) return;
    const seen = new IntersectionObserver(([e]) => !e.isIntersecting && setPlaying(false));
    seen.observe(media.current);
    return () => seen.disconnect();
  }, [playing, media]);

  return (
    // One box, all of it the way into the case page: the name's link is stretched over the card, and the demo button and
    // outside links sit above it.
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-surface-studio transition-[scale] duration-150 ease-out has-[h2_a:active]:scale-[0.99]">
      <div ref={media} className={`relative overflow-hidden lg:aspect-[16/10] ${big ? "aspect-[16/9] md:aspect-[5/2]" : "aspect-[4/3]"}`}>
        <span className="block size-full transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:[@media(hover:hover)]:group-hover:scale-[1.035]">
          <Screen project={p} playing={playing} eager={eager} />
        </span>
        {videoFor(p) && (
          <span className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
            <button
              type="button"
              onClick={() => setPlaying((on) => !on)}
              aria-pressed={playing}
              aria-label={`${playing ? "Stop" : "Play"} ${p.name} demo`}
              className={`glass-clear pointer-events-auto grid size-10 cursor-pointer lg:size-14 place-items-center rounded-full transition-[scale,opacity] duration-200 ease-out active:scale-95 ${
                // While it plays, the button keeps out of the way until you reach for it.
                playing ? "opacity-0 focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100" : ""
              }`}
            >
              {playing ? <span aria-hidden className="size-3.5 rounded-[3px] bg-current" /> : <PlayIcon />}
            </button>
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-2.5 md:p-3 lg:p-5">
        <h2 className={`font-medium leading-tight tracking-tight lg:text-[1.375rem] ${big ? "text-lg md:text-xl" : "text-[15px] md:text-base"}`}>
          <Link to={page} onClick={(e) => takeOff(p.slug, e, media.current)} className="after:absolute after:inset-0 after:rounded-2xl">
            {p.name}
          </Link>
        </h2>
        <p className="mt-1 line-clamp-2 min-h-[2.75em] text-pretty text-xs leading-snug text-text-secondary md:text-[13px] lg:min-h-[3em] lg:text-[15px] lg:leading-normal">{p.descriptor}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2 lg:gap-2 lg:pt-3">
          {actionLinks(p).map((l) => (
            <LinkPill key={l.url} link={l} project={p.name} />
          ))}
        </div>
      </div>
    </article>
  );
}
