import Section from "../ui/Section";
import RouteMap from "./experience/RouteMap";

export default function ExperienceList() {
  return (
    <Section id="experience" index="04" label="Experience" title="Where I've worked" reveal={false}>
      <RouteMap />
    </Section>
  );
}
