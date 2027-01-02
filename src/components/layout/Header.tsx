import { useEffect, useState, useSyncExternalStore } from "react";
import { MotionConfig, motion } from "motion/react";
import { Link, useLocation, useMatch } from "react-router";
import { NAV_LINKS, SITE } from "../../config/site";
import { cn } from "../../lib/utils";
import { getProject } from "../../data";
import { LuBriefcase, LuCoffee, LuFileText, LuHouse, LuLayers, LuMail } from "react-icons/lu";
import SectionLink from "../ui/SectionLink";
import ThemeToggle from "../ui/ThemeToggle";
import ProjectHeader from "./ProjectHeader";
import ProgressiveBlur from "../ui/ProgressiveBlur";
import "./header.css";

type NavItem = (typeof NAV_LINKS)[number];

const round = "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-text-primary/[0.05] text-text-primary transition-[background-color,scale] duration-150 ease-out hover:bg-text-primary/10 active:scale-95 lg:size-11";

// From lg the name, links and buttons float apart; below it they share one bar.
const WIDE = "(min-width: 1024px)";
const watchWide = (changed: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
const useWide = () => useSyncExternalStore(watchWide, () => window.matchMedia(WIDE).matches, () => false);

// The link just clicked. It stays lit while the page travels there, so the chip never stops off at Home or passes
// through the sections in between. Scrolling by hand lets go of it at once.
let heading: { label: NavItem["label"]; until: number } | null = null;

/**
 * Where the visitor is: whether they have left the top, and which link stands for what is on screen.
 */
function useWhereabouts(pathname: string) {
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<NavItem["label"] | null>(null);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 24);
      if (heading && performance.now() < heading.until) return setCurrent(heading.label);
      if (pathname !== "/") return setCurrent(NAV_LINKS.find((l) => l.to === pathname)?.label ?? null);
      // The first screen holds both the statement and About; until you move, you are at Home.
      if (y <= 24) return setCurrent("Home");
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
    const letGo = () => {
      heading = null;
      queue();
    };
    window.addEventListener("wheel", letGo, { passive: true });
    window.addEventListener("touchstart", letGo, { passive: true });
    // Nothing scrolls once the page has arrived, so look again when the hold runs out.
    const settle = heading ? window.setTimeout(queue, heading.until - performance.now() + 20) : 0;
    return () => {
      cancelAnimationFrame(frame);
      grown.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("wheel", letGo);
      window.removeEventListener("touchstart", letGo);
      clearTimeout(settle);
    };
  }, [pathname]);

  return { scrolled, current, setCurrent };
}

// Behind the bar, what scrolls up softens and fades into the page colour. Nothing is there until you scroll.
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

const ICONS = { Home: LuHouse, About: LuCoffee, Projects: LuLayers, Experience: LuBriefcase, Resume: LuFileText, Contact: LuMail };

// The links as icons, every one in a slot of the same width. One chip glides between the slots by plain arithmetic, so
// nothing is measured and nothing can jitter. Their names are read out, and show on hover from lg.
function Links({ current, className, onPick }: { current: string | null; className: string; onPick: (label: NavItem["label"]) => void }) {
  const wide = useWide();
  // Contact has its own button at the far right. Below lg the photo is the way to About.
  const items = NAV_LINKS.filter((l) => l.label !== "Contact" && (wide || l.label !== "About"));
  const index = items.findIndex((l) => l.label === current);
  // Where the chip was last, so it fades out in place instead of running back to the start.
  const [at, setAt] = useState(0);
  if (index >= 0 && index !== at) setAt(index);
  return (
    <MotionConfig reducedMotion="user">
      <nav aria-label="Primary" className={className}>
        <ul className="glass-nav relative flex items-center gap-[var(--gap)] rounded-full p-[var(--pad)] [--gap:0.125rem] [--pad:0.25rem] [--slot:2.25rem] sm:[--gap:0.25rem] sm:[--pad:0.375rem] sm:[--slot:2.75rem] lg:[--slot:2.5rem]">
          <li
            aria-hidden
            className={cn(
              "glass-chip absolute bottom-[var(--pad)] left-[var(--pad)] top-[var(--pad)] w-[var(--slot)] rounded-full transition-[translate,opacity] duration-500 ease-[cubic-bezier(0.34,1.35,0.64,1)] motion-reduce:transition-none",
              index < 0 && "opacity-0",
            )}
            style={{ translate: `calc(${at} * (var(--slot) + var(--gap))) 0` }}
          />
          {items.map((link) => {
            const active = current === link.label;
            const Icon = ICONS[link.label];
            return (
              <li key={link.label} className="group relative">
                <NavLink
                  link={link}
                  onNavigate={() => {
                    heading = { label: link.label, until: performance.now() + 1600 };
                    onPick(link.label);
                  }}
                  active={active}
                  className={cn(
                    "relative flex h-9 w-[var(--slot)] items-center justify-center rounded-full transition-[color,scale] duration-150 ease-out active:scale-[0.85] lg:h-8",
                    active ? "text-text-primary" : "text-text-secondary hover:text-text-primary",
                  )}
                >
                  {/* The icon hops as the chip reaches it. */}
                  <motion.span
                    aria-hidden
                    className="relative"
                    initial={false}
                    animate={active ? { y: [0, -4, 0], scale: [1, 1.25, 1.1], rotate: [0, -10, 0] } : { y: 0, scale: 1, rotate: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut", delay: active ? 0.1 : 0 }}
                  >
                    <Icon size={17} className="transition-transform duration-200 ease-out lg:group-hover:-translate-y-px lg:group-hover:scale-110 motion-reduce:transform-none" />
                  </motion.span>
                  <span className="sr-only">{link.label}</span>
                </NavLink>
                {wide && (
                  <span
                    aria-hidden
                    className="pointer-events-none invisible absolute left-1/2 top-full z-10 mt-2.5 -translate-x-1/2 -translate-y-1 whitespace-nowrap rounded-full bg-text-primary px-2.5 py-1 text-xs font-medium text-bg-studio opacity-0 transition-[opacity,visibility,translate] duration-150 ease-out group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-100 motion-reduce:translate-y-0"
                  >
                    {link.label}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </MotionConfig>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const match = useMatch("/projects/:slug");
  const project = match?.params.slug ? getProject(match.params.slug) : undefined;
  const { scrolled, current, setCurrent } = useWhereabouts(pathname);
  const wide = useWide();

  if (project) {
    return (
      <>
        <ScrollEdge on={scrolled} />
        <ProjectHeader project={project} />
      </>
    );
  }

  const photo = <img src="/DP.jpeg" alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover" />;

  return (
    <>
      <ScrollEdge on={scrolled} />
      {/* Three loose pieces on every screen: the photo, the menu in the middle, then contact and theme. */}
      <header className="sticky top-0 z-50 mx-auto max-w-[1200px] px-3 py-2 md:px-6">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {wide ? (
            <SectionLink id="top" className="flex min-h-11 items-center gap-2 justify-self-start whitespace-nowrap rounded-full text-sm font-medium text-text-primary">
              {photo}
              Siddharth Reddy
            </SectionLink>
          ) : (
            // The ring marks it as a button, and darkens while you are on the page it leads to.
            <Link to="/about" aria-label="About me" aria-current={pathname === "/about" ? "page" : undefined} className="shrink-0 justify-self-start rounded-full p-0.5 ring-2 ring-text-primary/20 transition-[scale,box-shadow] duration-150 active:scale-95 aria-[current=page]:ring-text-primary">
              {photo}
            </Link>
          )}

          <Links current={current} onPick={setCurrent} className="justify-self-center" />

          <div className="flex shrink-0 items-center gap-1 justify-self-end lg:gap-2">
            <SectionLink id="contact" aria-current={current === "Contact" ? "location" : undefined} onNavigate={() => {
              heading = { label: "Contact", until: performance.now() + 1600 };
              setCurrent("Contact");
            }} className={cn(round, current === "Contact" && "glass-chip")}>
              <LuMail size={17} aria-hidden />
              <span className="sr-only">Contact</span>
            </SectionLink>
            <ThemeToggle className="size-9 shrink-0 border-0 bg-text-primary/[0.05] p-2 hover:bg-text-primary/10 lg:size-11 lg:p-2.5" />
          </div>
        </div>
      </header>
    </>
  );
}
