import { useEffect, useState } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { FaLinkedinIn } from "react-icons/fa";
import { FiCode, FiMail, FiMapPin, FiRepeat } from "react-icons/fi";
import { SiGithub, SiNodedotjs, SiSpotify, SiX } from "react-icons/si";
import type { IconType } from "react-icons";
import { SITE } from "../../config/site";
import { useAlbumAccent, useAlbumColors, useNowPlaying, type Track } from "../../lib/spotify";
import Container from "../ui/Container";
import Tooltip from "../ui/Tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/shadcn/popover";
import NowPlaying from "./NowPlaying";
import SantaHat from "../season/SantaHat";
import { letItSnow, XMAS } from "../../lib/season";

function useIstTime() {
  const read = () => new Date().toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    setTime(read());
    const id = setInterval(() => setTime(read()), 15_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

// One word of the intro sentence; they surface one after another.
const word: Variants = {
  hidden: { opacity: 0, y: "0.4em", filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

function Words({ children, className }: { children: string; className?: string }) {
  return (
    <>
      {children.split(" ").map((w, i) => (
        <span key={i}>
          <motion.span variants={word} className={`inline-block ${className ?? ""}`}>
            {w}
          </motion.span>{" "}
        </span>
      ))}
    </>
  );
}

// A small coloured tile set into the sentence like a letter. It drops in with a spin and wiggles on hover.
function Tile({ Icon, color, tilt, ink = "#fff" }: { Icon: IconType; color: string; tilt: number; ink?: string }) {
  return (
    <motion.span
      aria-hidden
      variants={{
        hidden: { opacity: 0, scale: 0, rotate: tilt - 120 },
        show: { opacity: 1, scale: 1, rotate: tilt, transition: { type: "spring", stiffness: 260, damping: 15 } },
      }}
      whileHover={{ scale: 1.2, rotate: -tilt, transition: { type: "spring", stiffness: 400, damping: 10 } }}
      className="mx-[0.08em] inline-grid size-[0.92em] place-items-center rounded-[0.22em] align-[-0.1em]"
      style={{ backgroundColor: color, color: ink }}
    >
      <Icon className="size-[0.56em]" />
    </motion.span>
  );
}

// The portrait, set into the first line. Click to turn it over to the black and white one.
function Portrait() {
  const [flipped, setFlipped] = useState(false);
  const face = "absolute inset-0 size-full rounded-[0.18em] object-cover [backface-visibility:hidden]";

  return (
    <motion.button
      type="button"
      onClick={() => {
        setFlipped((v) => !v);
        if (XMAS) letItSnow();
      }}
      aria-pressed={flipped}
      aria-label={flipped ? "Show the current photo" : "Show the black and white photo"}
      title="Click to flip"
      variants={{
        hidden: { opacity: 0, scale: 0.4, rotate: 12 },
        show: { opacity: 1, scale: 1, rotate: -4, transition: { type: "spring", stiffness: 200, damping: 14 } },
      }}
      whileHover={{ rotate: 3, scale: 1.12 }}
      whileTap={{ scale: 0.95 }}
      className="group relative mx-[0.1em] -my-[0.35em] inline-block h-[1.6em] w-[1.3em] align-middle [perspective:500px]"
    >
      <motion.span
        className="absolute inset-0 [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
      >
        <img src="/DP.jpeg" alt="" width={64} height={80} className={face} />
        <img src="/profile-bw.jpg" alt="" width={64} height={80} className={`${face} [transform:rotateY(180deg)]`} />
      </motion.span>
      {XMAS && (
        // Drops onto the photo after it has landed, and wobbles when you point at it.
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -left-[0.38em] -top-[0.42em] w-[1.05em]"
          initial={{ opacity: 0, y: "-0.8em", rotate: -40 }}
          animate={{ opacity: 1, y: 0, rotate: -14 }}
          transition={{ type: "spring", stiffness: 220, damping: 11, delay: 0.9 }}
        >
          <SantaHat className="block w-full origin-bottom group-hover:animate-[hat-wobble_0.6s_ease-in-out]" />
        </motion.span>
      )}
      <span aria-hidden className="absolute -bottom-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-text-primary text-bg-studio">
        <FiRepeat size={10} className="transition-transform duration-300 group-hover:rotate-180" />
      </span>
    </motion.button>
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
            className="group relative grid size-10 place-items-center rounded-lg text-text-secondary transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-studio hover:text-text-primary"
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
  const time = useIstTime();
  const reduce = useReducedMotion();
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
    <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] flex-col justify-center pb-14">
      <Container className="w-full">
        <motion.div className="flex flex-col items-center text-center" initial={reduce ? false : "hidden"} animate="show" transition={{ staggerChildren: 0.08 }}>
          <motion.p variants={item} className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-text-secondary">
            <FiMapPin aria-hidden /> {SITE.location}
            {time && <> · {time} IST</>}
          </motion.p>

          <motion.h1
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: 0.1 } } }}
            className="mt-5 text-balance font-display text-[2.25rem] leading-[1.4] text-text-secondary sm:text-[3.25rem] sm:leading-[1.35]"
          >
            <Words className="text-text-primary">I'm Siddharth</Words>
            <Portrait />
            <Words>, a</Words>
            <Words className="text-text-primary">full-stack</Words>
            {/* Each icon is glued to its word so it never wraps onto a line by itself. */}
            <span className="whitespace-nowrap">
              <motion.span variants={word} className="inline-block text-text-primary">
                developer
              </motion.span>
              <Tile Icon={FiCode} color="#8250df" tilt={8} />
            </span>{" "}
            <Words>who likes</Words>
            <span className="whitespace-nowrap">
              <Words className="text-text-primary">backend</Words>
              <Tile Icon={SiNodedotjs} color="#3f9142" tilt={-8} />
            </span>{" "}
            <Words>work most.</Words>
          </motion.h1>

          <motion.div variants={item} className="mt-6">
            <Links track={track} />
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
