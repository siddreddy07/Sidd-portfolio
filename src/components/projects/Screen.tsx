import { useState } from "react";
import type { Project } from "../../types";
import { videoFor } from "../../lib/media";
import { stillOf } from "./art";

/** The screenshot itself, with the demo laid over it while it plays. */
export default function Screen({ project: p, playing = false, eager = false }: { project: Project; playing?: boolean; eager?: boolean }) {
  const still = stillOf(p);
  const video = playing ? videoFor(p) : null;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <span className="relative block size-full overflow-hidden rounded-[inherit] bg-surface-studio">
      {still && !failed ? (
        <img
          src={still}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover object-top"
        />
      ) : (
        // No picture exists: the name stands in for it.
        <span className="absolute inset-0 grid place-items-center px-4 text-center text-2xl font-medium tracking-tight">{p.name}</span>
      )}
      {video && (
        <video
          src={video}
          autoPlay
          muted
          loop
          playsInline
          onPlaying={() => setReady(true)}
          onEmptied={() => setReady(false)}
          className={`absolute inset-0 size-full object-cover object-top transition-opacity duration-200 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </span>
  );
}
