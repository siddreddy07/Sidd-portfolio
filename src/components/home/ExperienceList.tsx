import Section from "../ui/Section";
import RouteMap from "./experience/RouteMap";

export default function ExperienceList() {
  // The heading lives inside RouteMap, so that it stays on screen with the map while the plane flies.
  return (
    <Section id="experience" label="Experience" reveal={false}>
      <RouteMap />
    </Section>
  );
}
