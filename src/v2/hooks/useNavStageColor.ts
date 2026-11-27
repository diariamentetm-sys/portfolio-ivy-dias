import { useEffect, useState } from "react";
import { releaseNavVeil } from "../motion/navVeil";
import { consumeCameFromZoom } from "../motion/timings";

/**
 * Stage fill after board camera zoom. Drops the handoff veil only after
 * this page already paints the same color (no second yellow open).
 */
export function useNavStageColor(fallback: string) {
  const [color] = useState(() => consumeCameFromZoom() ?? fallback);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      releaseNavVeil(0);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return color;
}
