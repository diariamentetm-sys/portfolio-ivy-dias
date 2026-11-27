import { useEffect, useState, type RefObject } from "react";
import {
  resolveHeroBreakpoint,
  type SceneBreakpoint,
} from "../data/heroResponsiveLayout";

function readViewportWidth(
  boardRef: RefObject<HTMLElement | null>,
): number {
  const board = boardRef.current;
  const boardWidth = board?.getBoundingClientRect().width ?? 0;
  const viewWidth =
    typeof window !== "undefined" ? window.innerWidth : 1280;
  /* Prefer the narrower signal so locked→fluid plane swaps can't stick on desktop. */
  if (boardWidth >= 8) return Math.min(boardWidth, viewWidth);
  return viewWidth;
}

/**
 * @description Tracks viewport / hero board width → mobile | tablet | desktop.
 * Uses window width as a stable signal so plane remounts (locked ↔ fluid) don't
 * leave compositions stuck on desktop.
 */
export function useHeroBreakpoint(
  boardRef: RefObject<HTMLElement | null>,
): SceneBreakpoint {
  const [breakpoint, setBreakpoint] = useState<SceneBreakpoint>(() =>
    typeof window !== "undefined"
      ? resolveHeroBreakpoint(window.innerWidth)
      : "desktop",
  );

  useEffect(() => {
    const measure = () => {
      setBreakpoint(resolveHeroBreakpoint(readViewportWidth(boardRef)));
    };

    measure();
    const ro = new ResizeObserver(measure);
    const board = boardRef.current;
    if (board) ro.observe(board);
    /* Host survives locked↔fluid remounts of the plane node. */
    const host = document.querySelector(".hero-design-plane-host");
    if (host) ro.observe(host);

    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [boardRef]);

  return breakpoint;
}
