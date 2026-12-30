import { useEffect, useState } from "react";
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

// The portrait beside the name. Click to turn it over to the black and white one.
function Portrait() {
  const [flipped, setFlipped] = useState(false);
  const face = "absolute inset-0 size-full rounded-full object-cover [backface-visibility:hidden]";

  return (
    <button
      type="button"
      onClick={() => setFlipped((v) => !v)}
      aria-pressed={flipped}
      aria-label="Black and white photo"
      title="Click to flip"
      className="relative size-12 shrink-0 sm:size-14 cursor-pointer rounded-full [perspective:500px] active:scale-95"
    >
      <span className={`absolute inset-0 transition-transform duration-500 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
        <img src="/DP.jpeg" alt="" width={56} height={56} className={face} />
        <img src="/profile-bw.jpg" alt="" width={56} height={56} className={`${face} [transform:rotateY(180deg)]`} />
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
        className="group relative grid size-10 cursor-pointer place-items-center rounded-lg text-[#1db954] transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-studio active:scale-90 data-[state=open]:bg-surface-studio data-[state=open]:[&>span]:hidden"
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

function Links({ track }: { track: Track | null }) {
  return (
    <ul className="flex justify-center gap-1">
      {links.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target={href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noreferrer"
            aria-label={label}
            className="group relative grid size-10 place-items-center rounded-lg text-text-primary/85 transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-studio hover:text-text-primary"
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
  // Flag on <html> while a real song is playing right now (not the demo, not "last played"); the contact divider shimmers.
  const playing = !!track?.playing && !track.demo;
  useEffect(() => {
    document.documentElement.toggleAttribute("data-spotify-playing", playing);
  }, [playing]);

  return (
    // A full first screen with the intro in its exact middle; the bottom padding offsets the navbar above.
    <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] flex-col justify-center py-4 pb-6 sm:py-6 sm:pb-14">
      <Scenery layers={heroLayers} from="top" />
      <Container className="w-full">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-3">
            <Portrait />
            <p className="text-sm text-text-secondary">Visakhapatnam, India</p>
          </div>

          {/* One introduction in two beats: who (h1), then what (the line in Job, the only part that changes). */}
          <h1 className="mt-3 max-w-[20ch] text-balance font-display text-[clamp(1.5rem,min(7vw,4.6svh),2.25rem)] leading-tight text-text-secondary sm:mt-4 sm:max-w-none">
            I’m <span className="text-text-primary">{SITE.shortName}</span>, a full-stack developer.
          </h1>

          <div className="mt-1 w-full">
            <Job />
          </div>

          <div className="mt-3 sm:mt-4">
            <Links track={track} />
          </div>
        </div>
      </Container>
    </section>
  );
}
