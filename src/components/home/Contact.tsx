import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SITE } from "../../config/site";
import Section from "../ui/Section";
import PaperPlane from "./contact/PaperPlane";
import { fly, REST, TRAIL } from "./contact/flight";
import "./contact/contact.css";

// Press the paper plane and it takes a turn across the screen, then comes home and stays until it is pressed again.

const elsewhere = [
  { label: "Resume", href: SITE.resume },
  { label: "LinkedIn", href: SITE.linkedin },
  { label: "GitHub", href: SITE.github },
  { label: "X", href: SITE.x },
];

const pill = "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm transition-[transform,background-color] active:scale-[0.97]";

export default function Contact() {
  const home = useRef<HTMLDivElement>(null);
  const resting = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const takeOff = useRef<() => void>(() => {});
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(""), 2200);
    return () => clearTimeout(id);
  }, [copied]);

  useEffect(() => {
    const stage = home.current!;
    const body = resting.current!;
    const plane = sky.current!.querySelector<HTMLElement>(".ct-flyer")!;
    const layer = air.current!;
    const trail = Array.from(layer.querySelectorAll<HTMLElement>(":scope > span"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let flight: Animation[] = [];
    let stop = () => {};
    body.style.transform = REST;

    const land = () => {
      stop();
      flight.forEach((animation) => animation.cancel());
      flight = [];
      delete stage.dataset.flying;
      delete sky.current?.dataset.flying;
    };

    takeOff.current = () => {
      if (flight.length || still.matches) return;
      const box = stage.getBoundingClientRect();
      stage.dataset.seen = "";
      plane.style.setProperty("--w", `${body.offsetWidth}px`);
      // The page may scroll under the flight; everything moves with it, so it lands where the plane lives.
      const follow = () => {
        const now = stage.getBoundingClientRect();
        layer.style.transform = `translate(${now.left - box.left}px, ${now.top - box.top}px)`;
      };
      follow();
      const trip = fly(plane, flyer.current!, trail, box.left + box.width / 2, box.top + box.height / 2);
      flight = trip.animations;
      stage.dataset.flying = "";
      sky.current!.dataset.flying = "";
      window.addEventListener("scroll", follow, { passive: true });
      stop = () => window.removeEventListener("scroll", follow);
      trip.done.then(land, () => {}); // rejects when cancelled
    };

    // Nothing moves while the plane's home is off screen; a flight left behind ends at once.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) stage.dataset.inview = "";
        else {
          delete stage.dataset.inview;
          if (flight.length) land();
        }
        if (entry.intersectionRatio >= 0.5) stage.dataset.seen = "";
      },
      { threshold: [0, 0.5] },
    );
    seen.observe(stage);
    still.addEventListener("change", land);
    window.addEventListener("resize", land);

    return () => {
      seen.disconnect();
      still.removeEventListener("change", land);
      window.removeEventListener("resize", land);
      land();
      takeOff.current = () => {};
    };
  }, []);

  const copy = () => {
    const done = (ok: boolean) => setCopied(ok ? "Copied" : "Select it instead");
    if (!navigator.clipboard) return done(false);
    navigator.clipboard.writeText(SITE.email).then(
      () => done(true),
      () => done(false),
    );
  };

  return (
    <Section id="contact" index="06" label="Contact" compact reveal={false}>
      <div className="ct-root pb-6 pt-6 text-center md:pt-8">
        <h2 className="font-display text-[2.75rem] leading-[1.05] sm:text-6xl md:text-7xl">Send it my way.</h2>

        <p className="mt-4 select-all break-all font-mono text-[0.9375rem] text-text-primary sm:text-lg">{SITE.email}</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <a href={`mailto:${SITE.email}`} className={`${pill} bg-accent-lime text-on-accent`}>
            Email me
          </a>
          <button type="button" onClick={copy} className={`${pill} min-w-36 border border-border-studio text-text-primary hover:bg-text-primary/[0.06]`}>
            {copied || "Copy address"}
          </button>
          <span role="status" className="sr-only">
            {copied}
          </span>
        </div>

        <div ref={home} className="ct-stage mt-2">
          <div className="ct-float">
            <PaperPlane bodyRef={resting} />
          </div>
          <button type="button" className="ct-grab motion-reduce:hidden" aria-label="Fly the paper plane" onClick={() => takeOff.current()} />
        </div>

        <p className="mx-auto w-fit rounded-full bg-bg-studio/75 px-4 py-1 text-sm text-text-primary motion-reduce:hidden">Tap the plane. It comes back.</p>

        <ul className="mx-auto mt-6 flex w-fit flex-wrap items-center justify-center gap-x-3 rounded-full bg-bg-studio/75 px-3 text-sm text-text-primary">
          {elsewhere.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 underline-offset-[6px] hover:underline"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {createPortal(
        <div ref={sky} className="ct-sky" aria-hidden>
          <div ref={air} className="ct-air">
            {Array.from({ length: TRAIL }, (_, i) => (
              <span key={i} />
            ))}
            <PaperPlane bodyRef={flyer} className="ct-flyer" />
          </div>
        </div>,
        document.body,
      )}
    </Section>
  );
}
