import {
  useCallback,
  useEffect,
  useRef,
  type RefObject,
} from "react";
import { HERO_STAMPS, type HeroPoint } from "./types";

const REACTION_MS = 900;
const CONFETTI_MS = 1100;
const CONFETTI_COUNT = 18;
const STAMP_MILESTONE = 3;

const REACTION_POOL = [...HERO_STAMPS, "✨", "👏", "❤️"] as const;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function randomOf<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)] ?? list[0];
}

/**
 * @description Imperative toy layer — reactions + confetti for the hero board.
 */
export function BoardToys({
  layerRef,
}: {
  layerRef: RefObject<HTMLDivElement>;
}) {
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    return () => {
      layer.replaceChildren();
    };
  }, [layerRef]);

  return (
    <div
      ref={layerRef}
      className="v2-board-toys"
      aria-hidden="true"
    />
  );
}

export function spawnReaction(
  layer: HTMLElement | null,
  point: HeroPoint,
  emoji?: string,
) {
  if (!layer) return;
  const node = document.createElement("span");
  node.className = "v2-board-toys__reaction";
  node.textContent = emoji ?? randomOf(REACTION_POOL);
  node.style.left = `${point.x}%`;
  node.style.top = `${point.y}%`;
  if (prefersReducedMotion()) {
    node.style.animation = "none";
    node.style.opacity = "0.9";
  }
  layer.appendChild(node);
  window.dispatchEvent(
    new CustomEvent("v2-board-nudge", { detail: { x: point.x, y: point.y } }),
  );
  window.setTimeout(() => node.remove(), REACTION_MS);
}

export function spawnConfetti(layer: HTMLElement | null, point: HeroPoint) {
  if (!layer || prefersReducedMotion()) return;
  const colors = ["#FFD740", "#FF58A4", "#45CDE2", "#C8E66B", "#2B6DE5", "#FF8A3D"];
  for (let i = 0; i < CONFETTI_COUNT; i += 1) {
    const piece = document.createElement("span");
    piece.className = "v2-board-toys__confetti";
    piece.style.left = `${point.x}%`;
    piece.style.top = `${point.y}%`;
    piece.style.background = randomOf(colors);
    piece.style.setProperty("--confetti-x", `${(Math.random() - 0.5) * 160}px`);
    piece.style.setProperty("--confetti-y", `${-40 - Math.random() * 120}px`);
    piece.style.setProperty("--confetti-rot", `${(Math.random() - 0.5) * 480}deg`);
    piece.style.animationDelay = `${Math.random() * 80}ms`;
    layer.appendChild(piece);
    window.setTimeout(() => piece.remove(), CONFETTI_MS + 120);
  }
  window.dispatchEvent(
    new CustomEvent("v2-board-nudge", { detail: { x: point.x, y: point.y } }),
  );
}

/**
 * Session stamp counter — fires confetti once at the 3rd stamp.
 */
export function useStampMilestone() {
  const countRef = useRef(0);
  const firedRef = useRef(false);

  return useCallback((layer: HTMLElement | null, point: HeroPoint) => {
    countRef.current += 1;
    if (firedRef.current || countRef.current < STAMP_MILESTONE) return;
    firedRef.current = true;
    spawnConfetti(layer, point);
  }, []);
}
