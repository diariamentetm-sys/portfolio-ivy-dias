import { layoutWord } from "../glyphs/wordLayout";
import { postitFill } from "../tokens/postit";
import {
  postitPhysical,
  postitPhysicalSize,
  postitPhysicalTransform,
  postitPhysicalVariation,
} from "../tokens/postit.physical";
import { v2Theme } from "../tokens/theme";
import { PostitPhysicalSvgDefs } from "./PostitPhysicalSvgDefs";

type PixelWordmarkPhysicalProps = {
  text: string;
  label?: string;
  className?: string;
  maxWidth?: string;
  maxHeight?: string;
  /** Active paper color — yellow by default (silhouette on canvas). */
  paper?: string;
};

/**
 * @description Typographic installation of physical yellow Post-its (POC Versão B).
 * Matches the reference: clean papers, soft shadow, hand-placed micro offsets.
 */
export function PixelWordmarkPhysical({
  text,
  label,
  className = "",
  maxWidth = "100%",
  maxHeight = "min(52svh, 520px)",
  paper = v2Theme.colors.yellow,
}: PixelWordmarkPhysicalProps) {
  // Uniform paper color (i-dot stays brand pink via layoutWord accent).
  const layout = layoutWord(text, paper);
  const unit = 10;
  const step = unit + v2Theme.pixelGap;
  const baseSize = postitPhysicalSize(unit);
  const pad = 5;
  const svgW = layout.width * step + pad * 2;
  const svgH = layout.height * step + pad * 2;

  return (
    <div
      className={className}
      style={{
        width: "100%",
        maxWidth,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        lineHeight: 0,
      }}
    >
      <svg
        viewBox={`${-pad} ${-pad} ${svgW} ${svgH}`}
        role="img"
        aria-label={label ?? text}
        focusable="false"
        overflow="visible"
        style={{
          display: "block",
          width: "auto",
          height: "auto",
          maxWidth: "100%",
          maxHeight,
        }}
      >
        <title>{label ?? text}</title>
        <PostitPhysicalSvgDefs />
        {layout.cells.map((cell, index) => {
          const variation = postitPhysicalVariation(index);
          const x = cell.x * step;
          const y = cell.y * step;
          return (
            <rect
              key={`${cell.x}-${cell.y}-${index}`}
              x={x}
              y={y}
              width={baseSize}
              height={baseSize}
              fill={postitFill(cell.fill, variation.brightness)}
              filter={`url(#${postitPhysical.filterId})`}
              transform={postitPhysicalTransform(x, y, baseSize, variation)}
            />
          );
        })}
      </svg>
    </div>
  );
}
