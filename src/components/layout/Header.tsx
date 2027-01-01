import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link, useLocation, useMatch } from "react-router";
import { NAV_LINKS, SITE } from "../../config/site";
import { cn } from "../../lib/utils";
import { getProject } from "../../data";
import { FiSearch } from "react-icons/fi";
import SectionLink from "../ui/SectionLink";
import ThemeToggle from "../ui/ThemeToggle";
import ProjectHeader from "./ProjectHeader";
import ProgressiveBlur from "../ui/ProgressiveBlur";
import "./header.css";

type NavItem = (typeof NAV_LINKS)[number];

const EASE = [0.22, 1, 0.36, 1] as const;
// The phone menu drops from its button and folds back into it.
const FOLDED = { opacity: 0, scale: 0.94, y: -6 };
const square = "grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-border-studio text-text-primary transition-colors hover:border-text-secondary";

/**
 * Where the visitor is: whether they have left the top, which link stands for what is on screen, and how far
 * down the page they are (written straight to the progress line, so scrolling never re-renders for it).
 */
function useWhereabouts(pathname: string, line: React.RefObject<HTMLSpanElement | null>) {
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<NavItem["label"] | null>(null);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 24);
      if (line.current) line.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;

      if (pathname !== "/") return setCurrent(NAV_LINKS.find((l) => l.to === pathname)?.label ?? null);
      let found: NavItem["label"] = "Home";
      for (const link of NAV_LINKS) {
        for (const id of link.sections) {
          const el = id === "top" ? null : document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) found = link.label;
        }
      }
      // The last section can be too short to ever reach that line.
      setCurrent(max > 0 && y >= max - 4 ? "Contact" : found);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    queue();
    // Sections arrive and grow after the route changes; the page's height says when to look again.
    const grown = new ResizeObserver(queue);
    grown.observe(document.body);
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      grown.disconnect();
      window.removeEventListener("scroll", queue);
    };
  }, [pathname, line]);

  return { scrolled, current };
}

// Behind the bar, what scrolls up softens, fades into the page colour and is gone before the screen's edge.
// Nothing is there until you scroll, so the first screen is untouched.
function ScrollEdge({ on }: { on: boolean }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none fixed inset-x-0 top-0 z-40 h-24 transition-[opacity,visibility] duration-300", !on && "invisible opacity-0")}
    >
      <ProgressiveBlur position="top" height="100%" blurAmount={8} layers={4} />
    </div>
  );
}

// A link to a page goes there; a link to a home section scrolls to it.
function NavLink({ link, className, active, onNavigate, children }: {
  link: NavItem;
  className: string;
  active: boolean;
  onNavigate?: () => void;
  children: React.ReactNode;
}) {
  return link.to.startsWith("/#") ? (
    <SectionLink id={link.to.slice(2)} className={className} onNavigate={onNavigate} aria-current={active ? "location" : undefined}>
      {children}
    </SectionLink>
  ) : (
    <Link to={link.to} className={className} onClick={onNavigate} aria-current={active ? "location" : undefined}>
      {children}
    </Link>
  );
}

// The links, with one ink marker that slides to whichever of them you are in.
function Links({ current }: { current: string | null }) {
  const list = useRef<HTMLUListElement>(null);
  const [mark, setMark] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const ul = list.current!;
    const place = () => {
      const li = ul.querySelector<HTMLElement>("[data-current]");
      setMark(li && li.offsetWidth ? { x: li.offsetLeft, w: li.offsetWidth } : null);
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(ul);
    return () => resize.disconnect();
  }, [current]);

  return (
    <nav aria-label="Primary" className="hidden md:block">
      <ul ref={list} className="relative flex items-center">
        <li aria-hidden className="contents">
          <span
            className={cn("absolute inset-y-0 left-0 rounded-md bg-text-primary transition-[translate,width,opacity] duration-300 ease-out motion-reduce:transition-none", !mark && "opacity-0")}
            style={mark ? { translate: `${mark.x}px 0`, width: mark.w } : undefined}
          />
        </li>
        {NAV_LINKS.map((link) => {
          const active = current === link.label;
          return (
            <li key={link.label} data-current={active || undefined} className="relative">
              <NavLink
                link={link}
                active={active}
                className={cn("block rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors duration-200", active ? "text-bg-studio" : "text-text-secondary hover:text-text-primary")}
              >
                {link.label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function Header({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const { pathname, hash } = useLocation();
  const match = useMatch("/projects/:slug");
  const project = match?.params.slug ? getProject(match.params.slug) : undefined;
  const { scrolled, current } = useWhereabouts(pathname, line);

  useEffect(() => setOpen(false), [pathname, hash]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    // Tap anywhere outside the bar or the panel closes the menu.
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (project) {
    return (
      <>
        <ScrollEdge on={scrolled} />
        <ProjectHeader project={project} onOpenPalette={onOpenPalette} />
      </>
    );
  }

  const isMac = typeof navigator !== "undefined" && /mac/i.test(navigator.platform);

  return (
    <>
      <ScrollEdge on={scrolled} />
      {/* As wide as the page's text, at every size and scroll position. */}
    <header ref={ref} className="sticky top-3 z-50 mx-auto max-w-3xl px-5 md:px-8">
      <div
        data-intro="nav"
        className="nav-liquid relative flex h-14 items-center justify-between gap-2 rounded-xl pl-4 pr-2.5"
      >
        <SectionLink id="top" className="whitespace-nowrap font-display text-[1.4rem] leading-none text-text-primary">
          Siddharth
        </SectionLink>

        <Links current={current} />

        {/* On a phone the bar says where you are instead. */}
        <div aria-hidden className="pointer-events-none relative h-5 min-w-0 flex-1 overflow-hidden max-sm:invisible md:hidden">
          <AnimatePresence initial={false}>
            {scrolled && current && (
              <motion.span
                key={current}
                className="absolute inset-0 truncate text-center text-[13px] leading-5 text-text-secondary"
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-100%", opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
              >
                {current}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={onOpenPalette} aria-label="Search" title={`Search (${isMac ? "⌘" : "Ctrl"} K)`} className={square}>
            <FiSearch size={16} aria-hidden />
          </button>
          <ThemeToggle className="shrink-0 rounded-lg" />
          <a
            href={SITE.resume}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-album px-2.5 text-[13px] font-bold text-on-album transition-[filter,translate] hover:-translate-y-px hover:brightness-110 sm:px-3.5"
          >
            Resume <span aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
          </a>
          <button
            ref={toggle}
            type="button"
            className={cn(square, "md:hidden")}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {/* Two strokes that cross into a close mark. */}
            <span aria-hidden className="relative block h-2 w-4">
              <span className={cn("absolute inset-x-0 top-0 h-[1.5px] bg-current transition-transform duration-300", open && "translate-y-[3.25px] rotate-45")} />
              <span className={cn("absolute inset-x-0 bottom-0 h-[1.5px] bg-current transition-transform duration-300", open && "-translate-y-[3.25px] -rotate-45")} />
            </span>
          </button>
        </div>

        {/* How far down the page you are, in the colour of whatever is playing. */}
        <span aria-hidden className={cn("pointer-events-none absolute inset-x-3 -bottom-px h-0.5 overflow-hidden transition-opacity duration-300", !scrolled && "opacity-0")}>
          <span ref={line} className="block size-full origin-left scale-x-0 bg-album" />
        </span>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Primary"
            className="nav-liquid nav-liquid-menu absolute right-5 top-full mt-2 max-h-[calc(100svh-6rem)] w-48 origin-top-right overflow-y-auto rounded-xl p-1 md:hidden"
            initial={FOLDED}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ ...FOLDED, transition: { duration: 0.14, ease: "easeIn" } }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            <ul>
              {NAV_LINKS.map((link) => {
                const active = current === link.label;
                return (
                  <li key={link.label}>
                    <NavLink
                      link={link}
                      active={active}
                      onNavigate={() => setOpen(false)}
                      className={cn("block rounded-lg px-3 py-2.5 text-sm font-medium", active ? "bg-text-primary text-bg-studio" : "text-text-primary")}
                    >
                      {link.label}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
    </>
  );
}
