import { v2Theme } from "../tokens/theme";

export type NavZoomKey = "about" | "testimonials" | "journal" | "contact";

/** Post-it ink that expands when leaving via each nav item. */
export const NAV_POSTIT_COLOR: Record<NavZoomKey, string> = {
  about: v2Theme.nav.about,
  testimonials: v2Theme.nav.testimonials,
  journal: v2Theme.nav.journal,
  contact: v2Theme.nav.contact,
};

export type PostitOrigin = {
  x: number;
  y: number;
  size: number;
  /** Paper tilt cloned from the source tile. */
  rotate: number;
  shadow: string;
  filter: string;
  /** Source tile — hidden while the twin flies so it feels like the same paper. */
  sourceEl: HTMLElement | null;
};

function parseRotateDeg(el: HTMLElement): number {
  const fromStyle = /rotate\((-?[\d.]+)deg\)/.exec(el.style.transform);
  if (fromStyle) return Number.parseFloat(fromStyle[1]);

  const matrix = getComputedStyle(el).transform;
  if (!matrix || matrix === "none") return 0;
  const match = /matrix\(([^)]+)\)/.exec(matrix);
  if (!match) return 0;
  const [a, b] = match[1].split(",").map((part) => Number.parseFloat(part.trim()));
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return (Math.atan2(b, a) * 180) / Math.PI;
}

function isInViewport(rect: DOMRect): boolean {
  return (
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < window.innerHeight &&
    rect.left < window.innerWidth
  );
}

/**
 * Pick a name Post-it matching `color` (prefer visible, random among matches)
 * and capture its live paper look for a twin zoom.
 */
export function findNamePostitOrigin(
  preferredColor: string,
  fallback?: { x: number; y: number },
): PostitOrigin {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>("[data-name-pixel]"),
  );
  const normalized = preferredColor.toLowerCase();

  const colorMatches = nodes.filter(
    (node) => (node.dataset.postitColor ?? "").toLowerCase() === normalized,
  );
  const pool = (colorMatches.length ? colorMatches : nodes).filter((node) =>
    isInViewport(node.getBoundingClientRect()),
  );
  const candidates = pool.length
    ? pool
    : colorMatches.length
      ? colorMatches
      : nodes;

  const match =
    candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : null;

  if (match) {
    const rect = match.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height, 12);
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      size,
      rotate: parseRotateDeg(match),
      shadow: match.style.boxShadow || getComputedStyle(match).boxShadow,
      filter: match.style.filter || getComputedStyle(match).filter || "none",
      sourceEl: match,
    };
  }

  return {
    x: fallback?.x ?? window.innerWidth / 2,
    y: fallback?.y ?? window.innerHeight * 0.42,
    size: 14,
    rotate: 0,
    shadow: "var(--v2-postit-shadow)",
    filter: "none",
    sourceEl: null,
  };
}
