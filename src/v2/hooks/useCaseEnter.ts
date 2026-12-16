import { useEffect, useState } from "react";
import { releaseNavVeil } from "../motion/navVeil";
import { consumeCameFromZoom, v2Motion } from "../motion/timings";

/**
 * Case content enter: drop the circle-wipe handoff veil, then fade content in.
 * Re-runs on `slug` — case→case keeps the same route element mounted, so an
 * empty-deps effect would leave the next-case veil stuck over blank content.
 */
export function useCaseEnter(slug: string) {
  const [visible, setVisible] = useState(false);
  const [fromZoom, setFromZoom] = useState(false);

  useEffect(() => {
    const color = consumeCameFromZoom();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setFromZoom(Boolean(color));

    /* Page already paints stageColor — unveil immediately so content isn't blank. */
    const unveil = window.requestAnimationFrame(() => {
      releaseNavVeil(0);
    });

    if (!color || reduced) {
      setVisible(true);
      return () => window.cancelAnimationFrame(unveil);
    }

    setVisible(false);
    const show = window.setTimeout(
      () => setVisible(true),
      v2Motion.contentEnterDelayMs,
    );
    return () => {
      window.cancelAnimationFrame(unveil);
      window.clearTimeout(show);
    };
  }, [slug]);

  return {
    fromZoom,
    style: {
      opacity: visible ? 1 : 0,
      transform: visible ? "none" : "translateY(8px)",
      transition: `opacity ${v2Motion.contentEnterMs}ms ${v2Motion.easeSoft}, transform ${v2Motion.contentEnterMs}ms ${v2Motion.easeSoft}`,
    } as const,
  };
}
