import type { HeroNamePixel } from "../components/hero-playground/types";
import { PAPER_LAVENDER, PAPER_LIME } from "./paper";

function snapPixel(value: number): number {
  const rounded = Math.round(value);
  return Math.abs(value - rounded) < 0.03 ? rounded : value;
}

/** Seed interactive papers from the live preview lettering, in board percentages. */
export function buildPreviewLetteringPixels(board: HTMLElement): HeroNamePixel[] {
  const boardBox = board.getBoundingClientRect();
  if (boardBox.width < 80 || boardBox.height < 80) return [];

  const tiles = Array.from(
    document.querySelectorAll<HTMLElement>("[data-lettering-tile]"),
  );
  if (tiles.length === 0) return [];
  if (tiles.some((tile) => tile instanceof HTMLImageElement && !tile.complete)) {
    return [];
  }

  return tiles.map((tile, index) => {
    const rect = tile.getBoundingClientRect();
    const left = snapPixel(rect.left);
    const top = snapPixel(rect.top);
    const width = snapPixel(rect.width);
    const height = snapPixel(rect.height);
    const x = ((left + width / 2 - boardBox.left) / boardBox.width) * 100;
    const y = ((top + height / 2 - boardBox.top) / boardBox.height) * 100;
    const size = (width / boardBox.width) * 100;
    const paperH = (height / boardBox.width) * 100;
    const letter = tile.dataset.letter ?? "";
    const z = Number(tile.dataset.paper ?? index);

    return {
      id: `lettering-${tile.dataset.letteringId ?? index}`,
      kind: "namePixel",
      x,
      y,
      homeX: x,
      homeY: y,
      color: letter === "." ? PAPER_LIME : PAPER_LAVENDER,
      rotate: 0,
      size,
      paperH,
      paperSrc: tile.dataset.paperSrc,
      z: Number.isFinite(z) ? z : index,
      shade: 1,
      shadow: "none",
      letter,
    };
  });
}
