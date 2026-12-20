// Christmas touches show from 1 December to 6 January and switch themselves off afterwards.
const now = new Date();
export const XMAS = now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);

/** Ask components/season/Flurry for a short snowfall. */
export const letItSnow = () => window.dispatchEvent(new Event("let-it-snow"));
