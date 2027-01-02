import { useState } from "react";
import { FaLinkedinIn } from "react-icons/fa";
import { FiMail } from "react-icons/fi";
import { SiGithub, SiX } from "react-icons/si";
import { SITE } from "../../config/site";
import Scenery from "../art/Scenery";
import { heroLayers } from "../art/heroLayers";
import LocalTime from "./hero/LocalTime";
import "./hero/hero.css";

const links = [
  { label: "GitHub", href: SITE.github, Icon: SiGithub },
  { label: "LinkedIn", href: SITE.linkedin, Icon: FaLinkedinIn },
  { label: "X", href: SITE.x, Icon: SiX },
  { label: "Email", href: `mailto:${SITE.email}`, Icon: FiMail },
];

// A small fade and rise as the first screen arrives. CSS only; nothing moves with reduced motion.
const enter = "transition-[opacity,translate] duration-500 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none";

// Click to turn the photo over to the black and white one.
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
      className="size-28 cursor-pointer rounded-[1.25rem] bg-bg-studio p-1 shadow-lg [perspective:700px] transition-[rotate,scale] duration-300 ease-out active:scale-95 motion-safe:hover:-rotate-3 lg:size-44"
    >
      <span className={`relative block size-full transition-transform duration-500 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
        <img src="/DP.jpeg" alt="" width={176} height={176} className={face} />
        <img src="/profile-bw.jpg" alt="" width={176} height={176} loading="lazy" className={`${face} [transform:rotateY(180deg)]`} />
      </span>
    </button>
  );
}

export default function Hero() {
  return (
    // The statement starts where the tile columns below start; the links sit in the text column.
    <section id="top" className="mx-auto grid max-w-[1200px] gap-4 px-5 pb-6 pt-1 lg:gap-6 lg:pt-3 md:px-6 lg:grid-cols-[300px_1fr] lg:gap-x-10 lg:pb-12">
      {/* The painted banner: the bay at Vizag, with the time there. */}
      <div className={`hero-frame relative isolate h-32 overflow-hidden rounded-2xl border border-border-studio sm:h-48 lg:col-span-2 lg:h-60 ${enter}`}>
        <div className="absolute inset-0">
          <Scenery layers={heroLayers} from="top" />
        </div>
        <LocalTime />
      </div>

      {/* Below lg the photo is a pill beside the words; from lg it overlaps the banner instead. */}
      <div className={`flex items-center gap-3 lg:col-start-2 lg:row-start-2 lg:block ${enter}`}>
        <h1 className="min-w-0 flex-1 max-w-[26ch] text-balance text-[clamp(1.75rem,3.6vw,2.75rem)] font-medium leading-[1.14] tracking-[-0.025em] text-text-primary">
          I’m Siddharth Reddy.{" "}
          <span className="text-text-secondary/70">I build AI that does the work.</span>
        </h1>
        <img src="/DP.jpeg" alt="Siddharth Reddy" width={80} height={128} className="h-28 w-[4.5rem] shrink-0 rounded-full border-4 border-surface-studio object-cover shadow-lg sm:h-36 sm:w-24 lg:hidden" />
      </div>

      <div className={`relative z-10 flex flex-col gap-5 delay-100 lg:col-start-1 lg:row-start-2 lg:-mt-24 lg:pl-3 ${enter}`}>
      <div className="hidden lg:block">
        <Portrait />
      </div>
      <ul className="flex gap-2">
        {links.map(({ label, href, Icon }) => (
          <li key={label}>
            <a
              href={href}
              target={href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noreferrer"
              aria-label={label}
              title={label}
              className="grid size-9 place-items-center rounded-full bg-text-primary/[0.05] lg:size-10 text-text-primary transition-[background-color,translate,scale] duration-150 hover:-translate-y-0.5 hover:bg-text-primary/10 active:scale-95"
            >
              <Icon size={17} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
