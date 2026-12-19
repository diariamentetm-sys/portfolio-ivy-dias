import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import { queueHomeCollapse } from "../motion/homeCollapse";
import {
  ensureHomeOriginReturn,
  jumpScrollInstant,
} from "../motion/homeOriginReturn";
import { isBoardHandoffColor } from "../motion/navPostitZoom";
import { releaseNavVeil } from "../motion/navVeil";
import { consumeExitOrigin } from "../motion/timings";

/**
 * Close an internal page: queue a circle collapse, navigate home, home plays it.
 * Board-surface pages skip the wipe — same gray veil reads as a stuck blank.
 */
export function useCircleExit(color: string, homePath = "/") {
  const navigate = useNavigate();
  const lp = useLocalizedPath();
  const [busy, setBusy] = useState(false);

  const exitToHome = useCallback(
    (clickOrigin?: { x: number; y: number }) => {
      if (busy) return;
      setBusy(true);
      const origin = clickOrigin ??
        consumeExitOrigin() ?? {
          x: window.innerWidth / 2,
          y: Math.min(72, window.innerHeight * 0.12),
        };
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches;
      if (reduced || isBoardHandoffColor(color)) {
        releaseNavVeil(0);
        ensureHomeOriginReturn();
        jumpScrollInstant(0);
        navigate(lp(homePath));
        return;
      }
      queueHomeCollapse(color, origin);
      navigate(lp(homePath));
    },
    [busy, color, homePath, lp, navigate],
  );

  return { exitToHome, busy };
}
