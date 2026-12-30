import type { Day } from "../../../lib/github";

export const format = (iso: string, options: Intl.DateTimeFormatOptions) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", options);
export const plural = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;

/** Calendar months in the window, in order. The window can start and end part-way through one. */
export function monthsOf(days: Day[]) {
  const months: { key: string; from: number; to: number; total: number; active: number; best: number }[] = [];
  days.forEach((d, i) => {
    const key = d.date.slice(0, 7);
    if (months[months.length - 1]?.key !== key) months.push({ key, from: i, to: i, total: 0, active: 0, best: i });
    const m = months[months.length - 1];
    m.to = i;
    m.total += d.count;
    if (d.count > 0) m.active++;
    if (d.count > days[m.best].count) m.best = i;
  });
  return months;
}
