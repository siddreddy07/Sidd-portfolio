import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Project } from "../../../types";
import { actionLinks } from "../../../lib/projectLinks";
import { copyFor, shotFor } from "./shots";
import { FiArrowUpRight } from "react-icons/fi";

gsap.registerPlugin(useGSAP);

function isNew(p: Project): boolean {
  return !!p.newUntil && Date.now() <= new Date(`${p.newUntil}T23:59:59`).getTime();
}

const ACTION =
  "inline-flex h-10 items-center justify-center rounded-full border border-border-studio bg-surface-studio text-text-primary transition-colors hover:border-text-secondary active:scale-[0.97] sm:h-8";

/**
 * Four projects: each site's screenshot stands on a mat of its own colour, with the name, a short description and the
 * stack underneath. Always two by two; a phone cell keeps
 * just the picture, the name and one line, and the rest is a tap away on the project page. Each mat wipes in as it arrives; pointing at a card (or, on touch screens, bringing it to the
 * middle of the screen) scrolls down that site inside its window. Only transform and clip-path move.
 */
export default function Grid({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLUListElement>(null);

  // There is no hover on touch screens, so the frames near the middle of the screen play by themselves.
  useEffect(() => {
    if (!window.matchMedia("(hover: none) and (prefers-reduced-motion: no-preference)").matches) return;
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute("data-play", e.isIntersecting)),
      { rootMargin: "-30% 0px -30% 0px" },
    );
    root.current?.querySelectorAll("[data-frame]").forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, []);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const reveals = new Map<Element, gsap.core.Timeline>();
        // An observer, not one-shot ScrollTriggers: those delete themselves mid-setup when the page loads scrolled
        // down, which crashed the whole page.
        const arrive = new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
              reveals.get(e.target)?.play();
              arrive.unobserve(e.target);
            }),
          { rootMargin: "0px 0px -10% 0px" },
        );
        gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card, i) => {
          const q = gsap.utils.selector(card);
          const reveal = gsap
            .timeline({ paused: true, delay: (i % 2) * 0.12 })
            .fromTo(q("[data-frame]"), { clipPath: "inset(100% 0% 0% 0% round 14px)" }, { clipPath: "inset(0% 0% 0% 0% round 14px)", duration: 0.9, ease: "expo.out", clearProps: "clipPath" })
            .from(q("[data-window]"), { yPercent: 14, duration: 1.1, ease: "expo.out", clearProps: "transform" }, 0.05);
          reveals.set(card, reveal);
          arrive.observe(card);
        });
        return () => arrive.disconnect();
      });
    },
    { scope: root },
  );

  return (
    <ul ref={root} className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-6">
      {projects.map((p) => {
        const shot = shotFor(p);
        const { tone, line, stack } = copyFor(p);
        const links = actionLinks(p);
        const live = links.find((l) => l.kind === "live");
        const code = links.find((l) => l.kind === "github") ?? links.find((l) => l.kind === "npm");
        return (
          <li key={p.slug} data-card className="group relative min-w-0" style={{ "--tone": tone } as CSSProperties}>
            <Link to={`/projects/${p.slug}`} aria-hidden tabIndex={-1} className="block">
              <div
                data-frame
                className="group/frame relative aspect-[4/3] overflow-hidden rounded-[14px] bg-[color-mix(in_srgb,var(--tone)_34%,var(--surface))] px-2 pt-2 ring-1 ring-inset ring-[color-mix(in_srgb,var(--tone)_35%,transparent)] transition-colors duration-500 group-hover:bg-[color-mix(in_srgb,var(--tone)_48%,var(--surface))] sm:aspect-[3/2] sm:px-3 sm:pt-3"
              >
                <div
                  data-window
                  className="relative size-full overflow-hidden rounded-t-lg bg-surface-studio shadow-[0_-1px_0_rgb(255_255_255/0.12),0_18px_40px_-12px_rgb(0_0_0/0.55)] [container-type:size]"
                >
                  {shot ? (
                    <img
                      src={shot}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      // Slow on the way down, quick on the way back. 100cqh is the window's height, so it stops at the end.
                      className="h-auto min-h-full w-full object-cover object-top transition-transform duration-700 ease-out motion-safe:group-hover:translate-y-[calc(-100%+100cqh)] motion-safe:group-hover:duration-[6000ms] motion-safe:group-hover:ease-linear motion-safe:group-focus-within:translate-y-[calc(-100%+100cqh)] motion-safe:group-focus-within:duration-[6000ms] motion-safe:group-focus-within:ease-linear motion-safe:group-data-[play]/frame:translate-y-[calc(-100%+100cqh)] motion-safe:group-data-[play]/frame:duration-[7000ms] motion-safe:group-data-[play]/frame:ease-linear"
                    />
                  ) : (
                    <span className="grid size-full place-items-center font-display text-4xl">{p.name}</span>
                  )}
                </div>
              </div>
            </Link>

            <div className="mt-2 grid grid-cols-[minmax(0,1fr)] content-start items-center gap-x-2 sm:mt-2.5 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="flex min-w-0 items-center gap-2">
                <h3 className="min-w-0 truncate font-display text-[1.25rem] leading-tight sm:text-[1.625rem]">
                  {/* On a phone the whole cell is this link. */}
                  <Link to={`/projects/${p.slug}`} className="underline-offset-4 hover:underline max-sm:after:absolute max-sm:after:inset-0">
                    {p.name}
                  </Link>
                </h3>
                {isNew(p) && <span className="shrink-0 rounded-full bg-album px-2 py-0.5 text-[10px] font-semibold text-on-album max-sm:absolute max-sm:right-2 max-sm:top-2 sm:text-[11px]">New</span>}
              </div>
              <div className="hidden items-center gap-1.5 sm:flex">
                {live && (
                  <a href={live.url} target="_blank" rel="noreferrer" aria-label={`${p.name}: ${live.label}`} className={`${ACTION} gap-1 pl-3.5 pr-2.5 text-[13px] font-semibold sm:pl-3 sm:pr-2`}>
                    Live <FiArrowUpRight size={15} aria-hidden />
                  </a>
                )}
                {code && (
                  <a href={code.url} target="_blank" rel="noreferrer" aria-label={`${p.name}: ${code.label}`} title={code.label} className={`${ACTION} w-10 sm:w-8`}>
                    <code.Icon size={15} aria-hidden />
                  </a>
                )}
              </div>
              <p className="mt-0.5 line-clamp-2 text-pretty text-xs leading-relaxed text-text-secondary sm:col-span-2 sm:mt-1 sm:line-clamp-1 sm:text-[13px]">{line}</p>
              <ul aria-label={`${p.name} is built with`} className="col-span-2 mt-2 hidden h-[22px] flex-wrap gap-1.5 overflow-hidden sm:flex">
                {stack.map((t) => (
                  <li key={t} className="rounded-md border border-border-studio bg-surface-studio px-2 py-1 text-xs leading-none text-text-secondary">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
