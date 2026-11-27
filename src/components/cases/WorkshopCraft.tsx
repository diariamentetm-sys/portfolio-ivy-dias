import type { CSSProperties, ReactNode } from "react";

export type ScratchItem = string | { t: string; d: string };

/** Analogous oranges around Claro stage `#FF8A3D` — Product Canvas sticky language. */
export const SCRATCH_STICKY_ORANGES = [
  "#FFE0C2",
  "#FFD4A8",
  "#FFC078",
  "#FFB35C",
  "#FF9B5C",
  "#FF8A3D",
  "#FF7A2E",
  "#F06B28",
  "#FFA86E",
  "#FFB887",
  "#FFCA9E",
  "#E85D1C",
] as const;

/**
 * @description Cell grid with hand-scratched dividers — Petrobras workshop language.
 * @variant 3-col | 4-col | sticky (Product Canvas fills)
 * @uses —
 * @usedBy RiskaiPage | ClaroPage | CashlogPage | EtituloPage | PoliciaFederalPage | AbtestPage
 * @tokens v2-case-scratch-grid*
 */
export function ScratchColumns({
  items,
  columns = 3,
  sticky = false,
  stickyColors = SCRATCH_STICKY_ORANGES,
}: {
  items: readonly ScratchItem[];
  columns?: 1 | 2 | 3 | 4;
  /** Product Canvas sticky fills instead of plain scratched cells. */
  sticky?: boolean;
  stickyColors?: readonly string[];
}) {
  const lastRowStart = items.length - ((items.length % columns) || columns);
  const palette =
    stickyColors.length > 0 ? stickyColors : SCRATCH_STICKY_ORANGES;

  return (
    <ul
      className={[
        "v2-case-scratch-grid",
        sticky ? "v2-case-scratch-grid--stickies" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-cols={columns}
      style={{ ["--scratch-cols" as string]: columns }}
    >
      {items.map((item, index) => {
        const isLastInRow =
          (index + 1) % columns === 0 || index === items.length - 1;
        const isLastRow = index >= lastRowStart;
        const title = typeof item === "string" ? null : item.t;
        const body = typeof item === "string" ? item : item.d;
        const key = typeof item === "string" ? item : item.t;
        const rotate = (index % 2 === 0 ? -1.4 : 1.6) + (index % 3) * 0.35;

        const content = (
          <>
            {title ? (
              <p className="v2-case-scratch-grid__micro">{title}</p>
            ) : null}
            <p className="v2-case-scratch-grid__body">{body}</p>
          </>
        );

        return (
          <li
            key={key}
            className="v2-case-scratch-grid__item"
            data-last-col={isLastInRow || undefined}
            data-last-row={isLastRow || undefined}
          >
            {sticky ? (
              <div
                className="v2-case-scratch-sticky"
                style={{
                  backgroundColor: palette[index % palette.length],
                  ["--sticky-rotate" as string]: `${rotate}deg`,
                }}
              >
                {content}
              </div>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * @description Handwriting subsection title used across V2 case bodies.
 */
export function HandwritingTitle({
  children,
  as: Tag = "h3",
  className = "",
  style,
}: {
  children: ReactNode;
  as?: "h3" | "p";
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Tag
      className={`v2-case-hand-title ${className}`.trim()}
      style={style}
    >
      {children}
    </Tag>
  );
}

/**
 * @description Inline tool caption under a subsection (eyebrow + tool name).
 */
export function ToolCaption({ label, tool }: { label: string; tool: string }) {
  return (
    <p className="mb-4 text-sm text-neutral-600" style={{ marginTop: "0.35rem" }}>
      <span className="eyebrow mr-2 text-neutral-500">{label}</span>
      {tool}
    </p>
  );
}

/** Locale-aware default for section `toolLabel`. */
export function caseToolLabel(locale: "pt" | "en") {
  return locale === "en" ? "Tool" : "Ferramenta";
}

/** Hand-styled immersion / about stats (replaces PostIt metric chips). */
export function HandStatRow({
  stats,
}: {
  stats: readonly { value: string; label: string }[];
}) {
  return (
    <div
      className="mt-7 flex flex-wrap gap-x-10 gap-y-5 items-stretch pt-5"
      style={{
        borderTop:
          "1px solid color-mix(in srgb, var(--v2-ink) 18%, transparent)",
      }}
    >
      {stats.map((stat) => (
        <div key={stat.label}>
          <p
            className="v2-case-hand-title"
            style={{ margin: 0, fontSize: "clamp(1.25rem, 3vw, 1.65rem)" }}
          >
            {stat.value}
          </p>
          <p className="mt-1.5 text-xs text-neutral-700">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}

/** Hairline scratched divider between subtools inside one section. */
export function ScratchDivider() {
  return <hr className="v2-case-scratch-divider" />;
}
