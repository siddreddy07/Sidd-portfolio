import { useRef, useState } from "react";
import { Link } from "react-router";
import { FiArrowRight } from "react-icons/fi";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Headline from "./Headline";
import { JOBS, SCENES, type Scene } from "./scenes";

// The headline plus the jobs it can be handed. Picking the same job again, or pressing Escape, puts it back.
export default function Job() {
  const [scene, setScene] = useState<Scene>("rest");
  const [preview, setPreview] = useState<Scene | null>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLUListElement>(null);
  const { say, caption, project } = SCENES[scene];
  const active: Scene = scene === "yes" || scene === "no" ? "ask" : scene;

  // Once the sentence has landed, the requests hop in one after another: they are the next thing to do.
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(list.current!.children, {
        y: 14,
        autoAlpha: 0,
        duration: 0.55,
        delay: 0.7,
        stagger: 0.12,
        ease: "back.out(2.4)",
        clearProps: "transform,opacity,visibility",
      });
    },
    { scope: list },
  );

  // Yes and No disappear once pressed, so focus goes back to the job that asked.
  const answer = (next: Scene) => {
    setScene(next);
    chips.current[2]?.focus({ preventScroll: true });
  };

  // Focus may be on Yes or No, which is about to go inert, so it moves to the job first. Focusing a job
  // previews it; that is cleared so it can't fight the letters flying home.
  const putBack = () => {
    if (scene === "rest") return;
    chips.current[JOBS.findIndex((j) => j.scene === active)]?.focus({ preventScroll: true });
    setPreview(null);
    setScene("rest");
  };

  return (
    <div className="flex w-full flex-col items-center" onKeyDown={(e) => e.key === "Escape" && putBack()}>
      {/* The heading stays one fixed sentence for search and screen readers; results are announced below. */}
      <h2 className="sr-only">{SCENES.rest.say}</h2>
      <div className="font-display text-[clamp(2.25rem,min(13vw,12svh),5rem)] leading-[1.05] text-text-primary select-none">
        <Headline scene={scene} preview={preview} onGo={answer} />
      </div>
      <p aria-live="polite" className="sr-only">
        {scene === "rest" ? "" : say}
      </p>

      {/* The chips are the proof of the line above. */}
      <p className="mt-4 text-xs text-text-secondary sm:mt-5">See it for yourself:</p>
      <ul ref={list} aria-label="Give the sentence a job" className="mt-2 flex flex-wrap justify-center gap-2">
        {JOBS.map((job, i) => (
          <li key={job.scene}>
            <button
              ref={(el) => void (chips.current[i] = el)}
              type="button"
              aria-pressed={active === job.scene}
              title={job.hint}
              onClick={() => {
                setPreview(null);
                setScene(active === job.scene ? "rest" : job.scene);
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(job.scene)}
              onPointerLeave={() => setPreview(null)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPreview(job.scene)}
              onBlur={() => setPreview(null)}
              className="min-h-11 cursor-pointer rounded-full border border-text-secondary/50 bg-surface-studio px-4 text-sm font-medium text-text-primary shadow-[0_2px_0_var(--border)] transition-[color,background-color,border-color,translate,scale,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-text-primary hover:shadow-[0_5px_0_var(--border)] active:translate-y-0 active:scale-95 active:shadow-none aria-pressed:border-text-primary aria-pressed:bg-text-primary aria-pressed:text-bg-studio"
            >
              “{job.text}”
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-3 min-h-10 max-w-sm text-balance text-[13px] leading-5 text-text-secondary sm:max-w-xl">{caption}</p>
      {/* The project behind the result. The row keeps its height while empty so nothing below moves. */}
      <div className="mt-1 flex h-10 items-center justify-center">
        {project && (
          <Link
            to={`/projects/${project.slug}`}
            aria-label={`See the ${project.name} project`}
            className="group flex h-10 items-center gap-2 rounded-full border border-text-secondary/50 bg-surface-studio pl-2 pr-3 text-sm font-semibold text-text-primary transition-colors duration-200 hover:border-text-primary"
          >
            {project.icon ? (
              <img src={project.icon} alt="" width={24} height={24} className="size-6 rounded-md" />
            ) : (
              <span aria-hidden className="grid size-6 place-items-center rounded-md bg-text-primary text-xs font-bold text-bg-studio">
                {project.name[0]}
              </span>
            )}
            {project.name}
            <FiArrowRight size={15} aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
