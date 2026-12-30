import { useEffect, useRef } from "react";
import { useTheme } from "../../lib/theme";
import type { Ctx } from "./paint";
import { useDrift } from "./useDrift";
import "./scenery.css";

export interface Frame {
  w: number;
  h: number;
  night: boolean; // the dark theme
  small: boolean; // phone-sized screen
}

export interface Layer {
  paint: (ctx: Ctx, frame: Frame) => void;
  y: number; // share of the scroll this layer lags by (negative moves against it)
  x?: number; // pixels it leans away from the pointer
  drift?: boolean; // clouds: also sway slowly on their own
}

const BLEED = 40;

function Painted({ layer }: { layer: Layer }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = ref.current!;
    let last = "";
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const key = `${w}x${h}`;
      if (!w || !h || key === last) return;
      last = key;
      // Paintings are soft, so a lower pixel ratio is enough and saves memory.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layer.paint(ctx, { w, h, night: theme === "dark", small: window.innerWidth < 640 });
    };
    const resize = new ResizeObserver(draw);
    resize.observe(canvas);
    draw();
    return () => resize.disconnect();
  }, [layer, theme]);

  return <canvas ref={ref} className="block size-full" />;
}

/** Fills its positioned parent. `from` is where the layers rest: the page top, or the box bottom at screen bottom. */
export default function Scenery({ layers, from }: { layers: Layer[]; from: "top" | "end" }) {
  const root = useRef<HTMLDivElement>(null);
  useDrift(root, from);

  return (
    <div ref={root} aria-hidden className="scenery pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {layers.map((layer, i) => (
        <div key={i} data-y={layer.y} data-x={layer.x ?? 0} className="absolute inset-y-0 will-change-transform" style={{ left: -BLEED, right: -BLEED }}>
          <div className={layer.drift ? "scenery-drift size-full" : "size-full"}>
            <Painted layer={layer} />
          </div>
        </div>
      ))}
    </div>
  );
}
