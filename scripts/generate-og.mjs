// Renders public/og.png, the 1200x630 share image used by every page: the home sentence above the footer's big name.
// Uses the Chrome or Edge already on your machine (no extra dependency). Run: node scripts/generate-og.mjs
// Re-run it after changing the photo or the sentence, then commit public/og.png.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FiCode } from "react-icons/fi";
import { SiNodedotjs } from "react-icons/si";

const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public");
const browser =
  process.env.CHROME_PATH ||
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].find(existsSync);
if (!browser) throw new Error("No Chrome/Edge found. Set CHROME_PATH.");

const photo = `data:image/jpeg;base64,${readFileSync(path.join(pub, "DP.jpeg")).toString("base64")}`;
const icon = (I) => renderToStaticMarkup(createElement(I));

// Colours are the dark theme tokens from src/index.css; the name's gradient follows the footer.
const html = `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@700&display=block">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=JetBrains+Mono&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;background:#080808;color:#f0ece4;-webkit-font-smoothing:antialiased}
h1{position:absolute;left:0;width:1200px;top:76px;font:400 70px/1.34 "Instrument Serif",serif;color:#8c867e;text-align:center;white-space:nowrap}
b{font-weight:400;color:#f0ece4}
.face{display:inline-block;width:1.02em;height:1.24em;margin:-.3em .06em 0 .04em;vertical-align:middle;transform:rotate(-4deg);border-radius:.17em;object-fit:cover}
.tile{display:inline-grid;place-items:center;width:.92em;height:.92em;border-radius:.22em;margin:0 .08em;vertical-align:-.1em;color:#fff}
.tile svg{width:.54em;height:.54em}
.name{position:absolute;left:0;width:1200px;top:288px;text-align:center;white-space:nowrap;font:700 300px/1 Satoshi,sans-serif;letter-spacing:-.062em;
 background:linear-gradient(to bottom,#d5d1c8 18%,#8c867e 45%,#6b665e 70%,#252421 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
 -webkit-mask-image:linear-gradient(to bottom,#000 55%,transparent 98%)}
.url{position:absolute;left:0;width:1200px;bottom:30px;text-align:center;font:400 18px "JetBrains Mono",monospace;color:#8c867e}
</style><body>
<h1><b>I&#8217;m Siddharth</b> <img class="face" src="${photo}">, a <b>full-stack developer</b><span class="tile" style="background:#8250df;transform:rotate(8deg)">${icon(FiCode)}</span> who<br>likes <b>backend</b> <span class="tile" style="background:#3f9142;transform:rotate(-8deg)">${icon(SiNodedotjs)}</span> work most.</h1>
<div class="name">Siddharth</div>
<div class="url">siddharth-reddy.cv</div>
</body>`;

const tmp = path.join(tmpdir(), "og.html");
writeFileSync(tmp, html);
execFileSync(
  browser,
  ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1200,630", "--virtual-time-budget=10000", `--screenshot=${path.join(pub, "og.png")}`, pathToFileURL(tmp).href],
  { stdio: "ignore" },
);
rmSync(tmp, { force: true });
console.log("wrote public/og.png");
