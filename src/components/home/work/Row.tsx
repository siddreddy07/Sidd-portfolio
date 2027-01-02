import type { ReactNode } from "react";
import { Link } from "react-router";
import { FiArrowUpRight, FiPlay } from "react-icons/fi";
import type { Project } from "../../../types";
import { actionLinks } from "../../../lib/projectLinks";
import { getIcon } from "../../../data/iconMap";
import { COPY, SHOT_HEIGHT, videoStill } from "./shots";

const PILL =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium min-[360px]:px-4 transition-[scale,opacity] duration-150 hover:opacity-80 active:scale-[0.97]";
const QUIET = `${PILL} bg-surface-studio text-text-primary`;

// Phones: a swipeable strip of fixed-height tiles. From md: two staggered columns.
const TILE =
  "group/tile relative h-[300px] w-[82%] shrink-0 snap-start overflow-hidden rounded-2xl bg-surface-studio md:h-auto md:w-auto";
const ZOOM =
  "size-full transition-transform duration-300 ease-out motion-safe:[@media(hover:hover)]:group-hover/tile:scale-[1.025]";

/** One part of a tall site capture, standing on a tile and running off its lower edge. */
function Shot({ src, top, alt }: { src: string; top: number; alt: string }) {
  return (
    <div className={`${ZOOM} px-4 pt-4`}>
      <div className="relative size-full overflow-hidden rounded-t-lg bg-bg-studio">
        <img
          src={src}
          alt={alt}
          width={720}
          height={SHOT_HEIGHT}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-x-0 top-0 h-auto w-full max-w-none"
          style={{ transform: `translateY(-${(top / SHOT_HEIGHT) * 100}%)` }}
        />
      </div>
    </div>
  );
}

export default function Row({ project: p }: { project: Project }) {
  const copy = COPY[p.slug];
  const still = videoStill(p);
  const links = actionLinks(p);
  const live = links.find((l) => l.kind === "live");
  const code = links.find((l) => l.kind === "github") ?? links.find((l) => l.kind === "npm");
  const about = copy?.about ?? [p.descriptor ?? p.desc];
  const feature = p.specs.find((s) => s.label === copy?.feature) ?? p.specs[0];
  // Only tools with their own logo, so every chip can be told apart at a glance.
  const tools = p.tags
    .map((name, i) => ({ name, key: p.tagIcons[i] ?? "" }))
    .filter((t) => t.key.startsWith("Si"))
    .slice(0, 5);
  const page = `/projects/${p.slug}`;

  const picture = (className: string, children: ReactNode) => (
    <Link to={page} tabIndex={-1} className={`${TILE} block transition-[scale] duration-150 ease-out motion-safe:active:scale-[0.985] ${className}`}>
      {children}
    </Link>
  );

  return (
    <article aria-labelledby={`work-${p.slug}`} className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h3 id={`work-${p.slug}`} className="text-[1.375rem] font-medium leading-tight tracking-tight">
          {p.name}
        </h3>
        <div className="mt-2 max-w-md space-y-3 text-pretty text-[15px] leading-relaxed text-text-secondary lg:mt-4">
          <p>
            {about[0]}
            {/* Below lg the two sentences run together. */}
            {about[1] && <span className="lg:hidden"> {about[1]}</span>}
          </p>
          {about[1] && <p className="hidden lg:block">{about[1]}</p>}
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5 min-[360px]:gap-2 lg:mt-6">
          <Link to={page} aria-label={`Read case: ${p.name}`} className={`${PILL} bg-text-primary text-bg-studio`}>
            Read case
          </Link>
          {live && (
            <a href={live.url} target="_blank" rel="noreferrer" aria-label={`Try it: ${p.name}`} className={QUIET}>
              Try it <FiArrowUpRight size={15} aria-hidden />
            </a>
          )}
          {code && (
            <a href={code.url} target="_blank" rel="noreferrer" aria-label={`Code: ${p.name} on ${code.label}`} className={QUIET}>
              <code.Icon size={15} aria-hidden /> Code
            </a>
          )}
        </div>
      </div>

      <div className="flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:grid md:grid-cols-2 md:grid-rows-[250px_100px_220px] md:overflow-visible lg:grid-rows-[270px_110px_230px]">
        {copy && picture("md:row-span-2", <Shot src={copy.shot} top={0} alt={`${p.name} home page`} />)}
        {still
          ? picture(
              "",
              <div className={ZOOM}>
                <img src={still} alt={`${p.name} demo video`} loading="lazy" decoding="async" draggable={false} className={`size-full object-cover ${copy?.stillLeft ? "object-left" : ""}`} />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="glass-clear inline-flex min-h-12 items-center gap-2 rounded-full pl-5 pr-6 text-sm font-medium transition-[scale] duration-200 ease-out motion-safe:group-hover/tile:scale-110">
                    <FiPlay size={16} aria-hidden className="fill-current" /> Demo
                  </span>
                </span>
              </div>,
            )
          : copy && picture("", <Shot src={copy.shot} top={400} alt={`${p.name}: how the pieces connect`} />)}
        {/* Source order is the phone strip order; on the grid the facts sit bottom left. */}
        {copy && picture("md:col-start-2 md:row-start-2 md:row-span-2", <Shot src={copy.shot} top={copy.detail} alt={`${p.name}: ${copy.detailAlt}`} />)}
        <div className={`${TILE} flex flex-col justify-between gap-4 p-5 md:col-start-1 md:row-start-3`}>
          {feature && <p className="text-pretty text-lg font-medium leading-snug tracking-tight">{feature.value}</p>}
          <ul aria-label={`${p.name} is built with`} className="flex flex-wrap gap-1.5">
            {tools.map(({ name, key }) => {
              const Icon = getIcon(key);
              return (
                <li key={name} className="inline-flex items-center gap-1.5 rounded-full bg-bg-studio px-2.5 py-1.5 text-xs text-text-secondary">
                  {Icon && <Icon size={13} aria-hidden />}
                  {name}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </article>
  );
}
