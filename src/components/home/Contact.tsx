import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { FiArrowUpRight, FiCheck, FiCopy, FiFileText, FiMail } from "react-icons/fi";
import { FaLinkedinIn } from "react-icons/fa";
import { SiGithub, SiX } from "react-icons/si";
import { SITE } from "../../config/site";
import { PROFILE } from "../../data/profile";
import { useWide } from "../projects/useWide";
import Footer from "../layout/Footer";
import SectionTag from "../ui/SectionTag";

const links = [
  { label: "LinkedIn", note: "n-siddharth-reddy", href: SITE.linkedin, Icon: FaLinkedinIn },
  { label: "GitHub", note: "siddreddy07", href: SITE.github, Icon: SiGithub },
  { label: "X", note: "siddreddy007", href: SITE.x, Icon: SiX },
  { label: "Resume", note: "Read or download", href: "/resume", Icon: FiFileText },
];

const ROW = "group flex min-h-12 items-center gap-3 px-1 transition-colors";

const BUTTON = "inline-flex min-h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-xs lg:min-h-12 lg:gap-2 lg:px-6 lg:text-sm font-medium transition-[translate,scale,opacity] duration-150 ease-out hover:opacity-85 active:scale-95 motion-safe:hover:-translate-y-0.5";

// The close of the home page: the ask and the ways to reach me.
export default function Contact() {
  // Desktop keeps its own layout; anything narrower gets the card with the list.
  const wide = useWide();
  const address = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState<"yes" | "selected" | null>(null);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(null), 2400);
    return () => clearTimeout(id);
  }, [copied]);

  // Where the clipboard is closed to the page, the address is selected so it can be copied by hand.
  const select = () => {
    if (address.current) window.getSelection()?.selectAllChildren(address.current);
    setCopied("selected");
  };
  const copy = () => {
    if (!navigator.clipboard) return select();
    navigator.clipboard.writeText(SITE.email).then(() => setCopied("yes"), select);
  };

  return (
    <>
      <section id="contact" aria-label="Contact" className="mx-auto max-w-[1200px] px-5 py-3 md:px-6 lg:py-14">
        <SectionTag label="Contact" />

        {wide ? (
          <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-10">
            <ul className="flex flex-wrap gap-x-5 self-end text-sm font-medium text-text-primary">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} target={href.startsWith("/") ? undefined : "_blank"} rel="noreferrer" className="inline-flex min-h-11 items-center underline decoration-transparent underline-offset-4 transition-[text-decoration-color] hover:decoration-current">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <div>
              <h2 className="max-w-[24ch] text-balance text-[clamp(1.75rem,3.6vw,2.75rem)] font-medium leading-[1.14] tracking-[-0.025em] text-text-primary">
                Have a role, or something you want built? <span className="text-text-secondary/70">I’m open to full-time work. Send me a mail.</span>
              </h2>
              <div className="mt-6 flex flex-wrap gap-2">
                <a href={`mailto:${SITE.email}`} className={`${BUTTON} bg-text-primary text-bg-studio`}>
                  <FiMail aria-hidden /> Send a mail
                </a>
                <button type="button" onClick={copy} className={`${BUTTON} bg-surface-studio text-text-primary`}>
                  {copied === "yes" ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
                  <span ref={address}>{copied === "yes" ? "Copied" : SITE.email}</span>
                </button>
              </div>
              <p role="status" className="sr-only">
                {copied === "yes" ? "Email address copied." : copied === "selected" ? "Email address selected, copy it now." : ""}
              </p>
            </div>
          </div>
        ) : (
        <div className="grid gap-5 rounded-2xl bg-surface-studio p-4 sm:p-6 md:grid-cols-[1.2fr_1fr] md:gap-8">
          <div className="flex flex-col">
            <h2 className="max-w-[20ch] text-balance text-[clamp(1.5rem,3.4vw,2.5rem)] font-medium leading-[1.12] tracking-[-0.025em] text-text-primary">
              Have a role, or something you want built?
            </h2>
            <p className="mt-2 max-w-sm text-pretty text-sm leading-relaxed text-text-secondary lg:text-base">
              I’m open to full-time work. Send me a mail. I’m in {PROFILE.city}, India.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 md:mt-auto md:pt-6">
              <a href={`mailto:${SITE.email}`} className={`${BUTTON} bg-text-primary text-bg-studio`}>
                <FiMail aria-hidden /> Send a mail
              </a>
              <button type="button" onClick={copy} className={`${BUTTON} bg-bg-studio text-text-primary`}>
                {copied === "yes" ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
                {copied === "yes" ? "Copied" : "Copy email"}
              </button>
            </div>
            <span ref={address} className="mt-2 text-xs text-text-secondary [overflow-wrap:anywhere]">
              {SITE.email}
            </span>
            <p role="status" className="sr-only">
              {copied === "yes" ? "Email address copied." : copied === "selected" ? "Email address selected, copy it now." : ""}
            </p>
          </div>

          <ul className="divide-y divide-border-studio border-y border-border-studio">
            {links.map(({ label, note, href, Icon }) => {
              const body = (
                <>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-bg-studio text-text-primary transition-[background-color,color,rotate] duration-200 group-hover:-rotate-12 group-hover:bg-text-primary group-hover:text-bg-studio">
                    <Icon size={14} aria-hidden />
                  </span>
                  <span className="text-sm font-medium text-text-primary">{label}</span>
                  <span className="ml-auto min-w-0 truncate text-xs text-text-secondary">{note}</span>
                  <FiArrowUpRight aria-hidden className="shrink-0 text-text-secondary transition-[translate,color] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-text-primary" />
                </>
              );
              return (
                <li key={label}>
                  {href.startsWith("/") ? (
                    <Link to={href} className={ROW}>
                      {body}
                    </Link>
                  ) : (
                    <a href={href} target="_blank" rel="noreferrer" className={ROW}>
                      {body}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        )}
      </section>
      <Footer />
    </>
  );
}
