import type { ReactNode } from "react";
import SectionTag from "../../ui/SectionTag";

export const PILL = "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium lg:min-h-11 lg:gap-2 lg:px-5 lg:text-sm transition-[scale,opacity] duration-150 hover:opacity-85 active:scale-[0.97]";
export const PILL_PRIMARY = `${PILL} bg-text-primary text-bg-studio`;
export const PILL_QUIET = `${PILL} bg-surface-studio text-text-primary`;

// The page's row: a small text column that stays put on the left, the content on the right.
export default function Row({ id, label, title, intro, children }: { id: string; label: string; title: ReactNode; intro: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-label={label} className="mx-auto max-w-[1200px] px-5 py-3 md:px-6 lg:py-14">
      <SectionTag label={label} />
      <div className="grid gap-3 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-satoshi text-[1.0625rem] font-medium leading-tight tracking-[-0.02em] text-text-primary lg:text-[1.5rem]">{title}</h2>
          <div className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-text-secondary max-lg:[&>p]:hidden lg:mt-3">{intro}</div>
        </div>
        <div className="min-w-0">
          {children}
        </div>
      </div>
    </section>
  );
}
