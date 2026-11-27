import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { zoomBoardIntoPaper } from "../motion/navVeil";
import { markCameFromZoom, v2Motion } from "../motion/timings";

type ZoomPhase = "seed" | "lift" | "expand";

type PixelZoomProps = {
  color: string;
  /** Navigate after expand (enter). Omit for exit-only collapse. */
  to?: string;
  origin?: { x: number; y: number };
  /** Starting Post-it size in px (matches the source name tile). */
  startSize?: number;
  /** Paper tilt cloned from the source tile. */
  rotate?: number;
  shadow?: string;
  filter?: string;
  /** Live tile — camera zooms into this paper on the board. */
  sourceEl?: HTMLElement | null;
  /**
   * `camera` — Miro zoom into the Post-it on the board (nav).
   * `grow` — twin expands from a point (case stage).
   */
  variant?: "camera" | "grow";
  /** expand = leave; collapse = return to stage */
  mode?: "expand" | "collapse";
  onDone?: () => void;
};

function coverScale(seed: number): number {
  if (typeof window === "undefined") return 80;
  const diagonal = Math.hypot(window.innerWidth, window.innerHeight);
  return Math.max((diagonal / seed) * 1.25, 40);
}

/**
 * Camera into paper: scale the real FigJam board toward the selected sticky.
 */
function runCameraZoom(options: {
  color: string;
  to?: string;
  sourceEl: HTMLElement;
  duration: number;
  navigate: (to: string) => void;
  onDone?: () => void;
}): () => void {
  const { color, to, sourceEl, duration, navigate, onDone } = options;
  const board = document.querySelector<HTMLElement>(".v2-workspace");

  if (!board) {
    if (to) {
      markCameFromZoom(color);
      navigate(to);
    }
    onDone?.();
    return () => undefined;
  }

  let finished = false;

  const stop = zoomBoardIntoPaper({
    color,
    sourceEl,
    boardEl: board,
    durationMs: duration,
    onEntered: () => {
      finished = true;
      if (to) {
        markCameFromZoom(color);
        navigate(to);
      }
      onDone?.();
    },
  });

  return () => {
    if (finished) return;
    stop();
  };
}

/**
 * @description Post-it transition — camera zoom into paper (nav) or grow twin (cases).
 */
export function PixelZoom({
  color,
  to,
  origin,
  startSize = 14,
  rotate = 0,
  shadow,
  filter: paperFilter = "none",
  sourceEl = null,
  variant = "grow",
  mode = "expand",
  onDone,
}: PixelZoomProps) {
  const navigate = useNavigate();
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cameraMs = reduced ? v2Motion.reducedMaxMs : v2Motion.zoomMs;

  const useCamera =
    mode === "expand" && variant === "camera" && Boolean(sourceEl);

  useEffect(() => {
    if (!useCamera || !sourceEl) return undefined;
    return runCameraZoom({
      color,
      to,
      sourceEl,
      duration: cameraMs,
      navigate,
      onDone,
    });
  }, [cameraMs, color, navigate, onDone, sourceEl, to, useCamera]);

  /* ── grow / collapse twin (case stage) ── */
  const liftMs = reduced ? 0 : Math.min(160, Math.round(v2Motion.zoomMs * 0.18));
  const expandMs = reduced
    ? v2Motion.reducedMaxMs
    : Math.max(Math.round(v2Motion.zoomMs * 0.55), 380);
  const totalMs = liftMs + expandMs;
  const seed = Math.max(startSize, 10);
  const scaleEnd = coverScale(seed);

  const [phase, setPhase] = useState<ZoomPhase>(
    mode === "collapse" ? "expand" : "seed",
  );

  useEffect(() => {
    if (useCamera) return undefined;

    if (mode === "collapse") {
      const frame = window.requestAnimationFrame(() => setPhase("seed"));
      const timer = window.setTimeout(() => onDone?.(), expandMs);
      return () => {
        window.cancelAnimationFrame(frame);
        window.clearTimeout(timer);
      };
    }

    const liftFrame = window.requestAnimationFrame(() => setPhase("lift"));
    const expandTimer = window.setTimeout(() => setPhase("expand"), liftMs);
    const doneTimer = window.setTimeout(() => {
      if (to) {
        markCameFromZoom(color);
        navigate(to);
      }
      onDone?.();
    }, totalMs);

    return () => {
      window.cancelAnimationFrame(liftFrame);
      window.clearTimeout(expandTimer);
      window.clearTimeout(doneTimer);
    };
  }, [
    color,
    expandMs,
    liftMs,
    mode,
    navigate,
    onDone,
    to,
    totalMs,
    useCamera,
  ]);

  if (useCamera) {
    return null;
  }

  const x =
    origin?.x ?? (typeof window !== "undefined" ? window.innerWidth / 2 : 0);
  const y =
    origin?.y ?? (typeof window !== "undefined" ? window.innerHeight / 2 : 0);

  const isLift = phase === "lift";
  const isExpand = phase === "expand";
  const isSeed = phase === "seed";

  const scale = isExpand ? scaleEnd : isLift ? 1.55 : 1;
  const tilt = isExpand ? 0 : rotate;
  const duration = isSeed ? 0 : isLift ? liftMs : expandMs;
  const easing = isLift ? v2Motion.easeSoft : v2Motion.easeImmersive;

  const liveShadow = isExpand
    ? "none"
    : isLift
      ? "4px 10px 22px rgba(34, 34, 34, 0.28), 1px 2px 4px rgba(34, 34, 34, 0.16)"
      : shadow || "var(--v2-postit-shadow)";

  const transition = [
    `transform ${duration}ms ${easing}`,
    `box-shadow ${duration}ms ${v2Motion.easeSoft}`,
    `filter ${duration}ms ${v2Motion.easeSoft}`,
  ].join(", ");

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        className={isExpand ? "v2-postit v2-postit--flat" : "v2-postit"}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: seed,
          height: seed,
          marginLeft: -seed / 2,
          marginTop: -seed / 2,
          backgroundColor: color,
          boxShadow: liveShadow,
          filter: isExpand ? "none" : paperFilter,
          transform: `rotate(${tilt}deg) scale(${scale})`,
          transformOrigin: "center center",
          transition,
          willChange: "transform, box-shadow",
        }}
      />
    </div>
  );
}
