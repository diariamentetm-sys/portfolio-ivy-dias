import { layoutPostItText, POSTIT_TYPO } from "../../data/postitGlyphs";
import { projectVisuals } from "../../data/projectVisuals";
import { paperLook, POSTIT_PINK, POSTIT_YELLOW } from "../PostItTypography";
import { v2Theme } from "../../tokens/theme";
import { createId, type HeroNamePixel } from "./types";

/** Map name letters to nav zoom colors so each destination expands from a matching tile. */
function nameTileColor(letter: string): string {
  if (letter === ".") return POSTIT_PINK;
  if (letter === "C") return v2Theme.colors.lime;
  return POSTIT_YELLOW;
}

export type BoardSize = {
  width: number;
  height: number;
};

/** Name slot rect in board-local px — keeps ivy.DC inside the composition. */
export type NameAnchor = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const BRAND = "ivy.DC";

/**
 * Same contain-fit factor as ProjectStage (`* 0.98`) so hero tiles stay on the
 * same scale as project wordmarks.
 */
const NAME_FIT = 0.98;

/** Approximate content column width used by ProjectStage (gutters aside). */
function stageSlotSize(board: BoardSize): { width: number; height: number } {
  const viewportH =
    typeof window !== "undefined" ? window.innerHeight : board.height;
  return {
    width: Math.max(board.width * 0.92, 280),
    height: Math.min(viewportH * 0.34, 300),
  };
}

/**
 * Tile scale of the first project title (petrobras) — same contain-fit
 * ProjectStage uses for that wordmark into `min(34svh, 300px)` × content width.
 */
export function projectTitleScale(board: BoardSize): number {
  const reference =
    projectVisuals[0]?.displayName ?? projectVisuals[0]?.heroName ?? "petrobras";
  const layout = layoutPostItText(reference);
  const contentW = Math.max(layout.gridWidth, 1) * POSTIT_TYPO.tileSize;
  const contentH = Math.max(layout.gridHeight, 1) * POSTIT_TYPO.tileSize;
  const slot = stageSlotSize(board);
  return Math.min(slot.width / contentW, slot.height / contentH) * NAME_FIT;
}

/** Shared scale so workshop quote tiles match the ivy.DC name Post-its. */
export function heroNameScale(board: BoardSize): number {
  return projectTitleScale(board);
}

/**
 * @description Seed ivy.DC Post-its (postit-font) inside the hero name slot.
 * Scale matches ProjectStage title tiles; the slot only clamps overflow.
 */
export function buildNamePixels(
  board: BoardSize,
  anchor?: NameAnchor,
): HeroNamePixel[] {
  const word = layoutPostItText(BRAND, { case: "preserve" });
  const tileSize = POSTIT_TYPO.tileSize;
  const contentW = word.gridWidth * tileSize;
  const contentH = word.gridHeight * tileSize;
  const canvasW = contentW + POSTIT_TYPO.padX * 2;
  const canvasH = contentH + POSTIT_TYPO.padY * 2;

  const targetScale = projectTitleScale(board);
  const slotMax = anchor
    ? Math.min(anchor.width / contentW, anchor.height / contentH) * NAME_FIT
    : Number.POSITIVE_INFINITY;
  const scale = Math.min(targetScale, slotMax);
  const drawW = canvasW * scale;
  const drawH = canvasH * scale;

  const originX = anchor
    ? anchor.left + (anchor.width - drawW) / 2
    : (board.width - drawW) / 2;
  const originY = anchor
    ? anchor.top + (anchor.height - drawH) / 2
    : board.height * 0.47 - drawH / 2;

  return word.tiles.map((tile, index) => {
    const look = paperLook(index);
    const leftPx =
      originX + (POSTIT_TYPO.padX + tile.col * tileSize) * scale;
    const topPx =
      originY + (POSTIT_TYPO.padY + tile.row * tileSize) * scale;
    const sizePx = tileSize * scale;
    const cx = leftPx + sizePx / 2;
    const cy = topPx + sizePx / 2;
    const x = (cx / board.width) * 100;
    const y = (cy / board.height) * 100;

    return {
      id: createId("name"),
      kind: "namePixel" as const,
      x,
      y,
      homeX: x,
      homeY: y,
      color: nameTileColor(tile.letter),
      rotate: look.rotate,
      size: (sizePx / board.width) * 100,
      z: index,
      shade: look.shade,
      shadow: `${look.shadowX}px ${look.shadowY}px ${look.shadowBlur}px rgba(0,0,0,${look.shadowAlpha})`,
      letter: tile.letter,
    };
  });
}

function readNameAnchor(board: HTMLElement): NameAnchor | undefined {
  const slot = document.querySelector<HTMLElement>(".v2-hero-name-slot");
  if (!slot) return undefined;
  const boardRect = board.getBoundingClientRect();
  const slotRect = slot.getBoundingClientRect();
  if (slotRect.width < 40 || slotRect.height < 40) return undefined;
  return {
    left: slotRect.left - boardRect.left,
    top: slotRect.top - boardRect.top,
    width: slotRect.width,
    height: slotRect.height,
  };
}

/** Build name pixels anchored to the live `.v2-hero-name-slot` when possible. */
export function buildNamePixelsForBoard(board: HTMLElement): HeroNamePixel[] {
  const rect = board.getBoundingClientRect();
  return buildNamePixels(
    { width: rect.width, height: rect.height },
    readNameAnchor(board),
  );
}

/** Fallback before the board is measured. */
export function estimateBoardSize(): BoardSize {
  if (typeof window === "undefined") {
    return { width: 1440, height: 900 };
  }
  return {
    width: Math.max(window.innerWidth, 320),
    height: Math.max(window.innerHeight, 480),
  };
}
