import { MiroUserChip, MIRO_CANVAS_SLOTS } from "../ui/MiroUserChip";

type CanvasBlock = {
  label: string;
  body: string;
};

type ProductCanvasProps = {
  title?: string;
  blocks: readonly CanvasBlock[];
  /** Collaborators “navigating” the board — Miro-style cursors. */
  navigators?: readonly string[];
  /** Analogous sticky palette around the case stage color. */
  stickyColors?: readonly string[];
};

/** Sticky fills — analogous greens around RiskAI lime (#C8E66B). */
const STICKY_GREENS = [
  "#E8F5A0",
  "#D4ED6E",
  "#C8E66B",
  "#B5DB55",
  "#A3CF45",
  "#C5E1A5",
  "#DCE775",
  "#CDDC39",
  "#AED581",
  "#9CCC65",
  "#8BC34A",
  "#7CB342",
] as const;

/**
 * @description Product Canvas board — Miro-like quadrants + optional floating navigators.
 * @usedBy RiskaiPage | UnileverPage
 */
export function ProductCanvas({
  title,
  blocks,
  navigators = [],
  stickyColors = STICKY_GREENS,
}: ProductCanvasProps) {
  const palette = stickyColors.length > 0 ? stickyColors : STICKY_GREENS;

  return (
    <div className="product-canvas">
      {title ? (
        <div className="product-canvas__title">
          <p className="eyebrow">{title}</p>
        </div>
      ) : null}

      <div className="product-canvas__board">
        <div className="product-canvas__grid">
          {blocks.map((block, index) => {
            const sticky = palette[index % palette.length];

            return (
              <article key={block.label} className="product-canvas__cell">
                <header className="product-canvas__cell-head">
                  <span className="product-canvas__index" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="product-canvas__label">{block.label}</h3>
                </header>
                <div
                  className="product-canvas__sticky"
                  style={{
                    backgroundColor: sticky,
                    ["--sticky-rotate" as string]: `${(index % 2 === 0 ? -1.4 : 1.6) + (index % 3) * 0.35}deg`,
                  }}
                >
                  <p>{block.body}</p>
                </div>
              </article>
            );
          })}
        </div>

        {navigators.length > 0 ? (
          <div className="product-canvas__presence" aria-hidden="true">
            {navigators.map((name, index) => (
              <MiroUserChip
                key={name}
                name={name}
                index={index}
                slots={MIRO_CANVAS_SLOTS}
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
