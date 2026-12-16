import { collapseCircleReveal, type CircleOrigin } from "./circleReveal";
import { isBoardHandoffColor } from "./navPostitZoom";
import { ensureNavVeil } from "./navVeil";
import { consumeExitZoom, markExitZoom } from "./timings";

let running: Promise<void> | null = null;

/**
 * Hand off a full-bleed stage color, then navigate home. Home must call
 * `playQueuedHomeCollapse` so the circle shrinks over the board (open in reverse).
 * Board-gray handoffs are a no-op — veil would blank the same surface for ~1s.
 */
export function queueHomeCollapse(
  color: string,
  origin: CircleOrigin,
): void {
  if (isBoardHandoffColor(color)) return;
  markExitZoom(color, origin);
  ensureNavVeil(color, "1");
}

/**
 * Play the queued collapse once. Safe under React Strict Mode double-mount:
 * a second call reuses the in-flight promise instead of eating the queue.
 */
export function playQueuedHomeCollapse(): Promise<void> | null {
  if (running) return running;

  const exit = consumeExitZoom();
  if (!exit) return null;

  const origin = exit.origin ?? {
    x: window.innerWidth / 2,
    y: Math.min(72, window.innerHeight * 0.12),
  };

  running = collapseCircleReveal({
    color: exit.color,
    origin,
  }).finally(() => {
    running = null;
  });

  return running;
}
