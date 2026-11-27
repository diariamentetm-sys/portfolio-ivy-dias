import { layoutWord } from "../glyphs/wordLayout";
import {
  postitFill,
  postitRectSize,
  postitTokens,
  postitTransform,
  postitVariation,
} from "../tokens/postit";
import { v2Theme } from "../tokens/theme";
import { PostitSvgDefs } from "./PostitSvgDefs";

type PixelWordmarkProps = {
  text: string;
  label?: string;
  className?: string;
  maxWidth?: string;
  maxHeight?: string;
  ink?: string;
};

/**
 * @description Monumental name built from physical Post-it pixels (1:1).
 */
export function PixelWordmark({
  text,
  label,
  className = "",
  maxWidth = "100%",
  maxHeight = "min(52svh, 520px)",
  ink = v2Theme.colors.ink,
}: PixelWordmarkProps) {
  const layout = layoutWord(text, ink);
  const unit = 10;
  const gapPx = v2Theme.pixelGap;
  const step = unit + gapPx;
  const size = postitRectSize(unit);
  const svgW = layout.width * step + 4;
  const svgH = layout.height * step + 4;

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
        viewBox={`-1 -1 ${svgW} ${svgH}`}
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
        <PostitSvgDefs />
        {layout.cells.map((cell, index) => {
          const variation = postitVariation(index);
          const x = cell.x * step;
          const y = cell.y * step;
          return (
            <rect
              key={`${cell.x}-${cell.y}-${index}`}
              x={x}
              y={y}
              width={size}
              height={size}
              fill={postitFill(cell.fill, variation.brightness)}
              filter={`url(#${postitTokens.filterId})`}
              transform={postitTransform(x, y, size, variation)}
            />
          );
        })}
      </svg>
    </div>
  );
}
