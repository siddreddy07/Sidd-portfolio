import { Link } from "react-router";
import { featuredProjects, projects } from "../../data";
import Showcase from "../projects/Showcase";
import { useWide } from "../projects/useWide";
import SectionTag from "../ui/SectionTag";
import Row from "./work/Row";

export default function SelectedWork() {
  // Desktop gets the wide rows; anything narrower gets the showcase.
  const wide = useWide();
  return (
    <section id="work" aria-label="Projects" className="py-6 md:py-8">
      <div className="mx-auto max-w-[1200px] px-5 md:px-6">
        <h2 className="sr-only">Projects</h2>
        <SectionTag label="Projects" />
        {wide ? (
          <div className="space-y-24">
            {featuredProjects.map((p) => (
              <Row key={p.slug} project={p} />
            ))}
          </div>
        ) : (
          <Showcase projects={featuredProjects} per={2} />
        )}
        <Link
          to="/projects"
          className="group mt-4 inline-flex min-h-10 lg:mt-10 lg:min-h-11 items-center gap-2 rounded-full bg-surface-studio px-5 text-sm font-medium transition-[scale,opacity] duration-150 hover:opacity-80 active:scale-[0.97]"
        >
          All {projects.length} projects <span aria-hidden className="transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </section>
  );
}
