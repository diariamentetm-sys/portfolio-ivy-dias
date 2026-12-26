import { transitionColor } from "../tokens/theme";
import { ensureNavVeil, releaseNavVeil } from "./navVeil";
import { v2Motion } from "./timings";

const CIRCLE_ID = "v2-circle-reveal";

export type CircleOrigin = { x: number; y: number };

function reducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function coverRadius(cx: number, cy: number): number {
  const dx = Math.max(cx, window.innerWidth - cx);
  const dy = Math.max(cy, window.innerHeight - cy);
  return Math.hypot(dx, dy) + 12;
}

function circleNode(): HTMLDivElement {
  let node = document.getElementById(CIRCLE_ID) as HTMLDivElement | null;
  if (!node) {
    node = document.createElement("div");
    node.id = CIRCLE_ID;
    node.setAttribute("aria-hidden", "true");
    document.body.appendChild(node);
  }
  return node;
}

function paintBase(node: HTMLDivElement, color: string) {
  Object.assign(node.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    margin: "0",
    border: "none",
    borderRadius: "0",
    backgroundColor: transitionColor(color),
    boxShadow: "none",
    filter: "none",
    transform: "none",
    opacity: "1",
    zIndex: "96",
    pointerEvents: "auto",
    willChange: "clip-path",
  } as CSSStyleDeclaration);
}

/**
 * North Magnetic–style open: circle grows from origin until it covers the viewport.
 * Leaves a solid stage veil for the destination page to inherit.
 */
export function expandCircleReveal(options: {
  color: string;
  origin: CircleOrigin;
  durationMs?: number;
}): Promise<void> {
  const { color, origin } = options;
  const duration = reducedMotion()
    ? v2Motion.reducedMaxMs
    : (options.durationMs ?? v2Motion.circleRevealMs);

  const cx = origin.x;
  const cy = origin.y;
  const R = coverRadius(cx, cy);
  const node = circleNode();
  paintBase(node, color);
  node.style.transition = "none";
  node.style.clipPath = `circle(0px at ${cx}px ${cy}px)`;

  return new Promise((resolve) => {
    const start = window.requestAnimationFrame(() => {
      node.style.transition = `clip-path ${duration}ms ${v2Motion.easeCircle}`;
      node.style.clipPath = `circle(${R}px at ${cx}px ${cy}px)`;
    });

    window.setTimeout(() => {
      window.cancelAnimationFrame(start);
      node.style.transition = "none";
      node.style.clipPath = "none";
      ensureNavVeil(color, "1");
      node.remove();
      resolve();
    }, duration + 40);
  });
}

/**
 * North Magnetic–style close: full-bleed stage shrinks back into the origin point.
 */
export function collapseCircleReveal(options: {
  color: string;
  origin: CircleOrigin;
  durationMs?: number;
}): Promise<void> {
  const { color, origin } = options;
  const duration = reducedMotion()
    ? v2Motion.reducedMaxMs
    : (options.durationMs ?? v2Motion.circleRevealMs);

  const cx = origin.x;
  const cy = origin.y;
  const R = coverRadius(cx, cy);
  const node = circleNode();
  paintBase(node, color);
  releaseNavVeil(0);
  node.style.transition = "none";
  node.style.clipPath = `circle(${R}px at ${cx}px ${cy}px)`;
  /* Force layout so the full circle paints before the shrink transition. */
  void node.offsetWidth;

  return new Promise((resolve) => {
    let frame2 = 0;
    const frame1 = window.requestAnimationFrame(() => {
      frame2 = window.requestAnimationFrame(() => {
        node.style.transition = `clip-path ${duration}ms ${v2Motion.easeCircle}`;
        node.style.clipPath = `circle(0px at ${cx}px ${cy}px)`;
      });
    });

    window.setTimeout(() => {
      window.cancelAnimationFrame(frame1);
      window.cancelAnimationFrame(frame2);
      node.remove();
      resolve();
    }, duration + 40);
  });
}
