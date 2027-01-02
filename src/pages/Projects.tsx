import { projectsMeta } from "../lib/seo";
import { useSeo } from "../lib/useSeo";
import ProjectGrid from "../components/projects/ProjectGrid";
import { useArrival } from "../components/projects/arrive";

export default function Projects() {
  useSeo(projectsMeta());
  const page = useArrival<HTMLElement>();
  return (
    <section ref={page} className="mx-auto max-w-[1200px] px-5 pb-6 pt-3 md:px-6 lg:pb-10 lg:pt-14">
      <h1 data-enter className="text-[clamp(2.25rem,6vw,3.5rem)] font-medium leading-none tracking-[-0.035em]">Projects</h1>
      <p data-enter className="mt-2 max-w-md text-pretty text-sm lg:mt-4 lg:text-base leading-relaxed text-text-secondary">
        Things I've built, newest ones first. Open any of them, try it, or read the code.
      </p>
      <div className="mt-4 lg:mt-8">
        <ProjectGrid />
      </div>
    </section>
  );
}
