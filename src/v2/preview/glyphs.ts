export type GlyphPoint = {
  x: number;
  y: number;
  accent?: boolean;
};

export type LetterGlyph = {
  glyph: string;
  width: number;
  height: number;
  /** Extra space after this glyph, in tile units. */
  kerning: number;
  scale: number;
  points: GlyphPoint[];
};

/**
 * Hand-placed ivy.dc lettering traced from the 1672×941 mockup.
 * Coordinates are fractional tile origins, not a uniform matrix.
 * Tile pitch is one unit; notes are drawn slightly larger so stems overlap.
 */
export const IVY_DC_GLYPHS: LetterGlyph[] = [
  {
    glyph: "i",
    width: 1.04,
    height: 5.4,
    kerning: 0.58,
    scale: 1,
    points: [
      { x: 0.0, y: 0.13 },
      { x: 0.0, y: 1.35 },
      { x: 0.01, y: 2.35 },
      { x: -0.01, y: 3.32 },
      { x: 0.02, y: 4.29 },
    ],
  },
  {
    glyph: "v",
    width: 3.94,
    height: 5.4,
    kerning: 0.46,
    scale: 1,
    points: [
      { x: 0.0, y: 1.32 },
      { x: 2.9, y: 1.39 },
      { x: 0.35, y: 2.35 },
      { x: 2.55, y: 2.35 },
      { x: 0.71, y: 3.29 },
      { x: 2.23, y: 3.26 },
      { x: 1.0, y: 4.29 },
      { x: 1.77, y: 4.29 },
    ],
  },
  {
    glyph: "y",
    width: 3.78,
    height: 6.2,
    kerning: 0.28,
    scale: 1,
    points: [
      { x: 0.06, y: 1.16 },
      { x: 2.74, y: 1.03 },
      { x: 0.06, y: 2.23 },
      { x: 2.74, y: 2.29 },
      { x: 0.13, y: 3.06 },
      { x: 0.97, y: 3.23 },
      { x: 1.77, y: 3.16 },
      { x: 2.74, y: 3.29 },
      { x: 2.1, y: 4.16 },
      { x: 0.0, y: 4.87 },
      { x: 0.9, y: 5.03 },
      { x: 1.68, y: 5.13 },
    ],
  },
  {
    glyph: ".",
    width: 1.04,
    height: 5.4,
    kerning: 0.68,
    scale: 1,
    points: [{ x: 0.0, y: 4.03, accent: true }],
  },
  {
    glyph: "d",
    width: 3.7,
    height: 5.7,
    kerning: 0.58,
    scale: 1,
    points: [
      { x: 2.65, y: 0.03 },
      { x: 2.65, y: 0.94 },
      { x: 0.71, y: 1.45 },
      { x: 1.58, y: 1.45 },
      { x: 2.65, y: 1.9 },
      { x: 0.03, y: 2.35 },
      { x: 2.65, y: 2.84 },
      { x: 0.0, y: 3.26 },
      { x: 2.65, y: 3.84 },
      { x: 0.48, y: 4.23 },
      { x: 1.48, y: 4.29 },
      { x: 2.65, y: 4.58 },
    ],
  },
  {
    glyph: "c",
    width: 3.28,
    height: 5.4,
    kerning: 0,
    scale: 1,
    points: [
      { x: 0.08, y: 1.28 },
      { x: 1.08, y: 1.24 },
      { x: 2.08, y: 1.3 },
      { x: 0.0, y: 2.22 },
      { x: 0.02, y: 3.2 },
      { x: 0.22, y: 4.16 },
      { x: 1.22, y: 4.2 },
      { x: 2.18, y: 4.18 },
    ],
  },
];

export type PlacedTile = GlyphPoint & {
  id: string;
  glyph: string;
  index: number;
};

export function layoutIvyDc(glyphs: LetterGlyph[] = IVY_DC_GLYPHS): {
  tiles: PlacedTile[];
  width: number;
  height: number;
} {
  const tiles: PlacedTile[] = [];
  let cursor = 0;
  let height = 0;
  let index = 0;

  for (const glyph of glyphs) {
    for (const point of glyph.points) {
      tiles.push({
        ...point,
        x: cursor + point.x * glyph.scale,
        y: point.y * glyph.scale,
        id: `${glyph.glyph}-${index}`,
        glyph: glyph.glyph,
        index,
      });
      index += 1;
    }
    cursor += glyph.width * glyph.scale + glyph.kerning;
    height = Math.max(height, glyph.height * glyph.scale);
  }

  return { tiles, width: cursor, height };
}
