import { useEffect, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FaLinkedinIn } from "react-icons/fa";
import { FiMail } from "react-icons/fi";
import { SiGithub, SiSpotify, SiX } from "react-icons/si";
import { SITE } from "../../config/site";
import { useAlbumAccent, useAlbumColors, useNowPlaying, type Track } from "../../lib/spotify";
import Container from "../ui/Container";
import Tooltip from "../ui/Tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/shadcn/popover";
import NowPlaying from "./NowPlaying";
import Scenery from "../art/Scenery";
import { heroLayers } from "../art/heroLayers";
import Job from "./hero/Job";
import LocalTime from "./hero/LocalTime";
import { introDone, introPending } from "./hero/intro";
import "./hero/hero.css";

gsap.registerPlugin(useGSAP);

// The portrait, hung over the edge of the painting. Click to turn it over to the black and white one.
function Portrait() {
  const [flipped, setFlipped] = useState(false);
  const face = "absolute inset-0 size-full rounded-2xl object-cover [backface-visibility:hidden]";

  return (
    <button
      type="button"
      onClick={() => setFlipped((v) => !v)}
      aria-pressed={flipped}
      aria-label="Black and white photo"
      title="Click to flip"
      className="relative size-20 shrink-0 cursor-pointer rounded-[1.25rem] bg-bg-studio p-1 shadow-lg [perspective:600px] active:scale-95 sm:size-24"
    >
      <span className={`relative block size-full transition-transform duration-500 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
        <img src="/DP.jpeg" alt="" width={96} height={96} className={face} />
        <img src="/profile-bw.jpg" alt="" width={96} height={96} className={`${face} [transform:rotateY(180deg)]`} />
      </span>
    </button>
  );
}

const links = [
  { label: "GitHub", href: SITE.github, Icon: SiGithub },
  { label: "LinkedIn", href: SITE.linkedin, Icon: FaLinkedinIn },
  { label: "X", href: SITE.x, Icon: SiX },
  { label: "Email", href: `mailto:${SITE.email}`, Icon: FiMail },
];

// Spotify sits at the end of the row; the song card opens in a popover.
function Spotify({ track }: { track: Track }) {
  const label = track.playing ? "Now playing on Spotify" : "Last played on Spotify";
  return (
    <Popover>
      <PopoverTrigger
        aria-label={label}
        className="group relative grid size-10 cursor-pointer place-items-center rounded-lg text-[#1db954] transition-all duration-200 hover:bg-text-primary/10 active:scale-90 data-[state=open]:bg-text-primary/10 data-[state=open]:[&>span]:hidden"
      >
        <SiSpotify size={18} aria-hidden />
        <Tooltip label={track.playing ? "Now playing" : "Last played"} />
      </PopoverTrigger>
      <PopoverContent sideOffset={8} collisionPadding={16} className="w-60 border-0 bg-transparent p-0 shadow-none">
        <NowPlaying track={track} />
      </PopoverContent>
    </Popover>
  );
}

// One dock, so the row reads as a group and stays legible over the painted sea.
function Links({ track }: { track: Track | null }) {
  return (
    <ul className="flex justify-center gap-0.5 rounded-xl border border-text-secondary/25 bg-surface-studio/70 p-1 shadow-sm backdrop-blur-md">
      {links.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target={href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noreferrer"
            aria-label={label}
            className="group relative grid size-10 place-items-center rounded-lg text-text-primary/85 transition-all duration-200 hover:bg-text-primary/10 hover:text-text-primary active:scale-90"
          >
            <Icon size={17} aria-hidden />
            <Tooltip label={label} />
          </a>
        </li>
      ))}
      {track && (
        <li>
          <Spotify track={track} />
        </li>
      )}
    </ul>
  );
}

export default function Hero() {
  const track = useNowPlaying();
  // The graph only takes the album colour for real Spotify data; it stays green on the demo song.
  useAlbumAccent(useAlbumColors(track && !track.demo ? track.image : null));

  // One load sequence for the navbar and the first screen, top to bottom, done in about 1.4s. The headline's own
  // letters are the middle beat (see Headline). Only transform, opacity and clip-path move, and nothing is hidden
  // with visibility, so everything stays clickable.
  useGSAP(() => {
    if (!introPending()) return;
    const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-intro="${name}"]`);
    const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.5 }, onComplete: introDone });
    const rise = (name: string, at: number, vars: gsap.TweenVars = {}) => {
      const els = all(name);
      if (els.length) tl.from(els, { y: 16, opacity: 0, clearProps: "transform,opacity", ...vars }, at);
    };
    rise("nav", 0, { y: -18 });
    // The painting opens from the middle like a pair of shutters while the scene settles back into place.
    tl.fromTo(
      all("banner"),
      { clipPath: "inset(0% 50% 0% 50% round 12px)" },
      { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 0.8, ease: "power3.inOut", clearProps: "clipPath" },
      0.05,
    );
    tl.from(all("scene"), { scale: 1.14, duration: 1.2, ease: "power2.out", clearProps: "transform" }, 0.05);
    rise("portrait", 0.55, { y: 28, scale: 0.85, rotation: -8 });
    rise("name", 0.65, { x: -14, y: 0 });
    rise("chip", 0.8, { stagger: 0.08 });
    rise("links", 0.95);
  });

  return (
    // The first screen: a slim strip of the painting, then who and what. Short enough that About shows beneath it.
    <section id="top" className="relative pb-8 pt-6">
      <Container>
        <div data-intro="banner" className="hero-frame relative isolate h-[7.5rem] overflow-hidden sm:h-44 rounded-xl border border-border-studio">
          <div data-intro="scene" className="absolute inset-0">
            <Scenery layers={heroLayers} from="top" />
          </div>
          <LocalTime />
        </div>

        {/* flow-root keeps the overlap margin inside, so the dock is measured from the foot of the painting. */}
        <div className="relative flow-root">
          <div className="relative z-10 -mt-7 flex w-fit max-w-full items-end gap-3 pl-3 sm:-mt-10 sm:gap-4 sm:pl-6">
            <div data-intro="portrait">
              <Portrait />
            </div>
            {/* Who (h1), then what (the line in Job, the only part that changes). */}
            <h1 data-intro="name" className="min-w-0 pb-0.5">
              <span className="block font-display text-[1.6rem] leading-none text-text-primary sm:text-[1.9rem]">{SITE.shortName}</span>
              <span className="mt-1 block text-[13px] leading-4 text-text-secondary sm:text-sm">Full-stack developer</span>
            </h1>
          </div>

          <div className="mt-4 flex flex-col items-center text-center sm:mt-6">
            <Job />
          </div>

          {/* Beside the name where there is room, after the requests on a phone. */}
          <div data-intro="links" className="relative z-20 mt-3 flex justify-center sm:absolute sm:right-0 sm:top-3 sm:mt-0">
            <Links track={track} />
          </div>
        </div>
      </Container>
    </section>
  );
}
