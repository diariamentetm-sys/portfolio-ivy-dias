import {
  getHeroElement,
  type HeroBox,
  type HeroLayoutElement,
} from "./heroLayout";
import {
  sceneBreakpoint,
  type SceneBreakpoint,
} from "../components/hero-playground/heroStickers";

export type { SceneBreakpoint };

/** Mobile / tablet compositions — same 1366×641 space, different placement (not uniform shrink). */
const OVERRIDES: Record<
  Exclude<SceneBreakpoint, "desktop">,
  Record<string, HeroBox>
> = {
  /**
   * ~380px phones: portrait board (CSS fills viewport height).
   * Bands — top stickers → ivy.DC mid-height → roles → bottom clusters/scroll.
   * Title inset from left so the tool rail doesn’t clip the “i”.
   */
  mobile: {
    "hero-title": { x: 48, y: 110, w: 1270, h: 280 },
    "hero-roles": { x: 120, y: 325, w: 1120, h: 52 },
    "scroll-hint": { x: 430, y: 565, w: 500, h: 60 },
    /* Mobile stickers ~25% larger than prior short boxes; labels below. */
    "about-hamster": { x: 80, y: 10, w: 340, h: 90 },
    "about-label": { x: 120, y: 102, w: 200, h: 28 },
    "contact-person": { x: 960, y: 10, w: 370, h: 95 },
    "contact-label": { x: 1020, y: 108, w: 220, h: 28 },
    "journeys-sticker": { x: 1020, y: 450, w: 320, h: 85 },
    "journeys-label": { x: 980, y: 543, w: 340, h: 70 },
    "testimonials-lips": { x: 110, y: 435, w: 85, h: 78 },
    "testimonials-stars": { x: 185, y: 440, w: 85, h: 90 },
    "testimonials-label": { x: 90, y: 495, w: 240, h: 40 },
    "testimonials-mini-notes": { x: 90, y: 530, w: 260, h: 95 },
    "testimonials-arrow-circle": { x: 50, y: 420, w: 280, h: 150 },
  },
  tablet: {
    "hero-title": { x: 180, y: 130, w: 1006, h: 240 },
    "hero-roles": { x: 300, y: 405, w: 760, h: 36 },
    "scroll-hint": { x: 630, y: 510, w: 100, h: 90 },
    "about-hamster": { x: 150, y: 70, w: 120, h: 120 },
    "about-label": { x: 165, y: 180, w: 110, h: 40 },
    "contact-person": { x: 1140, y: 80, w: 140, h: 140 },
    "contact-label": { x: 1130, y: 50, w: 140, h: 38 },
    "journeys-sticker": { x: 1160, y: 420, w: 130, h: 120 },
    "journeys-label": { x: 980, y: 450, w: 220, h: 80 },
    /* Depoimentos +50px vs prior tablet composition */
    "testimonials-lips": { x: 200, y: 340, w: 70, h: 65 },
    "testimonials-stars": { x: 255, y: 345, w: 70, h: 75 },
    "testimonials-label": { x: 120, y: 400, w: 200, h: 44 },
    "testimonials-mini-notes": { x: 170, y: 445, w: 140, h: 105 },
    "testimonials-arrow-circle": { x: 90, y: 370, w: 260, h: 220 },
  },
};

/**
 * Presence roam anchors — one peer floating on each Depoimentos post-it
 * (2×2 grid inside testimonials-mini-notes).
 */
export const PRESENCE_SLOTS: Record<
  SceneBreakpoint,
  ReadonlyArray<{ x: number; y: number }>
> = {
  desktop: [
    { x: 12.5, y: 66 },
    { x: 16.4, y: 65.5 },
    { x: 12.9, y: 73 },
    { x: 16.7, y: 73.5 },
  ],
  tablet: [
    { x: 14.3, y: 72.8 },
    { x: 18.8, y: 72.3 },
    { x: 14.7, y: 80.3 },
    { x: 19.2, y: 81.3 },
  ],
  mobile: [
    { x: 10, y: 86 },
    { x: 18.4, y: 85.5 },
    { x: 10.8, y: 92.5 },
    { x: 19.2, y: 93 },
  ],
};

export function resolveHeroBreakpoint(
  boardWidth: number,
): SceneBreakpoint {
  return sceneBreakpoint(boardWidth);
}

export function getResponsiveHeroElement(
  id: string,
  breakpoint: SceneBreakpoint,
): HeroLayoutElement | undefined {
  const base = getHeroElement(id);
  if (!base) return undefined;
  if (breakpoint === "desktop") return base;
  const box = OVERRIDES[breakpoint][id];
  if (!box) return base;
  return { ...base, box };
}
