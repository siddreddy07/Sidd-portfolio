import type { ReactNode } from "react";
import Container from "./Container";
import Reveal from "./Reveal";

export default function Section({
  id,
  label,
  title,
  action,
  reveal = true,
  compact = false,
  children,
}: {
  id?: string;
  /** Names the section for screen readers. */
  label: string;
  /** A string, or an animated node such as <TextAnimate as="span">. */
  title?: ReactNode;
  /** Small control shown on the title's line, at the right edge (e.g. a view switch). */
  action?: ReactNode;
  /** Set false when the section animates its own parts. */
  reveal?: boolean;
  /** Less space around the content, for a section that has to fit on one screen. */
  compact?: boolean;
  children: ReactNode;
}) {
  const Wrap = reveal ? Reveal : "div";
  return (
    <section id={id} aria-label={label} className={`relative border-t border-border-studio ${compact ? "py-8 md:py-10" : "py-16 md:py-24"}`}>
      <Container>
        <Wrap>
          {title && (
            <div className="flex w-full items-center justify-between gap-4">
              <h2 className="max-w-3xl font-display text-[1.75rem] leading-[1.1] sm:text-4xl md:text-5xl">{title}</h2>
              {action && <div className="shrink-0">{action}</div>}
            </div>
          )}
          <div className={title ? (compact ? "mt-4" : "mt-8 md:mt-10") : ""}>{children}</div>
        </Wrap>
      </Container>
    </section>
  );
}
