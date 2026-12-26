import { useEffect } from "react";
import { releaseNavVeil } from "../motion/navVeil";
import { consumeCameFromZoom, v2Motion } from "../motion/timings";

/** Keep the destination painted throughout the handoff. Only the veil fades. */
export function useCaseEnter(slug: string) {
  useEffect(() => {
    // Defer consumption too, so StrictMode cleanup cannot lose the handoff.
    const frame = window.requestAnimationFrame(() => {
      consumeCameFromZoom();
      // releaseNavVeil respects reduced motion and is a no-op on direct visits.
      releaseNavVeil(v2Motion.contentEnterMs);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [slug]);

  return { style: { opacity: 1 } as const };
}
