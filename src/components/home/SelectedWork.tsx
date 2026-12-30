import { Link } from "react-router";
import { featuredProjects } from "../../data";
import Section from "../ui/Section";
import { TextAnimate } from "../ui/TextAnimate";
import Grid from "./work/Grid";

export default function SelectedWork() {
  return (
    <Section
      id="work"
      index="02"
      label="Work"
      reveal={false}
      compact
      action={
        <Link to="/projects" aria-label="See all projects" className="group inline-flex min-h-11 items-center gap-2 text-sm text-text-secondary transition-colors hover:text-text-primary">
          All projects <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      }
      title={
        <TextAnimate as="span" by="word" animation="blurInUp" duration={0.4}>
          Things I've made
        </TextAnimate>
      }
    >
      <Grid projects={featuredProjects} />
    </Section>
  );
}
