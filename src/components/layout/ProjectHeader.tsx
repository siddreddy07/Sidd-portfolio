import { FiArrowLeft } from "react-icons/fi";
import { LuHouse, LuMail } from "react-icons/lu";
import { Link, useLocation, useNavigate } from "react-router";
import type { Project } from "../../types";
import SectionLink from "../ui/SectionLink";
import ThemeToggle from "../ui/ThemeToggle";

const round =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-surface-studio text-text-primary transition-[scale,opacity] duration-150 ease-out hover:opacity-80 active:scale-95";

/** Header on /projects/:slug: back and the project's name on the left; contact, theme and home on the right. */
export default function ProjectHeader({ project }: { project: Project }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Go back in history when we came from inside the site, otherwise to the archive.
  const goBack = () => (location.key !== "default" ? navigate(-1) : navigate("/projects"));

  return (
    <header className="sticky top-0 z-50 mx-auto max-w-[1200px] px-5 py-3 md:px-6">
      <div className="flex items-center gap-1 sm:gap-2">
        <button type="button" onClick={goBack} aria-label="Go back" title="Back" className={`${round} group`}>
          <FiArrowLeft size={18} aria-hidden className="transition-transform duration-150 ease-out motion-safe:group-hover:-translate-x-0.5" />
        </button>
        <Link to={`/projects/${project.slug}`} className="ml-1 flex min-h-11 min-w-0 flex-1 items-center text-sm font-medium">
          <span className="truncate">{project.name}</span>
        </Link>
        <SectionLink id="contact" className={round}>
          <LuMail size={17} aria-hidden />
          <span className="sr-only">Contact</span>
        </SectionLink>
        <ThemeToggle className="size-11 shrink-0 border-0 bg-surface-studio p-2.5" />
        <Link to="/" aria-label="Home" title="Home" className={round}>
          <LuHouse size={18} aria-hidden />
        </Link>
      </div>
    </header>
  );
}
