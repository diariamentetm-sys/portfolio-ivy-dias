import { projectVisuals } from "../data/projectVisuals";
import { collapseCircleReveal } from "./circleReveal";
import { ensureNavVeil, releaseNavVeil } from "./navVeil";
import { clearHomeOriginReturn } from "./homeOriginReturn";
import {
  readStageSession,
  saveStageSession,
} from "./stageSession";
import { v2Motion } from "./timings";

const PENDING_KEY = "ivydc-v2-case-return";
/** Keep in sync with ProjectStage segment budget. */
const SEGMENT_SVH = 1.55;

type CaseReturnPayload = {
  slug: string;
  color: string;
};

let running: Promise<void> | null = null;

function orderedVisuals() {
  return [...projectVisuals].sort((a, b) => a.order - b.order);
}

function indexForSlug(slug: string): number {
  const galleryOrder = [
    "claro",
    "gerenciador-de-riscos-com-ai",
    "cashlog",
    "eskgo",
    "unilever",
    "etitulo",
    "bbnk",
    "gopan",
    "trusthub",
    "policia-federal",
  ];
  const galleryIndex = galleryOrder.indexOf(slug);
  if (galleryIndex >= 0) return galleryIndex;
  const index = orderedVisuals().findIndex((item) => item.slug === slug);
  return Math.max(0, index);
}

/**
 * Persist which project title should be waiting on the stage when we return.
 * `keepScroll` reuses the open-case scroll when returning to the same title.
 */
export function rememberCaseStage(
  slug: string,
  options?: { keepScroll?: boolean },
): void {
  clearHomeOriginReturn();
  const index = indexForSlug(slug);
  const existing = readStageSession();
  const same =
    Boolean(options?.keepScroll) &&
    existing != null &&
    existing.activeIndex === index &&
    existing.scrollY >= 0;

  saveStageSession({
    scrollY: same && existing ? existing.scrollY : -1,
    activeIndex: index,
  });
}

/**
 * Leave a case: keep stage color veil, remember title, home plays zoom-out into it.
 */
export function queueCaseReturn(options: CaseReturnPayload): void {
  clearHomeOriginReturn();
  rememberCaseStage(options.slug, { keepScroll: true });
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(options));
  } catch {
    // ignore
  }
  ensureNavVeil(options.color, "1");
}

export function peekCaseReturn(): boolean {
  try {
    return sessionStorage.getItem(PENDING_KEY) != null;
  } catch {
    return false;
  }
}

function consumeCaseReturn(): CaseReturnPayload | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(PENDING_KEY);
    const parsed = JSON.parse(raw) as CaseReturnPayload;
    if (!parsed?.slug || !parsed?.color) return null;
    return parsed;
  } catch {
    return null;
  }
}

function estimateHoldScrollY(activeIndex: number): number {
  const board = document.querySelector<HTMLElement>(".ivy-home__board");
  if (board) {
    const step = Math.round(board.clientHeight * 0.94);
    return (activeIndex + 1) * step;
  }
  const work = document.getElementById("work");
  const workTop = work
    ? work.getBoundingClientRect().top + window.scrollY
    : window.scrollY;
  /* Mid-segment ≈ deep HOLD for that title. */
  return workTop + (activeIndex + 0.5) * SEGMENT_SVH * window.innerHeight;
}

function waitForTitle(
  slug: string,
  timeoutMs = 2800,
): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const started = performance.now();
    const tick = () => {
      const el = document.querySelector<HTMLElement>(
        `[data-case-stage-title="${slug}"]`,
      );
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width >= 24 && rect.height >= 24) {
          resolve(el);
          return;
        }
      }
      if (performance.now() - started >= timeoutMs) {
        resolve(el);
        return;
      }
      window.requestAnimationFrame(tick);
    };
    tick();
  });
}

function waitFrames(count: number): Promise<void> {
  return new Promise((resolve) => {
    let left = count;
    const step = () => {
      left -= 1;
      if (left <= 0) resolve();
      else window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  });
}

/**
 * Home: scroll to the project title, then reverse-circle into it.
 * Safe under Strict Mode (reuses in-flight promise).
 */
export function playQueuedCaseReturn(): Promise<void> | null {
  if (running) return running;
  if (!peekCaseReturn()) return null;

  const pending = consumeCaseReturn();
  if (!pending) return null;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const index = indexForSlug(pending.slug);

  running = (async () => {
    /* Allow ProjectStage to restore session / mount #work. */
    await waitFrames(4);

    let title = await waitForTitle(pending.slug, 900);
    if (!title || title.getBoundingClientRect().height < 24) {
      window.scrollTo({
        top: estimateHoldScrollY(index),
        behavior: "auto",
      });
      await waitFrames(2);
      title = await waitForTitle(pending.slug);
    }

    if (reduced || !title) {
      releaseNavVeil(0);
      return;
    }

    const rect = title.getBoundingClientRect();
    const origin = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };

    await collapseCircleReveal({
      color: pending.color,
      origin,
      durationMs: v2Motion.circleRevealMs,
    });
  })().finally(() => {
    running = null;
  });

  return running;
}
