import type { ReactNode } from "react";
import Container from "./Container";
import Reveal from "./Reveal";
import { XMAS } from "../../lib/season";
import SnowText from "../season/SnowText";

export default function Section({
  id,
  index,
  label,
  title,
  aside,
  action,
  decor,
  reveal = true,
  compact = false,
  dotted = false,
  children,
}: {
  id?: string;
  index: string;
  label: string;
  /** A string, or an animated node such as <TextAnimate as="span">. */
  title?: ReactNode;
  aside?: ReactNode;
  /** Small control shown on the title's line, at the right edge (e.g. a view switch). */
  action?: ReactNode;
  /** Absolutely positioned extras placed against the section itself (e.g. a corner mascot), outside the reveal. */
  decor?: ReactNode;
  /** Set false when the section animates its own parts. */
  reveal?: boolean;
  /** Less space around the content, for a section that has to fit on one screen. */
  compact?: boolean;
  /** Replace the top border with a dashed line in the album colours, with a little more space above it. */
  dotted?: boolean;
  children: ReactNode;
}) {
  const Wrap = reveal ? Reveal : "div";
  // In season, snow lies on the section's name.
  const snowed = (text: ReactNode) => (XMAS ? <SnowText>{text}</SnowText> : text);
  return (
    <section
      id={id}
      // The page already offsets jumps for the navbar; a compact section needs every pixel, so it adds none of its own.
      style={compact ? { scrollMarginTop: 0 } : undefined}
      className={`relative ${compact ? "py-6 md:py-8" : "py-16 md:py-24"} ${dotted ? "mt-6 md:mt-12" : "border-t border-border-studio"}`}
    >
      {dotted && <span aria-hidden className="album-dots pointer-events-none absolute inset-x-0 top-0 h-0.5" />}
      <Container>
        <Wrap>
          <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-text-secondary">
            <span className="text-accent-text">{index}</span>
            <span aria-hidden className="h-px w-8 bg-border-studio" />
            {snowed(label)}
          </p>
          {title && (
            <div className="mt-4 flex flex-col items-start gap-3 text-left">
              <div className="flex w-full items-center justify-between gap-4">
                <h2 className="max-w-3xl font-display text-[1.75rem] leading-[1.1] sm:text-4xl md:text-5xl">{snowed(title)}</h2>
                {action && <div className="shrink-0">{action}</div>}
              </div>
              {aside && <div>{aside}</div>}
            </div>
          )}
          <div className={compact ? "mt-4" : "mt-8 md:mt-12"}>{children}</div>
        </Wrap>
      </Container>
      {decor}
    </section>
  );
}
