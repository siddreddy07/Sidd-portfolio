import { useRef, useState } from "react";
import { Link } from "react-router";
import { FiArrowRight } from "react-icons/fi";
import Headline from "./Headline";
import { JOBS, SCENES, type Scene } from "./scenes";

// The headline plus the jobs it can be handed. Picking the same job again, or pressing Escape, puts it back.
export default function Job() {
  const [scene, setScene] = useState<Scene>("rest");
  const [preview, setPreview] = useState<Scene | null>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const { say, caption, project } = SCENES[scene];
  const active: Scene = scene === "yes" || scene === "no" ? "ask" : scene;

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
      <div className="font-display text-[clamp(2.25rem,min(12vw,10.5svh),4.5rem)] leading-[1.05] text-text-primary select-none">
        <Headline scene={scene} preview={preview} onGo={answer} />
      </div>
      <p aria-live="polite" className="sr-only">
        {scene === "rest" ? "" : say}
      </p>

      {/* The chips are the proof of the line above. */}
      <ul aria-label="Give the sentence a job" className="mt-4 grid w-full max-w-md grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:max-w-none sm:mt-5 sm:justify-center sm:gap-2">
        {JOBS.map((job, i) => (
          <li key={job.scene} data-intro="chip">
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
              className="h-full min-h-13 w-full cursor-pointer text-balance rounded-2xl border border-text-secondary/50 bg-surface-studio px-2 py-1.5 text-[13px] leading-snug sm:min-h-11 sm:rounded-full sm:px-4 sm:text-sm font-medium text-text-primary shadow-[0_2px_0_var(--border)] transition-[color,background-color,border-color,translate,scale,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-text-primary hover:shadow-[0_5px_0_var(--border)] active:translate-y-0 active:scale-95 active:shadow-none aria-pressed:border-text-primary aria-pressed:bg-text-primary aria-pressed:text-bg-studio"
            >
              “{job.text}”
            </button>
          </li>
        ))}
      </ul>

      {/* What just happened and the project behind it, as one sentence. The height is held so nothing below moves. */}
      <p data-intro="chip" className="mt-3 min-h-10 max-w-sm text-balance text-[13px] leading-5 text-text-secondary sm:max-w-2xl">
        {caption || "Pick one and watch the sentence do it."}
        {project && (
          <>
            {" "}
            <Link
              to={`/projects/${project.slug}`}
              aria-label={`See the ${project.name} project`}
              className="group -my-3 inline-flex items-center gap-1.5 whitespace-nowrap py-3 pl-1 font-semibold text-text-primary"
            >
              {project.icon ? (
                <img src={project.icon} alt="" width={16} height={16} className="size-4 rounded" />
              ) : (
                <span aria-hidden className="grid size-4 place-items-center rounded bg-text-primary text-[10px] font-bold text-bg-studio">
                  {project.name[0]}
                </span>
              )}
              <span className="underline decoration-text-secondary/60 underline-offset-4 group-hover:decoration-text-primary">{project.name}</span>
              <FiArrowRight size={14} aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
