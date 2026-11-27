import type { CSSProperties } from "react";
import heroLayoutJson from "./hero-layout.json";

export type HeroBox = { x: number; y: number; w: number; h: number };

export type HeroLayoutElement = {
  id: string;
  type: string;
  box: HeroBox;
  layer: number;
  rotationDeg?: number;
};

export const HERO_LAYOUT = heroLayoutJson;

export const HERO_REF_WIDTH = HERO_LAYOUT.reference.width;
export const HERO_REF_HEIGHT = HERO_LAYOUT.reference.height;
export const HERO_DESKTOP_MIN = HERO_LAYOUT.layout.desktop.minWidth;

/** Elements that are editor chrome in the guia — do not render on the public page. */
const EDITOR_UI_IDS = new Set(["left-toolbar", "left-undo"]);

/** Header chrome already owned by SiteHeader — boxes are reference only. */
const HEADER_IDS = new Set(["brand", "nav-left", "nav-right"]);

const byId = new Map(
  HERO_LAYOUT.elements.map((el) => [el.id, el as HeroLayoutElement]),
);

export function getHeroElement(id: string): HeroLayoutElement | undefined {
  return byId.get(id);
}

export function isPublicHeroElement(el: HeroLayoutElement): boolean {
  return !EDITOR_UI_IDS.has(el.id) && !HEADER_IDS.has(el.id);
}

/**
 * Layout box as % of the 1366×641 design plane (contain-coordinate-space).
 * Motion must never mutate these values — apply transforms on an inner node.
 */
export function layoutBoxStyle(
  box: HeroBox,
  layer: number,
  extras?: CSSProperties,
): CSSProperties {
  return {
    position: "absolute",
    left: `${(box.x / HERO_REF_WIDTH) * 100}%`,
    top: `${(box.y / HERO_REF_HEIGHT) * 100}%`,
    width: `${(box.w / HERO_REF_WIDTH) * 100}%`,
    height: `${(box.h / HERO_REF_HEIGHT) * 100}%`,
    zIndex: layer,
    ...extras,
  };
}

export function layoutElementStyle(
  id: string,
  extras?: CSSProperties,
): CSSProperties | null {
  const el = getHeroElement(id);
  if (!el) return null;
  return layoutBoxStyle(el.box, el.layer, extras);
}

/** Contain-scale so the whole plane fits the host without distorting ratios. */
export function containPlaneScale(
  hostWidth: number,
  hostHeight: number,
  refW = HERO_REF_WIDTH,
  refH = HERO_REF_HEIGHT,
): number {
  if (hostWidth < 8 || hostHeight < 8) return 1;
  return Math.min(hostWidth / refW, hostHeight / refH);
}
