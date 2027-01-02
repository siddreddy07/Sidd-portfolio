import { useEffect, useState } from "react";
import { experience, projects } from "../data";
import { PROFILE } from "../data/profile";
import { stack } from "../data/stack";

export interface ResumeEntry {
  name: string;
  when: string;
  role: string;
  points: string[];
}
export interface ResumeData {
  name: string;
  headline: string;
  summary: string;
  experience: ResumeEntry[];
  projects: { name: string; about: string; points: string[] }[];
  skills: { group: string; items: string[] }[];
  education: ResumeEntry[];
}

const entry = (e: (typeof experience)[number]): ResumeEntry => ({
  name: (PROFILE.companyNames as Record<string, string>)[e.company] ?? e.company,
  when: e.years,
  role: e.role,
  points: e.bullets,
});

// Shown at once, and kept if the PDF can't be read.
const FALLBACK: ResumeData = {
  name: "N Siddharth Reddy",
  headline: "Full Stack Developer | Generative AI & Agentic AI | Node.js, React, TypeScript",
  summary: PROFILE.summary,
  experience: experience.filter((e) => e.type !== "EDUCATION").map(entry),
  projects: projects.map((p) => ({ name: p.name, about: p.descriptor ?? "", points: [p.desc] })),
  skills: stack,
  education: experience.filter((e) => e.type === "EDUCATION").map(entry),
};

/** The resume as the Drive PDF has it today (api/resume.ts). */
export function useResume(): ResumeData {
  const [data, setData] = useState(FALLBACK);
  useEffect(() => {
    let live = true;
    fetch("/api/resume")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: ResumeData) => live && setData(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return data;
}
