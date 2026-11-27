import ivyDcCoordinates from "./ivyDcCoordinates.json";
import {
  glyphWidth,
  POSTIT_FONT,
  POSTIT_FONT_META,
  POSTIT_FONT_ROWS,
  resolveGlyph,
  type PostItGlyph,
} from "../typography/postit-font";

export type { PostItGlyph };
export { POSTIT_FONT as POSTIT_GLYPHS };

export const POSTIT_TYPO = {
  tileSize: POSTIT_FONT_META.tileSize,
  gridGap: POSTIT_FONT_META.gridGap,
  rows: POSTIT_FONT_ROWS,
  letterGap: POSTIT_FONT_META.letterGap,
  padX: POSTIT_FONT_META.padX,
  padY: POSTIT_FONT_META.padY,
} as const;

export type PostItTile = {
  letter: string;
  col: number;
  row: number;
};

export type PostItWordLayout = {
  text: string;
  tiles: PostItTile[];
  /** Grid columns occupied (including gaps). */
  gridWidth: number;
  gridHeight: number;
};

export type LayoutPostItOptions = {
  /** Default `lower` — same casing + glyph face as ivy.dc. */
  case?: "lower" | "upper" | "preserve";
};

/**
 * Pack text into ivy.dc-style tiles (gap 0 inside glyph, 1 col between letters).
 */
export function layoutPostItText(
  raw: string,
  options: LayoutPostItOptions = {},
): PostItWordLayout {
  const normalized = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const text =
    options.case === "preserve"
      ? normalized
      : options.case === "upper"
        ? normalized.toUpperCase()
        : normalized.toLowerCase();

  const tiles: PostItTile[] = [];
  let cursorX = 0;

  for (const char of text) {
    if (char === " ") {
      cursorX += POSTIT_FONT_META.spaceAdvance;
      continue;
    }

    const glyph = resolveGlyph(char);
    if (!glyph) continue;

    const width = glyphWidth(glyph);
    glyph.forEach((row, rowIndex) => {
      for (let col = 0; col < row.length; col++) {
        if (row[col] !== "1") continue;
        tiles.push({ letter: char, col: cursorX + col, row: rowIndex });
      }
    });
    cursorX += width + POSTIT_TYPO.letterGap;
  }

  return {
    text,
    tiles,
    gridWidth: Math.max(cursorX - POSTIT_TYPO.letterGap, 1),
    gridHeight: POSTIT_FONT_ROWS,
  };
}

/** Exact ivy.dc tile list from coordinates.json (canonical hero). */
export function ivyDcTiles(): PostItTile[] {
  return ivyDcCoordinates.activeTiles as PostItTile[];
}

export function ivyDcMeta() {
  return {
    tileSize: ivyDcCoordinates.tileSize as number,
    origin: ivyDcCoordinates.origin as { x: number; y: number },
    canvas: ivyDcCoordinates.canvas as { width: number; height: number },
    text: ivyDcCoordinates.text as string,
    count: ivyDcCoordinates.activeTiles.length,
  };
}
