import { Link, useParams } from "react-router";
import { FiArrowUpRight } from "react-icons/fi";
import { getProject, projects } from "../data";
import { getIcon } from "../data/iconMap";
import { notFoundMeta, projectMeta } from "../lib/seo";
import { useSeo } from "../lib/useSeo";
import { actionLinks } from "../lib/projectLinks";
import { cn } from "../lib/utils";
import { COPY, SHOT_HEIGHT } from "../components/home/work/shots";
import ProjectActionBar from "../components/projects/ProjectActionBar";
import ProjectMedia from "../components/projects/ProjectMedia";
import { NUDGE, PRIMARY, QUIET } from "../components/projects/ui";
import { useDeparture, useLanding } from "../components/projects/flight";
import ProjectNav from "../components/projects/ProjectNav";
import { useUnfold } from "../components/projects/unfold";
import NotFound from "./NotFound";

const TILE = "rounded-2xl bg-surface-studio p-4 lg:p-6";

export default function ProjectDetail() {
  const { slug = "" } = useParams();
  const project = getProject(slug);
  const page = useUnfold<HTMLElement>(slug);
  useSeo(project ? projectMeta(project) : notFoundMeta(`/projects/${slug}`));
  // The picture picked on the page before flies into this one.
  const landing = useLanding<HTMLDivElement>(slug);
  useDeparture(slug, landing);

  if (!project) return <NotFound />;

  const index = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(index + 1) % projects.length];
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const copy = COPY[project.slug];

  return (
    <article key={slug} ref={page} className="mx-auto max-w-[1200px] px-5 pb-6 pt-6 md:px-6 lg:pt-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
        <header data-head className="lg:sticky lg:top-28 lg:self-start">
          <p className="flex flex-wrap gap-x-4 text-[13px] text-text-secondary">
            <Link to="/projects" className="underline decoration-border-studio underline-offset-4 hover:text-text-primary hover:decoration-current">
              Projects
            </Link>
            <span className="tabular-nums">{project.num}</span>
            <span>{project.type}</span>
            <span className="tabular-nums">{project.year}</span>
          </p>
          <h1 className="mt-3 text-[clamp(1.75rem,4vw,2.25rem)] font-medium leading-tight tracking-tight">{project.name}</h1>
          <p className="mt-3 max-w-md text-pretty text-[15px] leading-relaxed text-text-secondary">{project.descriptor}</p>
          <div className="mt-6 hidden flex-wrap gap-2 lg:flex">
            {actionLinks(project).map((l, i) => (
              <a key={l.url} href={l.url} target="_blank" rel="noreferrer" aria-label={`${project.name}: ${l.label}`} className={i === 0 ? PRIMARY : QUIET}>
                <l.Icon size={15} aria-hidden />
                {l.label}
                <FiArrowUpRight size={15} aria-hidden className={NUDGE} />
              </a>
            ))}
          </div>
        </header>

        <div className="grid min-w-0 grid-cols-2 gap-3">
          {/* Video or screenshot only (ProjectMedia renders nothing if neither loads) */}
          <div ref={landing} className="relative z-10 has-[>[data-frame]:empty]:hidden col-span-2">
            <div data-frame>
              <ProjectMedia key={project.slug} project={project} />
            </div>
          </div>

          <div data-reveal className="col-span-2">
            <section className={TILE}>
              <h2 className="text-lg font-medium tracking-tight">Overview</h2>
              <div className="mt-2 max-w-[65ch] space-y-3 text-pretty text-[15px] leading-relaxed text-text-secondary lg:mt-3 lg:space-y-4 lg:text-base lg:leading-[1.75]">
                {project.overview.split(/\n\n/).map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </section>
          </div>

          {/* Parts of the same capture of the live site that the home page shows. */}
          {copy &&
            [
              { top: 0, alt: `${project.name} home page` },
              { top: copy.detail, alt: `${project.name}: ${copy.detailAlt}` },
            ].map((s, i) => (
              <div data-reveal key={s.alt}>
                <div className="group/tile h-44 overflow-hidden rounded-2xl bg-surface-studio px-2 pt-2 md:h-64 lg:h-[360px] lg:px-4 lg:pt-4">
                  <div className="relative size-full origin-bottom overflow-hidden rounded-t-lg bg-bg-studio transition-transform duration-300 ease-out motion-safe:[@media(hover:hover)]:group-hover/tile:scale-[1.025]">
                    <img
                      src={copy.shot}
                      alt={s.alt}
                      width={720}
                      height={SHOT_HEIGHT}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-x-0 top-0 h-auto w-full max-w-none"
                      style={{ transform: `translateY(-${(s.top / SHOT_HEIGHT) * 100}%)` }}
                    />
                  </div>
                </div>
              </div>
            ))}

          {project.specs.length > 0 && (
            <div className="col-span-2">
              <h2 className="mb-3 mt-3 text-lg lg:mt-6 font-medium tracking-tight">At a glance</h2>
              <dl className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-2 lg:gap-3">
                {project.specs.map((s, i) => (
                  // An odd one out takes the whole last line.
                  <div
                    data-reveal
                    key={project.slug + s.label}
                    // Whatever is left over on the last line takes all of it: two across on phones and desktop, three on tablets.
                    className={cn(
                      "flex",
                      i === project.specs.length - 1 && [
                        project.specs.length % 2 === 1 && "col-span-2",
                        project.specs.length % 3 === 1 ? "md:col-span-3" : project.specs.length % 3 === 2 ? "md:col-span-2" : "md:col-span-1",
                        project.specs.length % 2 === 1 ? "lg:col-span-2" : "lg:col-span-1",
                      ],
                    )}
                  >
                    <div className={`${TILE} w-full`}>
                      <dt className="text-xs text-text-secondary lg:text-[13px]">{s.label}</dt>
                      <dd className="mt-1 text-pretty text-sm font-medium leading-snug lg:mt-2 lg:text-lg lg:tracking-tight">{s.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div data-reveal className="col-span-2">
            <section className={TILE}>
              <h2 className="text-lg font-medium tracking-tight">Built with</h2>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {project.tags.map((t, i) => {
                  const Icon = getIcon(project.tagIcons[i] ?? "");
                  return (
                    <li key={t} className="inline-flex items-center gap-2 rounded-full bg-bg-studio px-3 py-2 text-sm text-text-secondary transition-colors hover:text-text-primary">
                      {Icon && <Icon size={14} aria-hidden />}
                      {t}
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <nav data-reveal aria-label="More projects" className="mt-12 lg:mt-20">
        <ProjectNav prev={prev} next={next} />
        <div className="mt-6 flex justify-center">
          <Link to="/projects" className={QUIET}>
            All projects
          </Link>
        </div>
      </nav>

      <ProjectActionBar project={project} />
    </article>
  );
}
