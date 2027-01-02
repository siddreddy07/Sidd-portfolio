import { MotionConfig } from "motion/react";
import Doing from "../components/about/Doing";
import Hello from "../components/about/Hello";
import Layers from "../components/about/Layers";
import Opening from "../components/about/Opening";
import Path from "../components/about/Path";
import { aboutMeta } from "../lib/seo";
import { useSeo } from "../lib/useSeo";

export default function About() {
  useSeo(aboutMeta());
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-[1000px] space-y-10 overflow-x-clip px-5 pt-5 md:space-y-16 md:px-6 md:pt-10">
        <Opening />
        <Doing />
        <Layers />
        <Path />
        <Hello />
      </div>
    </MotionConfig>
  );
}
