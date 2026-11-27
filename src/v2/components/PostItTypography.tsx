import { useMemo, type CSSProperties } from "react";
import {
  ivyDcMeta,
  ivyDcTiles,
  layoutPostItText,
  POSTIT_TYPO,
  type PostItTile,
} from "../data/postitGlyphs";

const YELLOW = "#FFE32B";
const PINK = "#FF58A4";

type PaperLook = {
  rotate: number;
  scale: number;
  shade: number;
  shadowX: number;
  shadowY: number;
  shadowBlur: number;
  shadowAlpha: number;
};

function paperLook(index: number): PaperLook {
  const n = (index * 17 + 11) % 100;
  const rotate = ((n % 21) - 10) * 0.42;
  const scale = 0.94 + (n % 9) * 0.007;
  const shade = 0.9 + (n % 8) * 0.018;
  const shadowX = 1.2 + (n % 5) * 0.35;
  const shadowY = 2.4 + (n % 6) * 0.45;
  const shadowBlur = 2.8 + (n % 5) * 0.55;
  const shadowAlpha = 0.18 + (n % 7) * 0.02;
  return { rotate, scale, shade, shadowX, shadowY, shadowBlur, shadowAlpha };
}

function tileFill(letter: string, color: string) {
  /** Brand accent for period — matches approved ivy.dc. */
  if (letter === ".") return PINK;
  return color;
}

export type PostItTypographyProps = {
  /** Any word — uses `postit-font` atlas (ivy.dc glyphs frozen). */
  text?: string;
  /** Paper fill for active tiles (default yellow). */
  color?: string;
  /** Staggered entrance of individual Post-its. */
  animated?: boolean;
  /**
   * `fluid` — scales to container (keeps square tiles).
   * `natural` — locks tile 38px for side-by-side validation.
   */
  fit?: "fluid" | "natural";
  /** Force exact ivy.dc coordinates.json layout (hero). */
  exactIvyDc?: boolean;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
};

/**
 * Physical post-it wordmark — same tiles/paperLook as ivy.dc.
 * Brand lockup: `ivy.DC` (mixed case). Other titles: lowercase via text prop.
 */
export function PostItTypography({
  text,
  color = YELLOW,
  animated = false,
  fit = "fluid",
  exactIvyDc = false,
  className = "",
  style,
  "aria-label": ariaLabel,
}: PostItTypographyProps) {
  const layout = useMemo(() => {
    /** Legacy POC only — all-lowercase coordinates.json lockup. */
    if (exactIvyDc) {
      const meta = ivyDcMeta();
      return {
        tiles: ivyDcTiles(),
        canvasW: meta.canvas.width,
        canvasH: meta.canvas.height,
        originX: meta.origin.x,
        originY: meta.origin.y,
        tileSize: meta.tileSize,
        label: meta.text,
      };
    }

    /** Preserve caller casing so `ivy.DC` keeps capital D/C. */
    const word = layoutPostItText(text ?? "", { case: "preserve" });
    const tileSize = POSTIT_TYPO.tileSize;
    const contentW = word.gridWidth * tileSize;
    const contentH = word.gridHeight * tileSize;
    return {
      tiles: word.tiles as PostItTile[],
      canvasW: contentW + POSTIT_TYPO.padX * 2,
      canvasH: contentH + POSTIT_TYPO.padY * 2,
      originX: POSTIT_TYPO.padX,
      originY: POSTIT_TYPO.padY,
      tileSize,
      label: word.text,
    };
  }, [exactIvyDc, text]);

  const boardStyle: CSSProperties =
    fit === "natural"
      ? {
          position: "relative",
          width: layout.canvasW,
          height: layout.canvasH,
          marginInline: "auto",
          flexShrink: 0,
          ...style,
        }
      : {
          position: "relative",
          width: "100%",
          maxWidth: layout.canvasW,
          aspectRatio: `${layout.canvasW} / ${layout.canvasH}`,
          marginInline: "auto",
          ...style,
        };

  return (
    <div
      className={className}
      role="img"
      aria-label={ariaLabel ?? layout.label}
      style={boardStyle}
    >
      {layout.tiles.map((tile, index) => {
        const look = paperLook(index);
        const fill = tileFill(tile.letter, color);
        const leftPct =
          ((layout.originX + tile.col * layout.tileSize) / layout.canvasW) *
          100;
        const topPct =
          ((layout.originY + tile.row * layout.tileSize) / layout.canvasH) *
          100;
        const sizePct = (layout.tileSize / layout.canvasW) * 100;
        const delayMs = animated ? Math.min(index * 12, 480) : 0;

        return (
          <div
            key={`${tile.letter}-${tile.col}-${tile.row}-${index}`}
            className="v2-postit"
            aria-hidden
            style={{
              position: "absolute",
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${sizePct}%`,
              aspectRatio: "1",
              background: fill,
              borderRadius: 0,
              boxShadow: `${look.shadowX}px ${look.shadowY}px ${look.shadowBlur}px rgba(0,0,0,${look.shadowAlpha})`,
              transform: `rotate(${look.rotate * 0.2}deg) scale(${1 + (look.scale - 1) * 0.2})`,
              filter: `brightness(${look.shade})`,
              zIndex: 1 + (index % 3),
              ...(animated
                ? {
                    animation: `v2-postit-in 420ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both`,
                  }
                : null),
            }}
          />
        );
      })}
    </div>
  );
}

/** Shared look helpers for morph stage (same paper as ivy.dc). */
export { paperLook, tileFill, YELLOW as POSTIT_YELLOW, PINK as POSTIT_PINK };

export const ivyDcTileCount = ivyDcMeta().count;
