import { useEffect, useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Project } from "../../../types";
import { actionLinks } from "../../../lib/projectLinks";
import { lineFor, shotFor } from "./shots";

gsap.registerPlugin(useGSAP);

function isNew(p: Project): boolean {
  return !!p.newUntil && Date.now() <= new Date(`${p.newUntil}T23:59:59`).getTime();
}

/**
 * Four equal frames. Each picture wipes in as it arrives; pointing at one (or, on touch screens, bringing it to the
 * middle of the screen) scrolls down that site inside its frame. Only transform and clip-path move.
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
            .fromTo(q("[data-frame]"), { clipPath: "inset(100% 0% 0% 0% round 12px)" }, { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 0.9, ease: "expo.out", clearProps: "clipPath" })
            .from(q("[data-zoom]"), { scale: 1.25, duration: 1.1, ease: "expo.out", clearProps: "transform" }, 0)
            .from(q("[data-caption]"), { y: 12, opacity: 0, duration: 0.5, ease: "power2.out", clearProps: "all" }, 0.25);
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
        return (
          <li key={p.slug} data-card className="group min-w-0">
            <Link to={`/projects/${p.slug}`} aria-label={`${p.name}: view project`} tabIndex={-1} className="block">
              <div
                data-frame
                className="group/frame relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-studio ring-1 ring-border-studio [container-type:size] sm:aspect-[16/10]"
              >
                {shot ? (
                  <div data-zoom className="size-full origin-top">
                    <img
                      src={shot}
                      alt={`${p.name} website`}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      // Slow on the way down, quick on the way back. 100cqh is the frame's height, so it stops at the end.
                      className="h-auto min-h-full w-full object-cover object-top transition-transform duration-700 ease-out motion-safe:group-hover:translate-y-[calc(-100%+100cqh)] motion-safe:group-hover:duration-[6000ms] motion-safe:group-hover:ease-linear motion-safe:group-focus-within:translate-y-[calc(-100%+100cqh)] motion-safe:group-focus-within:duration-[6000ms] motion-safe:group-focus-within:ease-linear motion-safe:group-data-[play]/frame:translate-y-[calc(-100%+100cqh)] motion-safe:group-data-[play]/frame:duration-[7000ms] motion-safe:group-data-[play]/frame:ease-linear"
                    />
                  </div>
                ) : (
                  <span className="grid size-full place-items-center font-display text-4xl">{p.name}</span>
                )}
                {isNew(p) && <span className="absolute right-2 top-2 rounded-full bg-album px-2 py-0.5 text-[11px] font-semibold text-on-album">New</span>}
              </div>
            </Link>

            <div data-caption className="mt-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="min-w-0 truncate text-sm font-semibold tracking-tight sm:text-base">
                  <Link to={`/projects/${p.slug}`} className="underline-offset-4 hover:underline">
                    {p.name}
                  </Link>
                </h3>
                <ul className="-mr-2 flex shrink-0">
                  {actionLinks(p)
                    .filter((l) => l.kind !== "other")
                    .slice(0, 2)
                    .map((l) => (
                      <li key={l.url}>
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${p.name}: ${l.label}`}
                          title={l.label}
                          className="grid size-9 place-items-center text-text-secondary transition-colors hover:text-text-primary sm:size-8"
                        >
                          <l.Icon size={14} aria-hidden />
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
              <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary sm:line-clamp-1">{lineFor(p)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
