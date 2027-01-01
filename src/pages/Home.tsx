import { homeMeta } from "../lib/seo";
import { useSeo } from "../lib/useSeo";
import Hero from "../components/home/Hero";
import About from "../components/home/About";
import SelectedWork from "../components/home/SelectedWork";
import GitHubActivity from "../components/home/GitHubActivity";
import ExperienceList from "../components/home/ExperienceList";
import Stack from "../components/home/Stack";
import Contact from "../components/home/Contact";
import Footer from "../components/layout/Footer";

export default function Home() {
  useSeo(homeMeta());
  return (
    <>
      <Hero />
      <About />
      <SelectedWork />
      <GitHubActivity />
      <ExperienceList />
      <Stack />
      <Contact />
      <Footer />
    </>
  );
}
