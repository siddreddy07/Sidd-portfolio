import type { ReactNode } from "react";
import { Link } from "react-router";
import Roles from "./hero/Roles";

const logo = "mr-1 inline-block size-[0.95em] align-[-0.12em]";

function Project({ slug, icon, children }: { slug: string; icon?: string; children: ReactNode }) {
  return (
    <Link to={`/projects/${slug}`} className="whitespace-nowrap font-medium text-text-primary underline decoration-text-secondary/40 underline-offset-4 hover:decoration-text-primary">
      {icon && <img src={icon} alt="" width={16} height={16} className={`${logo} rounded-[4px]`} />}
      {children}
    </Link>
  );
}

// A couple of lines in the same columns as the statement above; the About page has the rest.
export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto grid max-w-[1200px] gap-2 px-5 pb-6 md:px-6 lg:grid-cols-[300px_1fr] lg:gap-10">
      <div>
        <h2 id="about-title" className="text-[1.75rem] font-medium leading-none tracking-[-0.03em] text-text-primary md:text-[2.25rem]">
          About
        </h2>
        <Roles />
      </div>
      <div>
        <p className="max-w-[60ch] text-base leading-7 text-text-secondary">
          I build products by myself, like <Project slug="bolbhai" icon="/project-icons/bolbhai.png">BolBhai</Project> and{" "}
          <Project slug="bsdk" icon="/project-icons/bsdk.png">BotSDK</Project>, from the screen you tap down to the database.
        </p>
        <Link to="/about" className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-text-primary">
          More about me <span aria-hidden className="transition-transform duration-200 motion-safe:group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </section>
  );
}
