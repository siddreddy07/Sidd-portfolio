import type { Project } from "../../../types";

// Tall captures of each live site, 720 x 1800. The tiles show different parts of the same capture.
import shipshot from "./shots/shipshot.webp";
import bolbhai from "./shots/bolbhai.webp";
import formly from "./shots/formly.webp";
import bsdk from "./shots/bsdk.webp";

export const SHOT_HEIGHT = 1800;

export interface WorkCopy {
  shot: string;
  /** Two short plain sentences for the text column. */
  about: [string, string];
  /** Where the second picture starts in the capture, in px from its top. */
  detail: number;
  /** What the second picture shows, for screen readers. */
  detailAlt: string;
  /** Label of the projects.json spec shown as the feature line. */
  feature: string;
  /** Keep this side of the demo still when the tile is narrower than the video. */
  stillLeft?: boolean;
}

export const COPY: Record<string, WorkCopy> = {
  shipshot: {
    shot: shipshot,
    about: ["Ask your coding agent to write a post about what you just built.", "It takes pictures of your running app and drafts for X and LinkedIn."],
    detail: 1080,
    detailAlt: "a finished post, ready to copy",
    feature: "Cost",
    stillLeft: true,
  },
  bolbhai: {
    shot: bolbhai,
    about: ["Say what the customer bought and the bill is made for you.", "Stock goes down by itself, and unpaid bills go into the ledger."],
    detail: 615,
    detailAlt: "a bill made by voice",
    feature: "Search",
  },
  formly: {
    shot: formly,
    about: ["A form builder for client work.", "Drag blocks into place, share a link and see where people drop off."],
    detail: 425,
    detailAlt: "a form with colour and corner controls",
    feature: "Sharing",
  },
  bsdk: {
    shot: bsdk,
    about: ["Add an AI chat widget to a website you already have.", "Your API keys stay on your server."],
    detail: 1060,
    detailAlt: "the setup steps",
    feature: "Delivery",
  },
};

/** A still from the project's demo video, when it has one. */
export function videoStill(p: Project): string | null {
  const { type, url } = p.thumbnail;
  if (type !== "video" || !url.includes("/video/upload/")) return null;
  return url.replace("/video/upload/", "/video/upload/so_4,w_800,q_auto,f_jpg/").replace(/\.\w+$/, ".jpg");
}
