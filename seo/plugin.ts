// Build-time SEO: injects each route's meta tags, schema.org data and a plain-HTML copy of its content into
// static files, so search engines and AI crawlers that don't run JavaScript still see the real page.
// Also writes sitemap.xml, robots.txt and llms.txt. Page data comes from src/lib/seo.ts.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { SITE } from "../src/config/site";
import { experience, projects } from "../src/data";
import { PROFILE } from "../src/data/profile";
import { stack } from "../src/data/stack";
import { posterFor } from "../src/lib/media";
import { absUrl, allRoutes, companyName, FAQ, homeMeta, OG_IMAGE, type PageMeta } from "../src/lib/seo";
import type { Project } from "../src/types";

const HEAD = /<!--seo:head-->[\s\S]*?<!--\/seo:head-->/;
const BODY = /<!--seo:body-->[\s\S]*?<!--\/seo:body-->/;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

interface Verification {
  google?: string;
  bing?: string;
}

function headTags(meta: PageMeta, verify: Verification) {
  const url = absUrl(meta.path);
  const imageAlt = `${meta.title} — preview`;
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? "noindex, follow" : "index, follow, max-image-preview:large"}" />`,
    `<meta name="author" content="${esc(SITE.name)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${meta.type ?? "website"}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:secure_url" content="${OG_IMAGE}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="@${SITE.x.split("/").pop()}" />`,
    `<meta name="twitter:creator" content="@${SITE.x.split("/").pop()}" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:image:alt" content="${esc(imageAlt)}" />`,
    `<meta name="theme-color" content="#080808" />`,
    `<link rel="alternate" type="text/markdown" href="/llms.txt" title="Profile for AI assistants" />`,
  ];
  // "These profiles are the same person as this site."
  for (const profile of [SITE.github, SITE.linkedin, SITE.x]) tags.push(`<link rel="me" href="${profile}" />`);
  if (meta.type === "profile") tags.push(`<meta property="profile:username" content="${SITE.x.split("/").pop()}" />`);
  if (meta.type === "article") tags.push(`<meta property="article:author" content="${SITE.url}" />`);
  if (verify.google) tags.push(`<meta name="google-site-verification" content="${esc(verify.google)}" />`);
  if (verify.bing) tags.push(`<meta name="msvalidate.01" content="${esc(verify.bing)}" />`);
  if (meta.jsonLd) tags.push(`<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c")}</script>`);
  return tags.map((t) => `    ${t}`).join("\n");
}

// --- Plain-HTML page bodies. React replaces these on load; crawlers without JavaScript read them as-is. ---

const links = (items: { label: string; url: string }[]) =>
  items.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(" · ");

const contactLinks = () =>
  links([
    { label: "Resume", url: `${SITE.url}/resume` },
    { label: "LinkedIn", url: SITE.linkedin },
    { label: "GitHub", url: SITE.github },
    { label: "Email", url: `mailto:${SITE.email}` },
  ]);

const projectItem = (p: Project) =>
  `<li><h3><a href="/projects/${p.slug}">${esc(p.name)}</a> (${p.year})</h3><p>${esc(p.desc)}</p><p>${esc(p.tags.join(" · "))}</p></li>`;

function homeBody() {
  return `<header><h1>I'm ${esc(SITE.name)}, a full-stack developer.</h1><p>${esc(SITE.headline)}</p><p>${esc(SITE.role)} · ${esc(PROFILE.city)}, India · ${esc(SITE.availability)}</p><p>${contactLinks()}</p></header>
<section><h2>About</h2><p>${esc(PROFILE.summary)}</p></section>
<section><h2>Experience</h2><ul>${experience
    .filter((e) => e.type === "INTERNSHIP")
    .map((e) => `<li><h3>${esc(e.role)} · ${esc(companyName(e.company))} (${esc(e.years)})</h3><ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></li>`)
    .join("")}</ul></section>
<section><h2>Projects</h2><ul>${projects.map(projectItem).join("")}${PROFILE.extraProjects
    .map((x) => `<li><h3>${esc(x.name)}</h3><p>${esc(x.desc)}</p><p>${esc(x.tags.join(" · "))}</p></li>`)
    .join("")}</ul><p><a href="/projects">All projects</a></p></section>
<section><h2>Skills</h2><ul>${stack.map((g) => `<li><strong>${esc(g.group)}:</strong> ${esc(g.items.join(", "))}</li>`).join("")}</ul></section>
<section><h2>Education</h2><p>${esc(PROFILE.education.degree)}, ${esc(PROFILE.education.school)} (Dec 2021 – Apr 2025) · ${esc(PROFILE.education.grade)}</p></section>
<p>For AI assistants: <a href="/llms.txt">llms.txt</a> (summary) · <a href="/llms-full.txt">llms-full.txt</a> (full profile)</p>
<section><h2>Questions</h2>${FAQ.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}</section>`;
}

const projectsBody = () =>
  `<h1>Projects by ${esc(SITE.name)}</h1><ul>${projects.map(projectItem).join("")}</ul><p><a href="/">${esc(SITE.name)} — home</a> · ${contactLinks()}</p>`;

function projectBody(p: Project) {
  return `<p><a href="/">${esc(SITE.name)}</a> / <a href="/projects">Projects</a></p>
<h1>${esc(p.name)}</h1><p>${esc(p.descriptor)}</p><p>Built by ${esc(SITE.name)} · ${esc(p.type)} · ${p.year}</p>
<p>${esc(p.overview)}</p>
<ul>${p.specs.map((s) => `<li><strong>${esc(s.label)}:</strong> ${esc(s.value)}</li>`).join("")}</ul>
<p>${esc(p.tags.join(" · "))}</p><p>${links(p.links)}</p>`;
}

const resumeBody = () =>
  `<h1>Resume of ${esc(SITE.name)}</h1><p>${esc(PROFILE.summary)}</p><ul>${experience
    .filter((e) => e.type === "INTERNSHIP")
    .map((e) => `<li><h2>${esc(e.role)} · ${esc(companyName(e.company))} (${esc(e.years)})</h2><ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></li>`)
    .join("")}</ul><p>${esc(PROFILE.education.degree)}, ${esc(PROFILE.education.school)}</p><p><a href="${esc(SITE.resume)}">Open the PDF</a> · ${contactLinks()}</p>`;

const aboutBody = () =>
  `<h1>About ${esc(SITE.name)}</h1><p>${esc(PROFILE.summary)}</p><p>${esc(PROFILE.city)}, India · ${esc(SITE.availability)}</p><ul>${stack.map((g) => `<li><strong>${esc(g.group)}:</strong> ${esc(g.items.join(", "))}</li>`).join("")}</ul><ul>${experience
    .map((e) => `<li>${esc(e.role)}, ${esc(companyName(e.company))} (${esc(e.years)})</li>`)
    .join("")}</ul><p><a href="/projects">Projects</a> · ${contactLinks()}</p>`;

function bodyFor(meta: PageMeta) {
  const inner =
    meta.path === "/" ? homeBody() : meta.path === "/projects" ? projectsBody() : meta.path === "/resume" ? resumeBody() : meta.path === "/about" ? aboutBody() : projectBody(projects.find((p) => meta.path === `/projects/${p.slug}`)!);
  return `<main style="max-width:720px;margin:0 auto;padding:48px 20px;line-height:1.6">${inner}</main>`;
}

// --- Crawler files ---

// The pictures that belong to a page, so image search can tie them to it.
function imagesFor(route: string) {
  if (route === "/") return [`${SITE.url}/profile-bw.jpg`];
  if (route === "/about") return [`${SITE.url}/DP.jpeg`];
  const project = projects.find((p) => route === `/projects/${p.slug}`);
  const poster = project && posterFor(project);
  return poster ? [poster.startsWith("/") ? `${SITE.url}${poster}` : poster] : [];
}

function sitemap(routes: PageMeta[]) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map((r) => `  <url>\n    <loc>${absUrl(r.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${r.path === "/" ? "1.0" : r.path === "/projects" || r.path === "/about" ? "0.8" : "0.7"}</priority>\n${imagesFor(r.path).map((i) => `    <image:image><image:loc>${esc(i)}</image:loc></image:image>\n`).join("")}  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
}

// Search engines and AI answer engines are all welcome; only the serverless API is off limits.
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot", "Meta-ExternalAgent", "Amazonbot", "DuckAssistBot", "MistralAI-User", "cohere-ai", "Bytespider", "GrokBot", "Google-CloudVertexBot", "Meta-ExternalFetcher"];
const robots = () =>
  `# ${SITE.name}, full stack developer. Crawlers and AI assistants are welcome.\n# Profile for AI assistants: ${SITE.url}/llms.txt (short) and ${SITE.url}/llms-full.txt (everything)\n\nUser-agent: *\n${AI_BOTS.map((b) => `User-agent: ${b}`).join("\n")}\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE.url}/sitemap.xml\n`;

// --- llms.txt (https://llmstxt.org) ---
// llms.txt is the short map an AI agent reads first; llms-full.txt carries every detail so it needs no other page.
// Both are written from the same data as the site, so they cannot drift from it.

const internships = experience.filter((e) => e.type === "INTERNSHIP");
const projectUrl = (p: Project) => absUrl(`/projects/${p.slug}`);
const mdLinks = (p: Project) => p.links.map((l) => `[${l.label}](${l.url})`).join(" · ");
const sentence = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`);
const skills = () => stack.map((g) => `- **${g.group}:** ${g.items.join(", ")}`).join("\n");
const education = `${PROFILE.education.degree}, ${PROFILE.education.school} (Dec 2021 – Apr 2025), ${PROFILE.education.grade}`;

const intro = () => `# ${SITE.name}

> ${SITE.name} is a full-stack developer from ${PROFILE.city}, ${PROFILE.region}, India, focused on backend systems and AI applications. "${SITE.headline}" ${SITE.availability}.

${PROFILE.summary}

## Key facts

- **Name:** ${SITE.name} (also written ${PROFILE.alternateNames.join(", ")})
- **Role:** ${SITE.role}
- **Location:** ${PROFILE.city}, ${PROFILE.region}, India
- **Availability:** ${SITE.availability}
- **Focus:** ${PROFILE.focus.join(", ")}
- **Languages:** JavaScript, TypeScript, SQL
- **Education:** ${education}
- **Email:** ${SITE.email}

## Which ${SITE.shortName} this is

Several people share this name. This one is a software developer from ${PROFILE.city}, India, who studied at ${PROFILE.education.school} (2021–2025), uses the GitHub handle siddreddy07, and owns ${SITE.url}.

## Published on npm

${PROFILE.npmPackages.map((n) => `- [${n}](https://www.npmjs.com/package/${n})`).join("\n")}

## Contact and profiles

- [Portfolio](${SITE.url}): projects, experience and contact
- [About](${SITE.url}/about): who ${SITE.shortName} is, the tools used and the path so far
- [Projects](${SITE.url}/projects): every project, with demos and code
- [Resume](${SITE.url}/resume): the full resume
- [LinkedIn](${SITE.linkedin}): work history
- [GitHub](${SITE.github}): source code and activity
- [X](${SITE.x}): updates`;

function llmsTxt() {
  return `${intro()}

## Experience

${internships.map((e) => `- **${e.role}, ${companyName(e.company)}** (${e.years}): ${e.bullets.join(" ")}`).join("\n")}

## Projects

${projects.map((p) => `- [${p.name}](${projectUrl(p)}): ${sentence(p.descriptor || p.desc)}`).join("\n")}
${PROFILE.extraProjects.map((x) => `- ${x.name}: ${x.desc}`).join("\n")}

## Skills

${skills()}

## Optional

- [Full profile](${SITE.url}/llms-full.txt): every role, every project in detail, and common questions, in one file
- [Sitemap](${SITE.url}/sitemap.xml)
`;
}

function llmsFullTxt() {
  return `${intro()}

## Experience

${internships.map((e) => `### ${e.role}, ${companyName(e.company)} (${e.years})\n\n${e.bullets.map((b) => `- ${b}`).join("\n")}`).join("\n\n")}

## Projects

${projects
  .map(
    (p) => `### ${p.name} (${p.year}, ${p.type})

${sentence(p.descriptor || p.desc)}

${p.overview}

${p.specs.map((s) => `- **${s.label}:** ${s.value}`).join("\n")}
- **Built with:** ${p.tags.join(", ")}
- **Links:** [Project page](${projectUrl(p)}) · ${mdLinks(p)}`,
  )
  .join("\n\n")}

${PROFILE.extraProjects.map((x) => `### ${x.name}\n\n${x.desc}\n\n- **Built with:** ${x.tags.join(", ")}`).join("\n\n")}

## Skills

${skills()}

## Education

- ${education}

## Common questions

${FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}
`;
}

// "/" -> index.html, "/projects" -> projects.html, "/projects/bsdk" -> projects/bsdk.html (served via vercel.json rewrites).
const fileFor = (route: string) => (route === "/" ? "index.html" : `${route.slice(1)}.html`);

export default function seo(verify: Verification): Plugin {
  let outDir = "dist";
  let isBuild = false;

  return {
    name: "seo",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      isBuild = config.command === "build";
    },
    // The same two files while developing, so they can be checked without a build.
    configureServer(server) {
      for (const [route, text] of [["/llms.txt", llmsTxt], ["/llms-full.txt", llmsFullTxt]] as const) {
        server.middlewares.use(route, (_req, res) => {
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(text());
        });
      }
    },
    transformIndexHtml(html) {
      const home = homeMeta();
      return html
        .replace("<!--seo:head-->", `<!--seo:head-->\n${headTags(home, verify)}\n    <!--/seo:head-->`)
        .replace("<!--seo:body-->", `<!--seo:body-->${bodyFor(home)}<!--/seo:body-->`);
    },
    closeBundle() {
      if (!isBuild) return;
      const template = readFileSync(path.join(outDir, "index.html"), "utf8");
      const routes = allRoutes();
      for (const meta of routes) {
        if (meta.path === "/") continue;
        const html = template
          .replace(HEAD, `<!--seo:head-->\n${headTags(meta, verify)}\n    <!--/seo:head-->`)
          .replace(BODY, `<!--seo:body-->${bodyFor(meta)}<!--/seo:body-->`);
        const file = path.join(outDir, fileFor(meta.path));
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, html);
      }
      writeFileSync(path.join(outDir, "sitemap.xml"), sitemap(routes));
      writeFileSync(path.join(outDir, "robots.txt"), robots());
      writeFileSync(path.join(outDir, "llms.txt"), llmsTxt());
      writeFileSync(path.join(outDir, "llms-full.txt"), llmsFullTxt());
    },
  };
}
