import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  collapseCircleReveal,
  expandCircleReveal,
} from "../motion/circleReveal";
import { releaseNavVeil } from "../motion/navVeil";
import { samePath } from "../motion/samePath";
import {
  markCameFromZoom,
  markExitOrigin,
  v2Motion,
} from "../motion/timings";

/** Official portfolio destinations that release the nav veil themselves. */
function isOfficialHandoffRoute(to: string): boolean {
  const path = to.split(/[?#]/)[0] ?? "";
  const bare = path.replace(/^\/(pt|en)(?=\/|$)/, "") || "/";
  if (bare === "/" || bare === "") return true;
  return /^(about|contact|testimonials|entre-jornadas|cases|postit-)/.test(
    bare.replace(/^\//, ""),
  );
}

type CircleRevealProps = {
  color: string;
  /** Navigate after expand. Omit for exit-only collapse. */
  to?: string;
  origin?: { x: number; y: number };
  mode?: "expand" | "collapse";
  onDone?: () => void;
};

/**
 * @description North Magnetic–style circle wipe for page enter/exit (not Depoimentos).
 */
export function CircleReveal({
  color,
  to,
  origin,
  mode = "expand",
  onDone,
}: CircleRevealProps) {
  const navigate = useNavigate();
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    let cancelled = false;
    const point = {
      x: origin?.x ?? window.innerWidth / 2,
      y: origin?.y ?? window.innerHeight / 2,
    };

    const run = async () => {
      if (mode === "collapse") {
        await collapseCircleReveal({ color, origin: point });
        if (!cancelled) onDoneRef.current?.();
        return;
      }

      markExitOrigin(point);
      await expandCircleReveal({ color, origin: point });
      if (cancelled) return;
      if (to) {
        if (samePath(window.location.pathname, to)) {
          releaseNavVeil(0);
        } else {
          markCameFromZoom(color);
          navigate(to);
          if (!isOfficialHandoffRoute(to)) {
            window.setTimeout(
              () => releaseNavVeil(v2Motion.contentEnterMs),
              60,
            );
          }
        }
      }
      onDoneRef.current?.();
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [color, mode, navigate, origin?.x, origin?.y, to]);

  return null;
}

/** Shared duration helper for callers that sync UI with the wipe. */
export function circleRevealDurationMs(reduced: boolean): number {
  return reduced ? v2Motion.reducedMaxMs : v2Motion.circleRevealMs;
}
