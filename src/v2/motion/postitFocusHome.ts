import { v2Motion } from "./timings";

export type PostitFocusSeed = {
  left: number;
  top: number;
  width: number;
  height: number;
  rotate: number;
};

const BOARD_SELECTOR = ".v2-workspace";

export type HomeStateSnapshot = {
  scrollX: number;
  scrollY: number;
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyPaddingRight: string;
  board: {
    el: HTMLElement;
    transform: string;
    transformOrigin: string;
    filter: string;
    backdropFilter: string;
    transition: string;
    willChange: string;
  } | null;
  /** Viewport rects of mural notes BEFORE any focus transform. */
  noteSeeds: PostitFocusSeed[];
};

/** Sessions alive — Strict Mode remount must not re-snapshot a contaminated board. */
let liveSessions = 0;
let sharedSnapshot: HomeStateSnapshot | null = null;
let restoredForGeneration = 0;
let sessionGeneration = 0;

function readBoard(): HomeStateSnapshot["board"] {
  const el = document.querySelector<HTMLElement>(BOARD_SELECTOR);
  if (!el) return null;
  return {
    el,
    transform: el.style.transform,
    transformOrigin: el.style.transformOrigin,
    filter: el.style.filter,
    backdropFilter: el.style.backdropFilter,
    transition: el.style.transition,
    willChange: el.style.willChange,
  };
}

/**
 * Capture home composition BEFORE Zoom In mutates anything.
 * Note seeds must be measured while the board is still at its real scale.
 */
export function captureHomeState(options: {
  scrollY: number;
  noteCount: number;
  getNoteElement: (index: number) => HTMLElement | null;
  getNoteRotate: (index: number) => number;
}): HomeStateSnapshot {
  liveSessions += 1;
  if (sharedSnapshot && liveSessions > 1) {
    return sharedSnapshot;
  }

  sessionGeneration += 1;

  const noteSeeds: PostitFocusSeed[] = [];
  for (let i = 0; i < options.noteCount; i += 1) {
    const el = options.getNoteElement(i);
    const rect = el?.getBoundingClientRect();
    noteSeeds.push(
      rect
        ? {
            left: rect.left,
            top: rect.top,
            width: Math.max(rect.width, 1),
            height: Math.max(rect.height, 1),
            rotate: options.getNoteRotate(i),
          }
        : {
            left: 0,
            top: 0,
            width: 1,
            height: 1,
            rotate: options.getNoteRotate(i),
          },
    );
  }

  sharedSnapshot = {
    scrollX: window.scrollX,
    /* Prefer live window position; prop is fallback for rare timing races. */
    scrollY: window.scrollY || options.scrollY,
    htmlOverflow: document.documentElement.style.overflow,
    bodyOverflow: document.body.style.overflow,
    bodyPosition: document.body.style.position,
    bodyTop: document.body.style.top,
    bodyLeft: document.body.style.left,
    bodyRight: document.body.style.right,
    bodyWidth: document.body.style.width,
    bodyPaddingRight: document.body.style.paddingRight,
    board: readBoard(),
    noteSeeds,
  };
  return sharedSnapshot;
}

export function applyFocusBackdrop(
  snapshot: HomeStateSnapshot,
  reduced: boolean,
): void {
  const board = snapshot.board;
  if (!board) return;
  const ms = reduced ? v2Motion.reducedMaxMs : v2Motion.postitFocusBackdropMs;
  const { el } = board;
  el.style.transformOrigin = "50% 50%";
  el.style.willChange = "transform, filter";
  el.style.transition = [
    `transform ${ms}ms ${v2Motion.easeFocus}`,
    `filter ${ms}ms ${v2Motion.easeFocus}`,
  ].join(", ");
  /* Force style flush so the next frame transitions from the real baseline. */
  void el.offsetWidth;
  el.style.transform = `scale(${v2Motion.postitFocusBackdropScale})`;
  el.style.filter = `blur(${v2Motion.postitFocusBackdropBlurPx}px)`;
}

export function lockHomeScroll(snapshot: HomeStateSnapshot): void {
  const scrollbar = window.innerWidth - document.documentElement.clientWidth;
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
  document.body.style.position = "fixed";
  document.body.style.top = `-${snapshot.scrollY}px`;
  document.body.style.left = "0";
  document.body.style.right = "0";
  document.body.style.width = "100%";
  if (scrollbar > 0) {
    document.body.style.paddingRight = `${scrollbar}px`;
  }
}

function clearBoardInline(snapshot: HomeStateSnapshot): void {
  const board = snapshot.board;
  if (!board) return;
  const { el } = board;
  el.style.transform = board.transform;
  el.style.transformOrigin = board.transformOrigin;
  el.style.filter = board.filter;
  el.style.backdropFilter = board.backdropFilter;
  el.style.transition = board.transition;
  el.style.willChange = board.willChange;
}

function unlockHomeScroll(snapshot: HomeStateSnapshot): void {
  const stayX = snapshot.scrollX;
  const stayY = snapshot.scrollY;

  /* Blur before unlocking — a focused fixed control can yank scroll on unlock. */
  const active = document.activeElement;
  if (active instanceof HTMLElement && active !== document.body) {
    active.blur();
  }

  document.documentElement.style.overflow = snapshot.htmlOverflow;
  document.body.style.overflow = snapshot.bodyOverflow;
  document.body.style.position = snapshot.bodyPosition;
  document.body.style.top = snapshot.bodyTop;
  document.body.style.left = snapshot.bodyLeft;
  document.body.style.right = snapshot.bodyRight;
  document.body.style.width = snapshot.bodyWidth;
  document.body.style.paddingRight = snapshot.bodyPaddingRight;

  window.scrollTo(stayX, stayY);
  /* Fight layout/focus races that reset scroll in the following frames. */
  window.requestAnimationFrame(() => {
    window.scrollTo(stayX, stayY);
    window.requestAnimationFrame(() => {
      window.scrollTo(stayX, stayY);
    });
  });
}

/**
 * Central cleanup — reverse every temporary Post-it Focus mutation.
 * Safe to call more than once for the same session generation.
 */
export function restoreHomeState(
  snapshot: HomeStateSnapshot | null,
  options?: { animate?: boolean; reduced?: boolean; onDone?: () => void },
): void {
  if (!snapshot) {
    options?.onDone?.();
    return;
  }

  const generation = sessionGeneration;
  if (restoredForGeneration === generation && liveSessions <= 0) {
    options?.onDone?.();
    return;
  }

  const animate = options?.animate ?? false;
  const reduced = options?.reduced ?? false;
  const ms = reduced ? v2Motion.reducedMaxMs : v2Motion.postitFocusOutMs;
  const board = snapshot.board;

  const finish = () => {
    clearBoardInline(snapshot);
    unlockHomeScroll(snapshot);
    restoredForGeneration = generation;
    liveSessions = Math.max(0, liveSessions - 1);
    if (liveSessions === 0) {
      sharedSnapshot = null;
    }
    options?.onDone?.();
  };

  /* Instant restore (abort / reduced / no animation). */
  if (!animate) {
    finish();
    return;
  }

  /* Target Vote etc. have no .v2-workspace — still wait for zoom-out before unlock. */
  if (!board) {
    window.setTimeout(finish, ms + 16);
    return;
  }

  const { el } = board;
  el.style.transition = [
    `transform ${ms}ms ${v2Motion.easeFocus}`,
    `filter ${ms}ms ${v2Motion.easeFocus}`,
  ].join(", ");
  void el.offsetWidth;
  el.style.transform = board.transform || "none";
  el.style.filter = board.filter || "none";
  el.style.backdropFilter = board.backdropFilter || "none";

  let settled = false;
  const settle = () => {
    if (settled) return;
    settled = true;
    el.removeEventListener("transitionend", onEnd);
    window.clearTimeout(fallback);
    finish();
  };

  const onEnd = (event: TransitionEvent) => {
    if (event.target !== el) return;
    if (event.propertyName !== "transform" && event.propertyName !== "filter") {
      return;
    }
    settle();
  };

  el.addEventListener("transitionend", onEnd);
  const fallback = window.setTimeout(settle, ms + 80);
}

/** Abort path: drop a live session without animating (Strict Mode / interrupt). */
export function abortFocusSession(snapshot: HomeStateSnapshot | null): void {
  if (!snapshot) return;
  liveSessions = Math.max(0, liveSessions - 1);
  if (liveSessions === 0) {
    clearBoardInline(snapshot);
    unlockHomeScroll(snapshot);
    sharedSnapshot = null;
    restoredForGeneration = sessionGeneration;
  }
}
