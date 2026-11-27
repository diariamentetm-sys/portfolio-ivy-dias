import type { ReactNode } from "react";
import { useCaseChromeMode } from "../layout/CaseChromeContext";

type CaseSectionProps = {
  number: string;
  kicker: string;
  title: string;
  children: ReactNode;
  inverted?: boolean;
  /** Transparent section with hairline top/bottom rules instead of fill. */
  divided?: boolean;
  tool?: string;
  toolLabel?: string;
};

export function CaseSection({
  number,
  kicker,
  title,
  children,
  inverted = false,
  divided = false,
  tool,
  toolLabel = "Ferramenta",
}: CaseSectionProps) {
  const chromeMode = useCaseChromeMode();

  if (chromeMode === "v2") {
    const sectionClass = [
      "v2-case-section",
      inverted ? "v2-case-section--inverted section-inverted" : "",
      divided ? "v2-case-section--divided" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <section className={sectionClass}>
        <header className="v2-case-section__head">
          <p className="eyebrow" style={{ margin: "0 0 8px" }}>
            {number}
            {kicker ? ` · ${kicker}` : ""}
          </p>
          <h2 className="text-section-title" style={{ margin: 0 }}>
            {title}
          </h2>
          {tool ? (
            <p
              style={{
                marginTop: 12,
                fontSize: 14,
                opacity: inverted ? 0.75 : 0.65,
              }}
            >
              <span className="eyebrow" style={{ marginRight: 8 }}>
                {toolLabel}
              </span>
              <span>{tool}</span>
            </p>
          ) : null}
        </header>
        <div className="v2-case-section__body">{children}</div>
      </section>
    );
  }

  return (
    <section
      className={`section-narrative ${inverted ? "section-inverted border-neutral-800" : ""}`}
    >
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-[minmax(0,80px)_1fr] md:grid-cols-[minmax(0,120px)_1fr] gap-4 md:gap-10">
          <div
            className={`text-5xl md:text-7xl font-extrabold leading-[0.8] ${
              inverted ? "text-white/10" : "text-neutral-200"
            }`}
          >
            {number}
          </div>
          <div className="min-w-0">
            <p className={`eyebrow mb-3.5 ${inverted ? "text-white/50" : "text-accent"}`}>
              {kicker}
            </p>
            <h2
              className={`text-section-title ${
                inverted ? "text-white" : "text-neutral-950"
              }`}
            >
              {title}
            </h2>
            {tool ? (
              <p
                className={`mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm ${
                  inverted ? "text-white/65" : "text-neutral-600"
                }`}
              >
                <span
                  className={`eyebrow shrink-0 ${inverted ? "text-white/45" : "text-neutral-500"}`}
                >
                  {toolLabel}
                </span>
                <span className="font-medium text-pretty">{tool}</span>
              </p>
            ) : null}
          </div>
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

/** Parses "01 / 04 · Overview" (or "01 · Overview") into number + kicker. */
export function splitCaseLabel(label: string): { number?: string; kicker: string } {
  const withTotal = label.match(/^(\d{2})\s*\/\s*\d{2}\s*[·•\-–—]\s*(.+)$/u);
  if (withTotal) return { number: withTotal[1], kicker: withTotal[2].trim() };
  const plain = label.match(/^(\d{2})\s*[·•\-–—]\s*(.+)$/u);
  if (plain) return { number: plain[1], kicker: plain[2].trim() };
  return { kicker: label };
}

type CaseBlockSectionProps = {
  /** Section index, e.g. "01". Optional when `label` already starts with "01 / … ·". */
  number?: string;
  label: string;
  title: string;
  children: ReactNode;
  inverted?: boolean;
  tool?: string;
  toolLabel?: string;
};

/** Same diagramation as CaseSection — kept for pages that still pass a combined label. */
export function CaseBlockSection({
  number,
  label,
  title,
  children,
  inverted = false,
  tool,
  toolLabel = "Ferramenta",
}: CaseBlockSectionProps) {
  const parsed = splitCaseLabel(label);
  const resolvedNumber = number ?? parsed.number;
  if (!resolvedNumber) {
    throw new Error(
      `CaseBlockSection "${label}" needs a number prop (e.g. number="01").`,
    );
  }

  return (
    <CaseSection
      number={resolvedNumber}
      kicker={parsed.number ? parsed.kicker : label}
      title={title}
      inverted={inverted}
      tool={tool}
      toolLabel={toolLabel}
    >
      {children}
    </CaseSection>
  );
}

export function CaseQuote({
  label = "Aprendizado",
  quote,
  maxWidth = "max-w-xl",
  children,
  tool,
  toolLabel = "Ferramenta",
  showSticker = true,
}: {
  label?: string;
  quote: string;
  maxWidth?: string;
  children?: ReactNode;
  tool?: string;
  toolLabel?: string;
  showSticker?: boolean;
}) {
  const chromeMode = useCaseChromeMode();

  if (chromeMode === "v2") {
    return (
      <section className="v2-case-section v2-case-section--divided">
        <div className="v2-case-section__body">
          <div className="v2-case-quote__label" style={{ marginBottom: 24 }}>
            <p className="eyebrow" style={{ margin: 0 }}>
              {label}
            </p>
            {showSticker ? (
              <img
                className="v2-case-quote__sticker"
                src="/images/v2/stickers/aprendizado-dog.png"
                alt=""
                width={96}
                height={96}
                decoding="async"
                aria-hidden
              />
            ) : null}
          </div>
          {tool ? (
            <p style={{ marginBottom: 24, fontSize: 14, opacity: 0.72 }}>
              <span className="eyebrow" style={{ marginRight: 8 }}>
                {toolLabel}
              </span>
              <span>{tool}</span>
            </p>
          ) : null}
          <blockquote
            className="v2-case-quote__text"
            style={{
              margin: 0,
              maxWidth: "40rem",
              paddingLeft: 20,
              borderLeft:
                "2px solid color-mix(in srgb, var(--v2-ink) 28%, transparent)",
              fontFamily: "var(--v2-font-hand)",
              fontWeight: 600,
              fontSize: "clamp(1.5rem, 5vw, 2.75rem)",
              lineHeight: 1.2,
              color: "var(--v2-ink)",
            }}
          >
            “{quote}”
          </blockquote>
          {children ? (
            <div style={{ marginTop: 24, fontSize: 17, lineHeight: 1.65, opacity: 0.85, maxWidth: "40rem" }}>
              {children}
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="section-inverted py-16 md:py-28">
      <div className="max-w-5xl mx-auto">
        <p className="eyebrow mb-6 text-white/50">{label}</p>
        {tool ? (
          <p className="mb-6 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-white/65">
            <span className="eyebrow shrink-0 text-white/45">{toolLabel}</span>
            <span className="font-medium text-pretty">{tool}</span>
          </p>
        ) : null}
        <blockquote
          className={`pl-6 border-l-[3px] border-accent text-2xl md:text-4xl lg:text-5xl font-bold leading-snug text-white text-pretty ${maxWidth}`}
        >
          “{quote}”
        </blockquote>
        {children ? (
          <div
            className={`mt-8 ${maxWidth} text-base md:text-lg leading-relaxed text-white/70`}
          >
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function CaseImage({
  src,
  alt,
  className = "",
  fill = false,
  aspect = "aspect-video",
  priority = false,
  width,
  height,
}: {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  aspect?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}) {
  if (fill) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-[20px] shadow-card ${aspect} ${className}`}
        >
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 block h-full w-full object-cover object-center"
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          width={width}
          height={height}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`block h-auto w-full rounded-[20px] shadow-card bg-white ${className}`}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      width={width ?? 1600}
      height={height ?? 900}
    />
  );
}

export function ImagePlaceholder({ children }: { children: ReactNode }) {
  return (
    <div className="card-ui p-8 md:p-10 min-h-[200px] flex items-center justify-center">
      <span className="eyebrow text-center">{children}</span>
    </div>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 body-md text-neutral-950">
          <span className="text-accent shrink-0">●</span>
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Soft squircle palette — reference tile grid. */
const RULE_TILE_COLORS = [
  "#F4A27F",
  "#C9C6E8",
  "#F3C1C6",
  "#F5D76E",
  "#9EC9E8",
  "#D4A07A",
  "#B7CFA3",
  "#E8A090",
] as const;

/** More votes → larger bento footprint. */
function bentoSpan(votes: number, maxVotes: number): {
  colSpan: number;
  rowSpan: number;
} {
  if (maxVotes <= 0) return { colSpan: 1, rowSpan: 1 };
  const ratio = votes / maxVotes;
  if (ratio >= 0.9) return { colSpan: 2, rowSpan: 2 };
  if (ratio >= 0.65) return { colSpan: 2, rowSpan: 1 };
  if (ratio >= 0.4) return { colSpan: 1, rowSpan: 2 };
  return { colSpan: 1, rowSpan: 1 };
}

export function RuleBarChart({
  title,
  items,
  voteUnit = "votos",
}: {
  title: string;
  items: { t: string; v: number; pct: string }[];
  /** Unit for a11y, e.g. "votos" / "votes". */
  voteUnit?: string;
}) {
  const maxVotes = Math.max(...items.map((item) => item.v), 1);

  return (
    <div className="rule-vote-chart">
      <p className="eyebrow mb-3.5">{title}</p>
      <div className="rule-vote-chart__grid">
        {items.map((item, index) => {
          const { colSpan, rowSpan } = bentoSpan(item.v, maxVotes);

          return (
            <article
              key={item.t}
              className="rule-vote-chart__tile"
              style={{
                backgroundColor:
                  RULE_TILE_COLORS[index % RULE_TILE_COLORS.length],
                gridColumn: `span ${colSpan}`,
                gridRow: `span ${rowSpan}`,
                border: "none",
                boxShadow: "none",
              }}
              aria-label={`${item.t}: ${item.v} ${voteUnit}`}
            >
              <p className="rule-vote-chart__rule">{item.t}</p>
              <p className="rule-vote-chart__votes">
                <span>{item.v}</span>
                <span className="rule-vote-chart__unit">{voteUnit}</span>
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="eyebrow mb-1.5">{label}</div>
      <div className="text-[15px] text-neutral-950 font-medium">{value}</div>
    </div>
  );
}
