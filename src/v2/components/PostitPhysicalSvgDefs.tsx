import { postitPhysical } from "../tokens/postit.physical";

type PostitPhysicalSvgDefsProps = {
  id?: string;
};

/**
 * @description Soft contact shadow for physical Post-its (reference: clean yellow papers).
 */
export function PostitPhysicalSvgDefs({
  id = postitPhysical.filterId,
}: PostitPhysicalSvgDefsProps) {
  const { shadow } = postitPhysical;

  return (
    <defs>
      <filter
        id={id}
        x="-40%"
        y="-40%"
        width="180%"
        height="180%"
        colorInterpolationFilters="sRGB"
      >
        <feDropShadow
          dx={shadow.dx}
          dy={shadow.dy}
          stdDeviation={shadow.blur}
          floodColor="#222222"
          floodOpacity={shadow.opacity}
        />
      </filter>
    </defs>
  );
}
