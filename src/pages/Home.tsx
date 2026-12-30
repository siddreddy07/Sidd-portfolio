import { homeMeta } from "../lib/seo";
import { useSeo } from "../lib/useSeo";
import Hero from "../components/home/Hero";
import SelectedWork from "../components/home/SelectedWork";
import GitHubActivity from "../components/home/GitHubActivity";
import ExperienceList from "../components/home/ExperienceList";
import Stack from "../components/home/Stack";
import Contact from "../components/home/Contact";
import Scenery from "../components/art/Scenery";
import { finaleLayers } from "../components/art/finaleLayers";
import Footer from "../components/layout/Footer";

export default function Home() {
  useSeo(homeMeta());
  return (
    <>
      <Hero />
      <SelectedWork />
      <GitHubActivity />
      <ExperienceList />
      <Stack />
      {/* One painted dusk behind both. */}
      <div className="relative isolate">
        <Scenery layers={finaleLayers} from="end" />
        <Contact />
        <Footer scenic />
      </div>
    </>
  );
}
