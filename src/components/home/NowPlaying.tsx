import { AnimatePresence, motion } from "motion/react";
import { SiSpotify } from "react-icons/si";
import type { CSSProperties } from "react";
import { timeAgo, useAlbumColors, type Track } from "../../lib/spotify";

function Equalizer() {
  return (
    <span className="flex h-2.5 items-end gap-0.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="eq-bar w-0.5 rounded-full bg-[#1db954]" style={{ animationDelay: `${i * -0.25}s` }} />
      ))}
    </span>
  );
}

// Compact Spotify card: album art, what's playing (or when it last played), on glass tinted with the cover's colours.
export default function NowPlaying({ track, className = "" }: { track: Track | null; className?: string }) {
  const colors = useAlbumColors(track?.image ?? null);
  const tint = colors ? ({ "--album-a": colors.a, "--album-b": colors.b } as CSSProperties) : undefined;

  return (
    <AnimatePresence mode="wait">
      {track && (
        <motion.a
          key={track.url}
          href={track.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`${track.playing ? "Now playing" : "Last played"} on Spotify: ${track.title} by ${track.artist}`}
          initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          style={tint}
          className={`liquid-glass group relative flex w-full max-w-60 items-center gap-2.5 overflow-hidden rounded-2xl p-1.5 pr-3 hover:-translate-y-0.5 ${className}`}
        >
          <span aria-hidden className="liquid-glass-sheen pointer-events-none absolute inset-0 rounded-[inherit]" />

          <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-border-studio shadow-sm">
            {track.image ? (
              <img src={track.image} alt="" crossOrigin="anonymous" width={40} height={40} className="size-full object-cover transition-transform duration-500 group-hover:scale-110" />
            ) : (
              <SiSpotify className="m-auto size-full p-2.5 text-text-secondary" aria-hidden />
            )}
          </div>

          <div className="relative min-w-0 flex-1 text-left">
            <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-text-secondary">
              <SiSpotify size={10} className="shrink-0 text-[#1db954]" aria-hidden />
              {track.playing ? (
                <>
                  Now playing <Equalizer />
                </>
              ) : (
                <>Last played{track.playedAt && <> · {timeAgo(track.playedAt)}</>}</>
              )}
            </p>
            <p className="mt-0.5 truncate text-[13px] font-medium leading-tight text-text-primary">{track.title}</p>
            <p className="truncate text-[11px] leading-tight text-text-secondary">{track.artist}</p>
          </div>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
