import { postitTokens } from "../tokens/postit";

type PostitSvgDefsProps = {
  /** `full` = grain + shadow (static marks); `lift` = shadow only (morph pool). */
  variant?: "full" | "lift";
};

/**
 * @description Shared SVG paper grain + soft lift shadow for Post-it pixels.
 */
export function PostitSvgDefs({ variant = "full" }: PostitSvgDefsProps) {
  const { filterId, shadow } = postitTokens;
  const id = variant === "lift" ? `${filterId}-lift` : filterId;

  return (
    <defs>
      <filter
        id={id}
        x="-35%"
        y="-35%"
        width="170%"
        height="170%"
        colorInterpolationFilters="sRGB"
      >
        {variant === "full" ? (
          <>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="1.15"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="0 0 0 0 0.55
                      0 0 0 0 0.55
                      0 0 0 0 0.55
                      0 0 0 0.055 0"
              result="grain"
            />
            <feBlend
              in="SourceGraphic"
              in2="grain"
              mode="soft-light"
              result="paper"
            />
            <feDropShadow
              in="paper"
              dx={shadow.dx}
              dy={shadow.dy}
              stdDeviation={shadow.blur}
              floodColor="#222222"
              floodOpacity={shadow.opacity}
            />
          </>
        ) : (
          <feDropShadow
            dx={shadow.dx}
            dy={shadow.dy}
            stdDeviation={shadow.blur}
            floodColor="#222222"
            floodOpacity={shadow.opacity}
          />
        )}
      </filter>
    </defs>
  );
}
