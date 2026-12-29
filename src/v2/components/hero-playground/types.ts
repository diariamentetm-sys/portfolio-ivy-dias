export type HeroTool =
  | "select"
  | "text"
  | "sticky"
  | "shapes"
  | "connect"
  | "pen"
  | "stamp"
  | "add";

/** Curated workshop stamps — Miro/FigJam toy language. */
export const HERO_STAMPS = ["🔥", "👍", "⭐", "✅", "💡", "🎯"] as const;

export type HeroStampEmoji = (typeof HERO_STAMPS)[number];

export type HeroPoint = { x: number; y: number };

export type HeroSticky = {
  id: string;
  kind: "sticky";
  x: number;
  y: number;
  text: string;
  color: string;
  rotate: number;
  /** When set, sticky matches ivy.DC name Post-it tile size (% of board width). */
  sizePct?: number;
  /** Workshop Depoimentos — full quote unlocked via zoom. */
  peer?: string;
  role?: string;
  quote?: string;
};

export type HeroText = {
  id: string;
  kind: "text";
  x: number;
  y: number;
  text: string;
};

export type HeroPetName = "Bibi" | "Belinha";

export type HeroShape = {
  id: string;
  kind: "shape";
  x: number;
  y: number;
  shape: "rect" | "circle";
  color: string;
  /** Filled black host for Bibi (rect) or Belinha (circle). Size as % of board width. */
  petName?: HeroPetName;
  sizePct?: number;
};

export function isMatilhaShape(
  item: HeroItem,
): item is HeroShape & { sizePct: number } {
  return (
    item.kind === "shape" &&
    typeof item.sizePct === "number" &&
    item.sizePct > 0
  );
}

export function petForShape(shape: "rect" | "circle"): HeroPetName {
  return shape === "circle" ? "Belinha" : "Bibi";
}

export type HeroConnector = {
  id: string;
  kind: "connector";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type HeroStroke = {
  id: string;
  kind: "stroke";
  points: HeroPoint[];
  color: string;
};

export type HeroNamePixel = {
  id: string;
  kind: "namePixel";
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  color: string;
  rotate: number;
  size: number;
  z: number;
  shade: number;
  shadow: string;
  letter: string;
  /** Preview lettering only: photographed paper height as % of board width. */
  paperH?: number;
  /** Preview lettering only: extracted paper cutout. */
  paperSrc?: string;
};

export type HeroStamp = {
  id: string;
  kind: "stamp";
  x: number;
  y: number;
  emoji: HeroStampEmoji;
  rotate: number;
};

export type HeroItem =
  | HeroSticky
  | HeroText
  | HeroShape
  | HeroConnector
  | HeroStroke
  | HeroNamePixel
  | HeroStamp;

export function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
