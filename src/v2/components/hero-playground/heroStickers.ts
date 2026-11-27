import type { NavZoomKey } from "../../motion/navPostitZoom";
import { NAV_POSTIT_COLOR } from "../../motion/navPostitZoom";

export type HeroStickerNavKey = Extract<
  NavZoomKey,
  "about" | "journal" | "contact" | "testimonials"
>;

export type LabelSide = "below" | "above" | "left" | "right";

export type HeroStickerClusterDef = {
  id: HeroStickerNavKey;
  href: string;
  label: { pt: string; en: string };
  labelSide: LabelSide;
  labelRotate: number;
  src: string;
  alt: string;
  rotate: number;
  color: string;
};

export type HeroDecorDef = {
  id: string;
  src: string;
  alt: string;
  rotate: number;
  nav?: HeroStickerNavKey;
};

/** Nav sticker definitions (positions from hero-layout.json boxes). */
export const HERO_NAV_CLUSTERS: HeroStickerClusterDef[] = [
  {
    id: "about",
    href: "/about",
    label: { pt: "SOBRE", en: "ABOUT" },
    labelSide: "below",
    labelRotate: -6,
    src: "/images/v2/hero/bobs.png?v=2",
    alt: "figurinha hamster",
    rotate: -8,
    color: NAV_POSTIT_COLOR.about,
  },
  {
    id: "contact",
    href: "/contact",
    label: { pt: "CONTATO", en: "CONTACT" },
    labelSide: "above",
    labelRotate: 5,
    src: "/images/v2/hero/boa-noiti.png",
    alt: "figurinha boa noite",
    rotate: 4,
    color: NAV_POSTIT_COLOR.contact,
  },
  {
    id: "journal",
    href: "/entre-jornadas",
    label: { pt: "ENTRE JORNADAS", en: "BETWEEN JOURNEYS" },
    labelSide: "left",
    labelRotate: -4,
    src: "/images/v2/hero/interruptor.png",
    alt: "figurinha good idea bad idea",
    rotate: 6,
    color: NAV_POSTIT_COLOR.journal,
  },
];

export const HERO_DOG_DECOR: HeroDecorDef = {
  id: "cao",
  src: "/images/v2/hero/cao.png",
  alt: "",
  rotate: 10,
};

export const TESTIMONIALS_HREF = "/testimonials";

export type SceneBreakpoint = "mobile" | "tablet" | "desktop";

export function sceneBreakpoint(boardWidth: number): SceneBreakpoint {
  if (boardWidth < 640) return "mobile";
  if (boardWidth < 1024) return "tablet";
  return "desktop";
}
