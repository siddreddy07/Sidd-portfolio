import { Link } from "react-router";
import { SITE } from "../../config/site";
import { PROFILE } from "../../data/profile";
import Section from "../ui/Section";

// The profile, written from the resume: how I work, then what three of the projects actually do. Every line is
// something a project already does; no adjectives standing in for facts.
const work = [
  {
    name: "BolBhai",
    slug: "bolbhai",
    does: "A shopkeeper says “1 kg atta, 5 litre Surf Excel”. The bill is made and the stock goes down.",
  },
  {
    name: "BSDK",
    slug: "bsdk",
    does: "A visitor asks a website a question. The answer comes from that site’s own pages and documents.",
  },
  {
    name: "Mew-Claw",
    slug: "mew-claw",
    does: "I message it on Telegram and it works on my computer. Anything risky waits for my yes.",
  },
];

export default function About() {
  return (
    <Section id="about" label="About" title="About me">
      <p className="font-display text-[1.6rem] leading-[1.3] text-text-primary sm:text-[2.1rem]">
        I build products by myself, from the screen you tap down to the database. Lately they have AI inside that does a
        real job, so it has to get that job right.
      </p>

      <ul className="mt-8 border-t border-border-studio">
        {work.map((w) => (
          <li key={w.slug} className="border-b border-border-studio">
            <Link to={`/projects/${w.slug}`} className="group grid gap-1 py-4 sm:grid-cols-[8rem_1fr_auto] sm:items-baseline sm:gap-4">
              <span className="text-sm font-semibold text-text-primary">{w.name}</span>
              <span className="text-base leading-relaxed text-text-secondary transition-colors group-hover:text-text-primary">{w.does}</span>
              <span aria-hidden className="hidden text-text-secondary transition-transform group-hover:translate-x-1 sm:block">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm leading-relaxed text-text-secondary">
        Mostly Node.js, React and Next.js on PostgreSQL and MongoDB. {PROFILE.education.degree}, Andhra University, 2025.{" "}
        {SITE.availability}.
      </p>
      <a
        href={SITE.resume}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-album px-5 text-sm font-bold text-on-album transition-[filter,translate] hover:-translate-y-px hover:brightness-110"
      >
        Read my resume <span aria-hidden>↗</span>
      </a>
    </Section>
  );
}
