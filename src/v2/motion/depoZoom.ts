import { NAV_POSTIT_COLOR } from "./navPostitZoom";
import {
  ensureNavVeil,
  releaseNavVeil,
  zoomBoardIntoPaper,
  zoomBoardOutOfPaper,
} from "./navVeil";
import { markCameFromZoom, v2Motion } from "./timings";

export const DEPO_ZOOM_TARGET = "data-depo-zoom-target";
const PENDING_IN_KEY = "ivydc-v2-depo-zoom";
const PENDING_OUT_KEY = "ivydc-v2-depo-zoom-out";

/** In-flight play — survives React Strict Mode double-mount. */
let playingIn = false;
let playingOut = false;

export function queueDepoZoom(): void {
  try {
    sessionStorage.setItem(PENDING_IN_KEY, "1");
  } catch {
    // ignore
  }
}

export function consumeDepoZoom(): boolean {
  try {
    const raw = sessionStorage.getItem(PENDING_IN_KEY);
    if (!raw) return false;
    sessionStorage.removeItem(PENDING_IN_KEY);
    return true;
  } catch {
    return false;
  }
}

/** Leave testimonials: keep stage veil, zoom out from the same Post-it cluster on home. */
export function queueDepoZoomOut(): void {
  try {
    sessionStorage.setItem(PENDING_OUT_KEY, "1");
  } catch {
    // ignore
  }
  ensureNavVeil(NAV_POSTIT_COLOR.testimonials, "1");
}

export function hasQueuedDepoZoomOut(): boolean {
  if (playingOut) return true;
  try {
    return sessionStorage.getItem(PENDING_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

export function consumeDepoZoomOut(): boolean {
  try {
    const raw = sessionStorage.getItem(PENDING_OUT_KEY);
    if (!raw) return false;
    sessionStorage.removeItem(PENDING_OUT_KEY);
    return true;
  } catch {
    return false;
  }
}

function findBoard(): HTMLElement | null {
  return (
    document.querySelector<HTMLElement>(".v2-workspace") ??
    document.querySelector<HTMLElement>(".v2-hero-playground")
  );
}

function findTarget(): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[${DEPO_ZOOM_TARGET}]`);
}

/**
 * Miro-style camera zoom into the hero Depoimentos Post-it cluster,
 * then navigate to the testimonials page.
 */
export function zoomIntoDepoNotes(options: {
  navigate: (to: string) => void;
  to: string;
  reduced?: boolean;
}): () => void {
  const { navigate, to } = options;
  const reduced =
    options.reduced ??
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const color = NAV_POSTIT_COLOR.testimonials;

  window.scrollTo({ top: 0, behavior: "auto" });

  const run = () => {
    const board = findBoard();
    const target = findTarget();

    if (reduced || !board || !target) {
      markCameFromZoom(color);
      navigate(to);
      return () => undefined;
    }

    const rect = target.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) {
      markCameFromZoom(color);
      navigate(to);
      return () => undefined;
    }

    return zoomBoardIntoPaper({
      color,
      sourceEl: target,
      boardEl: board,
      durationMs: v2Motion.zoomMs,
      onEntered: () => {
        markCameFromZoom(color);
        navigate(to);
      },
    });
  };

  /* Wait a frame so scroll-to-top + layout settle before measuring. */
  let stop: (() => void) | undefined;
  const frame = window.requestAnimationFrame(() => {
    stop = run();
  });

  return () => {
    window.cancelAnimationFrame(frame);
    stop?.();
  };
}

/**
 * Play a queued Depoimentos zoom once home has mounted.
 * Safe under Strict Mode: a second call reuses the in-flight play.
 */
export function playQueuedDepoZoom(options: {
  navigate: (to: string) => void;
  to: string;
}): boolean {
  if (playingIn) return true;
  if (!consumeDepoZoom()) return false;

  playingIn = true;
  /* Wait for design-plane / stickers to mount before measuring. */
  window.setTimeout(() => {
    zoomIntoDepoNotes({
      ...options,
    });
    /* Route change unmounts home; allow a later queue on a fresh visit. */
    window.setTimeout(() => {
      playingIn = false;
    }, v2Motion.zoomMs + 400);
  }, 120);

  return true;
}

/**
 * Reverse camera: unveil already inside the Depoimentos notes, then zoom out.
 * Safe under Strict Mode double-mount.
 */
export function playQueuedDepoZoomOut(): boolean {
  if (playingOut) return true;
  if (!consumeDepoZoomOut()) return false;

  playingOut = true;
  window.scrollTo({ top: 0, behavior: "auto" });

  window.setTimeout(() => {
    const board = findBoard();
    const target = findTarget();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;

    if (reduced || !board || !target) {
      releaseNavVeil(0);
      playingOut = false;
      return;
    }

    const rect = target.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) {
      releaseNavVeil(0);
      playingOut = false;
      return;
    }

    zoomBoardOutOfPaper({
      color: NAV_POSTIT_COLOR.testimonials,
      sourceEl: target,
      boardEl: board,
      durationMs: v2Motion.zoomMs,
      onDone: () => {
        playingOut = false;
      },
    });
  }, 120);

  return true;
}
