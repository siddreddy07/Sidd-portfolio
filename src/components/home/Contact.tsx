import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FiArrowUpRight } from "react-icons/fi";
import { SITE } from "../../config/site";

gsap.registerPlugin(useGSAP);

// The page ends on the address itself. Its letters rise into place once, then lift
// and take the colour of the playing song wherever the cursor or finger is. Tapping it copies it.

const links = [
  { label: "LinkedIn", href: SITE.linkedin },
  { label: "GitHub", href: SITE.github },
  { label: "X", href: SITE.x },
];

const [user, domain] = SITE.email.split("@");
const REACH = 110; // px around the pointer that the letters answer to

const letters = (text: string) =>
  Array.from(text, (c, i) => (
    <span key={i} data-rise className="inline-block">
      <span data-letter className="inline-block">
        {c}
      </span>
    </span>
  ));

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const address = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState<"yes" | "selected" | null>(null);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(null), 2400);
    return () => clearTimeout(id);
  }, [copied]);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const area = address.current!;
        const rise = gsap.from(root.current!.querySelectorAll("[data-rise]"), {
          yPercent: 125,
          duration: 0.8,
          stagger: 0.022,
          ease: "expo.out",
          paused: true,
        });
        const seen = new IntersectionObserver(
          ([e]) => {
            if (!e.isIntersecting) return;
            rise.play();
            seen.disconnect();
          },
          { threshold: 0.4 },
        );
        seen.observe(area);

        const all = gsap.utils.toArray<HTMLElement>(area.querySelectorAll("[data-letter]"));
        const lift = all.map((el) => gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" }));
        const near = (e: PointerEvent) => {
          all.forEach((el, i) => {
            const box = el.parentElement!.getBoundingClientRect();
            const d = Math.hypot(e.clientX - (box.left + box.width / 2), e.clientY - (box.top + box.height / 2));
            const pull = Math.max(0, 1 - d / REACH) ** 2;
            lift[i](-pull * box.height * 0.2);
            el.style.color = pull > 0.08 ? "var(--color-album)" : "";
          });
        };
        const rest = () => {
          all.forEach((el, i) => {
            lift[i](0);
            el.style.color = "";
          });
        };
        area.addEventListener("pointermove", near);
        area.addEventListener("pointerleave", rest);
        area.addEventListener("pointercancel", rest);
        return () => {
          seen.disconnect();
          area.removeEventListener("pointermove", near);
          area.removeEventListener("pointerleave", rest);
          area.removeEventListener("pointercancel", rest);
        };
      });
    },
    { scope: root },
  );

  // Where the clipboard is closed to the page, the address is selected so it can be copied by hand.
  const select = () => {
    window.getSelection()?.selectAllChildren(address.current!);
    setCopied("selected");
  };
  const copy = () => {
    if (!navigator.clipboard) return select();
    navigator.clipboard.writeText(SITE.email).then(() => setCopied("yes"), select);
  };

  const hint = copied === "yes" ? "Copied. Talk soon." : copied === "selected" ? "Selected, copy it now." : "Tap the address to copy it";

  return (
    <section ref={root} id="contact" aria-label="Contact" className="overflow-x-clip border-t border-border-studio px-4 py-20 text-center md:py-28">
      <h2 className="font-display text-[1.75rem] leading-tight text-text-secondary sm:text-4xl">Write to me</h2>
      <p className="mx-auto mt-3 max-w-md text-pretty text-sm leading-relaxed text-text-secondary sm:text-base">
        I’m open to full-time roles. If you have one, or something you want built, send me a mail.
      </p>

      <button type="button" onClick={copy} aria-label={`Copy email address ${SITE.email}`} className="mx-auto mt-8 block max-w-full cursor-copy touch-pan-y select-text md:mt-10">
        {/* One line where it fits; on a phone it breaks before the @. */}
        <span ref={address} className="block font-display text-[clamp(1.875rem,7.6vw,3.25rem)] leading-[1.15] text-text-primary [clip-path:inset(-40%_-5%_-6%_-5%)]">
          <span className="inline-block whitespace-nowrap">{letters(user)}</span>
          <span className="inline-block whitespace-nowrap">{letters(`@${domain}`)}</span>
        </span>
      </button>
      <p role="status" className="mt-5 font-mono text-xs text-text-secondary">
        {hint}
      </p>

      <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
        <li className="max-sm:w-full">
          <a
            href={SITE.resume}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-album px-5 text-sm font-bold text-on-album transition-[filter,translate] hover:-translate-y-px hover:brightness-110"
          >
            Resume <FiArrowUpRight size={15} aria-hidden />
          </a>
        </li>
        {[...links, { label: "Mail app", href: `mailto:${SITE.email}` }].map(({ label, href }) => (
          <li key={label}>
            <a
              href={href}
              target={href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noreferrer"
              className="inline-flex min-h-11 min-w-8 items-center justify-center text-sm text-text-primary underline decoration-transparent underline-offset-[6px] transition-[text-decoration-color] hover:decoration-[var(--color-album)]"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
