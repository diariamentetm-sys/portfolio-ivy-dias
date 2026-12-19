import { clearStageSession } from "./stageSession";

const STORAGE_KEY = "ivydc-v2-home-origin";
const CASE_RETURN_KEY = "ivydc-v2-case-return";

type HomeOrigin = {
  scrollY: number;
};

let skipStageRestore = false;
let previousScrollRestoration: ScrollRestoration | null = null;
let previousHtmlScrollBehavior: string | null = null;

function isHomeBoardMounted(): boolean {
  return Boolean(document.querySelector(".v2-frame--hero"));
}

function readOrigin(): HomeOrigin | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HomeOrigin;
    if (!parsed || typeof parsed.scrollY !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeOrigin(origin: HomeOrigin): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(origin));
  } catch {
    // private mode / quota — ignore
  }
}

function holdScrollRestoration(): void {
  if (typeof history === "undefined") return;
  if (previousScrollRestoration == null) {
    previousScrollRestoration = history.scrollRestoration;
  }
  history.scrollRestoration = "manual";
}

function releaseScrollRestoration(): void {
  if (typeof history === "undefined" || previousScrollRestoration == null) {
    return;
  }
  history.scrollRestoration = previousScrollRestoration;
  previousScrollRestoration = null;
}

function holdInstantScroll(): void {
  const html = document.documentElement;
  if (previousHtmlScrollBehavior == null) {
    previousHtmlScrollBehavior = html.style.scrollBehavior;
  }
  html.style.scrollBehavior = "auto";
}

function releaseInstantScroll(): void {
  if (previousHtmlScrollBehavior == null) return;
  document.documentElement.style.scrollBehavior = previousHtmlScrollBehavior;
  previousHtmlScrollBehavior = null;
}

/** Jump without inheriting `html { scroll-behavior: smooth }`. */
export function jumpScrollInstant(top = 0): void {
  if (typeof window === "undefined") return;
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo({ top, left: 0, behavior: "auto" });
  html.scrollTop = top;
  document.body.scrollTop = top;
  if (previousHtmlScrollBehavior == null) {
    html.style.scrollBehavior = previous;
  }
}

/** Sobre/Contato always return to the home hero. */
export function rememberHomeOrigin(): void {
  if (typeof window === "undefined" || !isHomeBoardMounted()) return;
  writeOrigin({ scrollY: 0 });
}

/**
 * Direct visits have no click origin. Fall back to the hero so exit does not
 * inherit a leftover project-gallery restore.
 */
export function ensureHomeOriginReturn(): void {
  writeOrigin({ scrollY: 0 });
}

export function peekHomeOriginReturn(): boolean {
  return skipStageRestore || readOrigin() != null;
}

export function clearHomeOriginReturn(): void {
  skipStageRestore = false;
  releaseScrollRestoration();
  releaseInstantScroll();
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Home: land on the hero immediately. About/Contact scroll must not carry
 * over, or the gallery smooth-scrolls back to the top.
 */
export function playQueuedHomeOrigin(): boolean {
  const origin = readOrigin();
  if (!origin) return false;

  skipStageRestore = true;
  holdScrollRestoration();
  holdInstantScroll();
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  clearStageSession();
  try {
    sessionStorage.removeItem(CASE_RETURN_KEY);
  } catch {
    // ignore
  }

  jumpScrollInstant(0);
  window.requestAnimationFrame(() => {
    jumpScrollInstant(0);
    window.requestAnimationFrame(() => jumpScrollInstant(0));
  });
  window.setTimeout(() => jumpScrollInstant(0), 0);
  window.setTimeout(() => {
    jumpScrollInstant(0);
    skipStageRestore = false;
    releaseScrollRestoration();
    releaseInstantScroll();
  }, 160);

  return true;
}
