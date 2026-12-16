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

/** Analogous yellows around Cashlog / Raízen stage `#FFE32B`. */
export const SCRATCH_STICKY_YELLOWS = [
  "#FFFDE7",
  "#FFF9C4",
  "#FFF59D",
  "#FFEE58",
  "#FFE32B",
  "#FFD54F",
  "#FFCA28",
  "#FFC107",
  "#FFB300",
  "#FFA000",
  "#F9A825",
  "#F57F17",
] as const;

/** Analogous limes around Polícia Federal / Petrobras stage `#C8E66B`. */
export const SCRATCH_STICKY_LIMES = [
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

/** Analogous cyans around Unilever stage `#45CDE2`. */
export const SCRATCH_STICKY_CYANS = [
  "#E0F7FA",
  "#B2EBF2",
  "#80DEEA",
  "#4DD0E1",
  "#45CDE2",
  "#26C6DA",
  "#00BCD4",
  "#00ACC1",
  "#81D4FA",
  "#4FC3F7",
  "#29B6F6",
  "#039BE5",
] as const;

/**
 * @description Cell grid with hand-scratched dividers — Petrobras workshop language.
 * @variant 3-col | 4-col | sticky (Product Canvas fills)
 * @uses —
 * @usedBy RiskaiPage | ClaroPage | CashlogPage | EtituloPage | PoliciaFederalPage | UnileverPage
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
export function ScratchDivider({ className = "" }: { className?: string }) {
  return (
    <hr className={`v2-case-scratch-divider ${className}`.trim()} />
  );
}

const HAND_CHEVRON_PATHS = [
  {
    main: "M3.2 6.1 C7.4 9.8 11.2 13.6 15.1 17.2 C18.8 13.4 22.4 9.5 26.6 5.4",
    ghost: "M4.1 7.2 C8 10.6 11.6 14.1 15.2 17.6 C18.6 14 22 10.2 25.4 6.4",
  },
  {
    main: "M2.8 5.6 C7.1 10.2 11.5 14.4 15.4 18.1 C19.2 14 22.9 9.8 27.1 5.1",
    ghost: "M3.6 6.8 C7.8 11 12 14.9 15.5 18.4 C19 14.6 22.6 10.5 26.2 6.1",
  },
  {
    main: "M3.5 6.4 C7.6 10.1 11.8 13.9 15 16.8 C18.4 13.7 22.1 9.9 26.3 5.7",
    ghost: "M4.4 7.5 C8.2 10.9 12.1 14.4 15.3 17.2 C18.7 14.2 22.3 10.6 25.8 6.8",
  },
] as const;

/**
 * @description Hand-sketched accordion chevron — pen-stroke V, not a UI glyph.
 * @usedBy UnileverPage MethodInventory
 */
export function HandDrawnChevron({
  variant = 0,
  className = "",
}: {
  variant?: number;
  className?: string;
}) {
  const paths =
    HAND_CHEVRON_PATHS[((variant % HAND_CHEVRON_PATHS.length) + HAND_CHEVRON_PATHS.length) % HAND_CHEVRON_PATHS.length];

  return (
    <svg
      className={`v2-case-hand-chevron ${className}`.trim()}
      viewBox="0 0 30 22"
      width="22"
      height="16"
      aria-hidden
      focusable="false"
    >
      <path
        d={paths.ghost}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.28"
      />
      <path
        d={paths.main}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
    </svg>
  );
}
