export const SITE = {
  url: "https://siddharth-reddy.cv",
  name: "N Siddharth Reddy",
  shortName: "Siddharth Reddy",
  role: "Full Stack Developer — Backend & AI Applications",
  headline: "I build AI that does the work.",
  availability: "Open to full-time roles",
  location: "VSKP, India",
  email: "siddharthreddy627@gmail.com",
  github: "https://github.com/siddreddy07",
  linkedin: "https://www.linkedin.com/in/n-siddharth-reddy/",
  x: "https://x.com/siddreddy007",
  resume:
    "https://drive.google.com/file/d/1qlA6tiqI_o7G3VxqU3KrgzLLmO4n5sFQ/view",
} as const;

// Counted per product: BotSDK (published as @bsdk/ui, @bsdk/server, @bsdk/cli, counted once) and dbsmash.
// hooklens-node is also on npm but is not counted, per the owner.
export const NPM_PACKAGE_COUNT = 2;

export const SUPPORT_LINE = "Node.js, Express, MongoDB, PostgreSQL, React.";

// In page order, so the marker in the navbar only ever travels one way as you scroll. `sections` are the home
// sections each link stands for; `to` is another page, or the home section it scrolls to.
export const NAV_LINKS = [
  { label: "Home", to: "/#top", sections: ["top", "about"] },
  { label: "About", to: "/about", sections: [] },
  { label: "Projects", to: "/projects", sections: ["work", "activity"] },
  { label: "Experience", to: "/#experience", sections: ["experience", "stack"] },
  { label: "Contact", to: "/#contact", sections: ["contact"] },
  { label: "Resume", to: "/resume", sections: [] },
] as const;
