import { useState } from "react";
import type { Project } from "../../types";
import { videoFor } from "../../lib/media";
import { stillOf } from "./art";
import { PlayIcon } from "./ui";

/**
 * The project's screenshot first, always. If the project has a demo video, a liquid-glass "Play demo" button sits
 * on the image; the video only loads and plays after it is clicked. No video (or it fails) means no button.
 */
export default function ProjectMedia({ project }: { project: Project }) {
  const poster = stillOf(project);
  const video = videoFor(project);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

  const hasVideo = !!video && !videoFailed;
  const showPoster = !!poster && !posterFailed;
  if (!hasVideo && !showPoster) return null;
  const showVideo = hasVideo && playing;

  return (
    <figure className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-surface-studio">
      {showVideo ? (
        <video
          key={video}
          src={video}
          poster={showPoster ? poster! : undefined}
          autoPlay
          controls
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
          aria-label={`${project.name} demo video`}
          className="absolute inset-0 size-full object-cover object-top"
        />
      ) : (
        <>
          {showPoster && (
            <img
              src={poster!}
              alt={`${project.name} screenshot`}
              decoding="async"
              onError={() => setPosterFailed(true)}
              className="absolute inset-0 size-full object-cover object-top"
            />
          )}
          {hasVideo && (
            <span className="pointer-events-none absolute inset-0 grid place-items-center">
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="glass-clear pointer-events-auto inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full pl-5 pr-6 text-sm font-medium transition-[scale] duration-200 ease-out active:scale-[0.96] motion-safe:[@media(hover:hover)]:hover:scale-110"
              >
                <PlayIcon />
                Play demo
              </button>
            </span>
          )}
        </>
      )}
    </figure>
  );
}
