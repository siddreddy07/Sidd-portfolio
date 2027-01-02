import { FiArrowUpRight } from "react-icons/fi";
import type { ActionLink } from "../../lib/projectLinks";

// Each link answers in its own way: its colour rises from the foot of the pill, its icon does one small move and an
// arrow slides out to say it leaves the site. A finger gets the colour and the move on press.
const LOOK = {
  live: { fill: "bg-[#15803d]", move: "motion-safe:group-hover/link:rotate-[200deg] motion-safe:group-active/link:rotate-[200deg]" },
  github: { fill: "bg-[#24292f]", move: "motion-safe:group-hover/link:-rotate-12 motion-safe:group-hover/link:scale-125 motion-safe:group-active/link:scale-125" },
  npm: { fill: "bg-[#c12127]", move: "motion-safe:group-hover/link:-translate-y-0.5 motion-safe:group-hover/link:scale-125 motion-safe:group-active/link:scale-125" },
  other: { fill: "bg-[#24292f]", move: "motion-safe:group-hover/link:scale-125 motion-safe:group-active/link:scale-125" },
} as const;
const NAMES = { live: "Live", github: "GitHub", npm: "npm" } as const;
const SPRING = "ease-[cubic-bezier(0.34,1.56,0.64,1)]";

export default function LinkPill({ link, project }: { link: ActionLink; project: string }) {
  const { fill, move } = LOOK[link.kind];
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${project}: ${link.label}`}
      className={`group/link relative z-10 inline-flex size-8 items-center justify-center overflow-hidden rounded-full bg-bg-studio font-medium lg:size-auto lg:min-h-11 lg:justify-start lg:px-4 lg:text-sm transition-[color,translate,scale] duration-200 ease-out hover:text-white focus-visible:text-white active:scale-[0.93] active:text-white motion-safe:[@media(hover:hover)]:hover:-translate-y-0.5`}
    >
      <span
        aria-hidden
        className={`absolute inset-0 translate-y-full rounded-full transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/link:translate-y-0 group-focus-visible/link:translate-y-0 group-active/link:translate-y-0 motion-reduce:transition-none ${fill}`}
      />
      <span className="relative inline-flex items-center gap-1.5">
        <link.Icon size={15} aria-hidden className={`transition-transform duration-500 ${SPRING} ${move}`} />
        <span className="max-lg:hidden">{link.kind === "other" ? link.label : NAMES[link.kind]}</span>
      </span>
      <span
        aria-hidden
        className="relative grid w-0 max-lg:hidden -translate-x-1 place-items-center overflow-hidden opacity-0 transition-[width,opacity,translate,margin] duration-300 ease-out [@media(hover:hover)]:group-hover/link:ml-1 [@media(hover:hover)]:group-hover/link:w-3.5 [@media(hover:hover)]:group-hover/link:translate-x-0 [@media(hover:hover)]:group-hover/link:opacity-100"
      >
        <FiArrowUpRight size={14} />
      </span>
    </a>
  );
}
