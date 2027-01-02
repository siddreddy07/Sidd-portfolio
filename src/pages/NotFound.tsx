import { notFoundMeta } from "../lib/seo";
import { useSeo } from "../lib/useSeo";
import { Link, useLocation } from "react-router";
import { PRIMARY, QUIET } from "../components/projects/ui";

export default function NotFound() {
  const { pathname } = useLocation();
  useSeo(notFoundMeta(pathname));
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-24 md:px-6">
      <p className="text-sm text-text-secondary">404</p>
      <h1 className="mt-3 max-w-xl text-balance text-[clamp(1.75rem,5vw,2.75rem)] font-medium leading-tight tracking-tight">That page doesn't exist.</h1>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link to="/" className={PRIMARY}>
          Back to home
        </Link>
        <Link to="/projects" className={QUIET}>
          Projects
        </Link>
      </div>
    </section>
  );
}
