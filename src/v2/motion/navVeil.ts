import { transitionColor } from "../tokens/theme";
import { v2Motion } from "./timings";

const VEIL_ID = "v2-nav-veil";

function veilNode(): HTMLDivElement | null {
  return document.getElementById(VEIL_ID) as HTMLDivElement | null;
}

/** Full-screen stage veil that survives route changes (handoff only — never a second zoom). */
export function ensureNavVeil(color: string, opacity = "1"): HTMLDivElement {
  let node = veilNode();
  if (!node) {
    node = document.createElement("div");
    node.id = VEIL_ID;
    node.setAttribute("aria-hidden", "true");
    document.body.appendChild(node);
  }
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
    opacity,
    zIndex: "95",
    pointerEvents: "none",
    transition: "none",
  } as CSSStyleDeclaration);
  node.className = "";
  return node;
}

function paperCoverScale(width: number, height: number): number {
  const w = Math.max(width, 1);
  const h = Math.max(height, 1);
  return Math.max(window.innerWidth / w, window.innerHeight / h) * 1.06;
}

/**
 * Elastic zoom-in: paper grows from its rect to full-bleed (Depoimentos read).
 * Does not scale the board — reliable for tiny name-sized stickies.
 */
export function zoomVeilFromPaper(
  color: string,
  rect: DOMRect | { left: number; top: number; width: number; height: number },
  durationMs: number,
  rotateDeg = 0,
): Promise<void> {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reduced ? v2Motion.reducedMaxMs : durationMs;

  let node = veilNode();
  if (!node) {
    node = document.createElement("div");
    node.id = VEIL_ID;
    node.setAttribute("aria-hidden", "true");
    document.body.appendChild(node);
  }

  const w = Math.max(rect.width, 1);
  const h = Math.max(rect.height, 1);
  const cx = rect.left + w / 2;
  const cy = rect.top + h / 2;
  const scaleEnd = paperCoverScale(w, h);

  node.className = "v2-postit";
  Object.assign(node.style, {
    position: "fixed",
    left: `${cx}px`,
    top: `${cy}px`,
    width: `${w}px`,
    height: `${h}px`,
    marginLeft: `${-w / 2}px`,
    marginTop: `${-h / 2}px`,
    inset: "auto",
    backgroundColor: transitionColor(color),
    boxShadow: "2px 4px 14px rgba(34, 34, 34, 0.22)",
    transform: `rotate(${rotateDeg}deg) scale(1)`,
    transformOrigin: "center center",
    opacity: "1",
    zIndex: "95",
    pointerEvents: "none",
    willChange: "transform, box-shadow, border-radius",
    transition: "none",
    borderRadius: "2px",
  } as CSSStyleDeclaration);

  return new Promise((resolve) => {
    const start = window.requestAnimationFrame(() => {
      node!.style.transition = [
        `transform ${duration}ms ${v2Motion.easeElastic}`,
        `box-shadow ${duration}ms ${v2Motion.easeSoft}`,
        `border-radius ${duration}ms ${v2Motion.easeSoft}`,
      ].join(", ");
      node!.style.boxShadow = "none";
      node!.style.borderRadius = "0px";
      node!.style.transform = `rotate(0deg) scale(${scaleEnd})`;
    });

    window.setTimeout(() => {
      window.cancelAnimationFrame(start);
      ensureNavVeil(color, "1");
      resolve();
    }, duration);
  });
}

export type BoardCameraZoomOptions = {
  color: string;
  sourceEl: HTMLElement;
  boardEl: HTMLElement;
  durationMs: number;
  /** Called when the camera has entered the paper (veil locked). */
  onEntered?: () => void;
};

/**
 * Miro/FigJam camera: zoom the real board into the selected Post-it until
 * that paper fills the viewport. A same-color veil fades in only at the end
 * (opacity, already full-bleed) so the route handoff stays crisp — no second window.
 */
export function zoomBoardIntoPaper(
  options: BoardCameraZoomOptions,
): () => void {
  const { color, sourceEl, boardEl, durationMs, onEntered } = options;
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reduced ? v2Motion.reducedMaxMs : durationMs;

  const root = document.querySelector<HTMLElement>(".v2-root");
  const header = root?.querySelector<HTMLElement>(":scope > header") ?? null;

  const paper = sourceEl.getBoundingClientRect();
  const boardRect = boardEl.getBoundingClientRect();
  const originX = paper.left + paper.width / 2 - boardRect.left;
  const originY = paper.top + paper.height / 2 - boardRect.top;
  const scale = paperCoverScale(paper.width, paper.height);

  const prevBoard = {
    transform: boardEl.style.transform,
    transformOrigin: boardEl.style.transformOrigin,
    transition: boardEl.style.transition,
    filter: boardEl.style.filter,
    willChange: boardEl.style.willChange,
  };
  const prevSource = {
    zIndex: sourceEl.style.zIndex,
    outline: sourceEl.style.outline,
    outlineOffset: sourceEl.style.outlineOffset,
  };
  const prevHeader = {
    opacity: header?.style.opacity ?? "",
    transition: header?.style.transition ?? "",
    pointerEvents: header?.style.pointerEvents ?? "",
  };
  const prevRootOverflow = root?.style.overflow ?? "";
  const prevHtmlOverflow = document.documentElement.style.overflow;
  const prevBodyOverflow = document.body.style.overflow;

  if (root) root.style.overflow = "hidden";
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  /* Bring the target paper forward so the zoom reads as entering THAT sticky. */
  sourceEl.style.zIndex = "60";
  sourceEl.style.outline = "none";

  if (header) {
    header.style.transition = `opacity ${Math.min(duration * 0.35, 260)}ms ${v2Motion.easeSoft}`;
    header.style.pointerEvents = "none";
  }

  boardEl.style.transformOrigin = `${originX}px ${originY}px`;
  boardEl.style.willChange = "transform";
  boardEl.style.backfaceVisibility = "hidden";
  boardEl.style.transition = `transform ${duration}ms ${v2Motion.easeImmersive}`;
  /* Keep filter clear — blur was killing definition on the magnified stickies. */
  boardEl.style.filter = "none";

  let cancelled = false;
  let finished = false;

  const startFrame = window.requestAnimationFrame(() => {
    boardEl.style.transform = `translateZ(0) scale(${scale})`;
    if (header) header.style.opacity = "0";
  });

  /*
   * Stage lock a bit earlier: solid color covers before extreme scale softens
   * the last frames (CSS scale can't invent pixels).
   */
  const veilDelay = reduced ? 0 : Math.round(duration * 0.62);
  const veilFade = reduced ? 0 : Math.min(180, Math.round(duration * 0.2));
  const veilTimer = window.setTimeout(() => {
    if (cancelled) return;
    const veil = ensureNavVeil(color, "0");
    veil.style.transition = `opacity ${veilFade}ms ${v2Motion.easeSoft}`;
    window.requestAnimationFrame(() => {
      if (!cancelled) veil.style.opacity = "1";
    });
  }, veilDelay);

  const restoreBoard = () => {
    boardEl.style.transition = "none";
    boardEl.style.transform = prevBoard.transform;
    boardEl.style.transformOrigin = prevBoard.transformOrigin;
    boardEl.style.filter = prevBoard.filter;
    boardEl.style.willChange = prevBoard.willChange;
    boardEl.style.backfaceVisibility = "";
    /* Re-enable transitions on next frame so later UI motion stays smooth. */
    window.requestAnimationFrame(() => {
      boardEl.style.transition = prevBoard.transition;
    });
    sourceEl.style.zIndex = prevSource.zIndex;
    sourceEl.style.outline = prevSource.outline;
    sourceEl.style.outlineOffset = prevSource.outlineOffset;
    if (header) {
      header.style.opacity = prevHeader.opacity;
      header.style.transition = prevHeader.transition;
      header.style.pointerEvents = prevHeader.pointerEvents;
    }
    if (root) root.style.overflow = prevRootOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
    document.body.style.overflow = prevBodyOverflow;
  };

  const doneTimer = window.setTimeout(() => {
    if (cancelled) return;
    finished = true;
    ensureNavVeil(color, "1");
    /* Veil already covers the screen — reset board so work titles never stay warped. */
    restoreBoard();
    onEntered?.();
  }, duration);

  return () => {
    cancelled = true;
    window.cancelAnimationFrame(startFrame);
    window.clearTimeout(veilTimer);
    window.clearTimeout(doneTimer);
    if (finished) return;
    restoreBoard();
    veilNode()?.remove();
  };
}

export type BoardCameraZoomOutOptions = {
  color: string;
  sourceEl: HTMLElement;
  boardEl: HTMLElement;
  durationMs: number;
  onDone?: () => void;
};

/**
 * Reverse of `zoomBoardIntoPaper`: start already inside the Post-it (under veil),
 * unveil, then zoom the board back out to the hero.
 */
export function zoomBoardOutOfPaper(
  options: BoardCameraZoomOutOptions,
): () => void {
  const { color, sourceEl, boardEl, durationMs, onDone } = options;
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reduced ? v2Motion.reducedMaxMs : durationMs;

  const root = document.querySelector<HTMLElement>(".v2-root");
  const header = root?.querySelector<HTMLElement>(":scope > header") ?? null;

  const paper = sourceEl.getBoundingClientRect();
  const boardRect = boardEl.getBoundingClientRect();
  const originX = paper.left + paper.width / 2 - boardRect.left;
  const originY = paper.top + paper.height / 2 - boardRect.top;
  const scale = paperCoverScale(paper.width, paper.height);

  const prevBoard = {
    transform: boardEl.style.transform,
    transformOrigin: boardEl.style.transformOrigin,
    transition: boardEl.style.transition,
    filter: boardEl.style.filter,
    willChange: boardEl.style.willChange,
  };
  const prevSource = {
    zIndex: sourceEl.style.zIndex,
    outline: sourceEl.style.outline,
    outlineOffset: sourceEl.style.outlineOffset,
  };
  const prevHeader = {
    opacity: header?.style.opacity ?? "",
    transition: header?.style.transition ?? "",
    pointerEvents: header?.style.pointerEvents ?? "",
  };
  const prevRootOverflow = root?.style.overflow ?? "";
  const prevHtmlOverflow = document.documentElement.style.overflow;
  const prevBodyOverflow = document.body.style.overflow;

  if (root) root.style.overflow = "hidden";
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  sourceEl.style.zIndex = "60";
  sourceEl.style.outline = "none";

  if (header) {
    header.style.opacity = "0";
    header.style.pointerEvents = "none";
    header.style.transition = `opacity ${Math.min(duration * 0.35, 260)}ms ${v2Motion.easeSoft}`;
  }

  /* Start already inside the paper — same origin/scale as the enter end state. */
  boardEl.style.transition = "none";
  boardEl.style.transformOrigin = `${originX}px ${originY}px`;
  boardEl.style.willChange = "transform";
  boardEl.style.backfaceVisibility = "hidden";
  boardEl.style.filter = "none";
  boardEl.style.transform = `translateZ(0) scale(${scale})`;

  ensureNavVeil(color, "1");

  let cancelled = false;
  let finished = false;

  const veilFade = reduced ? 0 : Math.min(200, Math.round(duration * 0.22));
  const startFrame = window.requestAnimationFrame(() => {
    if (cancelled) return;
    /* Reveal the magnified cluster, then pull the camera back. */
    const veil = ensureNavVeil(color, "1");
    veil.style.transition = `opacity ${veilFade}ms ${v2Motion.easeSoft}`;
    veil.style.opacity = "0";

    boardEl.style.transition = `transform ${duration}ms ${v2Motion.easeImmersive}`;
    boardEl.style.transform = "translateZ(0) scale(1)";
    if (header) header.style.opacity = "1";
  });

  const restoreBoard = () => {
    boardEl.style.transition = "none";
    boardEl.style.transform = prevBoard.transform;
    boardEl.style.transformOrigin = prevBoard.transformOrigin;
    boardEl.style.filter = prevBoard.filter;
    boardEl.style.willChange = prevBoard.willChange;
    boardEl.style.backfaceVisibility = "";
    window.requestAnimationFrame(() => {
      boardEl.style.transition = prevBoard.transition;
    });
    sourceEl.style.zIndex = prevSource.zIndex;
    sourceEl.style.outline = prevSource.outline;
    sourceEl.style.outlineOffset = prevSource.outlineOffset;
    if (header) {
      header.style.opacity = prevHeader.opacity;
      header.style.transition = prevHeader.transition;
      header.style.pointerEvents = prevHeader.pointerEvents;
    }
    if (root) root.style.overflow = prevRootOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
    document.body.style.overflow = prevBodyOverflow;
  };

  const doneTimer = window.setTimeout(() => {
    if (cancelled) return;
    finished = true;
    restoreBoard();
    releaseNavVeil(0);
    onDone?.();
  }, duration + veilFade);

  return () => {
    cancelled = true;
    window.cancelAnimationFrame(startFrame);
    window.clearTimeout(doneTimer);
    if (finished) return;
    restoreBoard();
    releaseNavVeil(0);
  };
}

/** Remove handoff veil after the destination already paints the same stage color. */
export function releaseNavVeil(fadeMs = 0): void {
  const node = veilNode();
  if (!node) return;
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || fadeMs <= 0) {
    node.remove();
    return;
  }
  node.style.transition = `opacity ${fadeMs}ms ${v2Motion.easeSoft}`;
  node.style.opacity = "0";
  window.setTimeout(() => {
    veilNode()?.remove();
  }, fadeMs + 20);
}
