import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useCaseChromeMode } from "../layout/CaseChromeContext";

type CaseSectionProps = {
  /** Optional section index — when omitted, eyebrow shows only `kicker`. */
  number?: string;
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
  const eyebrow = number
    ? `${number}${kicker ? ` · ${kicker}` : ""}`
    : kicker;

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
            {eyebrow}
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

const ZOOM_MIN = 1;
const ZOOM_MAX = 4;
const ZOOM_STEP = 0.25;

function CaseImageLightbox({
  src,
  alt,
  onClose,
}: {
  src: string;
  alt: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [fitWidth, setFitWidth] = useState(0);
  const [ready, setReady] = useState(false);

  const clampScale = useCallback(
    (value: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value)),
    [],
  );

  const zoomBy = useCallback(
    (delta: number) => {
      setScale((current) => clampScale(Number((current + delta).toFixed(2))));
    },
    [clampScale],
  );

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setReady(true));
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomBy(ZOOM_STEP);
      }
      if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomBy(-ZOOM_STEP);
      }
      if (event.key === "0") {
        event.preventDefault();
        setScale(1);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, zoomBy]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (event: WheelEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      zoomBy(event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP);
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [zoomBy]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[90] flex flex-col bg-black/80"
      style={{
        opacity: ready ? 1 : 0,
        transition: "opacity 180ms ease",
      }}
      onClick={onClose}
    >
      <div
        className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 text-white"
        onClick={(event) => event.stopPropagation()}
      >
        <p id={titleId} className="min-w-0 truncate text-sm text-white/80">
          {alt}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className="min-h-11 min-w-11 rounded-full bg-white/15 text-lg font-semibold hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Diminuir zoom"
            onClick={() => zoomBy(-ZOOM_STEP)}
          >
            −
          </button>
          <button
            type="button"
            className="min-h-11 min-w-[4.5rem] rounded-full bg-white/15 px-3 text-sm font-semibold tabular-nums hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Resetar zoom"
            onClick={() => setScale(1)}
          >
            {Math.round(scale * 100)}%
          </button>
          <button
            type="button"
            className="min-h-11 min-w-11 rounded-full bg-white/15 text-lg font-semibold hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Aumentar zoom"
            onClick={() => zoomBy(ZOOM_STEP)}
          >
            +
          </button>
          <button
            ref={closeRef}
            type="button"
            className="min-h-11 min-w-11 rounded-full bg-white text-sm font-semibold text-black hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Fechar"
            onClick={onClose}
          >
            Esc
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className="min-h-0 flex-1 overflow-auto overscroll-contain px-4 pb-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className="mx-auto flex w-max min-w-full justify-center py-2"
          style={{
            opacity: ready ? 1 : 0,
            transition: "opacity 180ms ease",
          }}
        >
          <img
            src={src}
            alt=""
            draggable={false}
            className="block max-w-none select-none bg-[#111] shadow-2xl"
            style={{
              width: fitWidth ? `${Math.round(fitWidth * scale)}px` : "min(100vw - 2rem, 100%)",
              height: "auto",
            }}
            onLoad={(event) => {
              const natural = event.currentTarget.naturalWidth;
              const available = Math.max(320, window.innerWidth - 32);
              setFitWidth(Math.min(natural, available));
            }}
          />
        </div>
      </div>
    </div>,
    document.body,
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
  zoomable = false,
}: {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  aspect?: string;
  priority?: boolean;
  width?: number;
  height?: number;
  /** Opens a lightbox with pan + zoom for inspecting dense diagrams. */
  zoomable?: boolean;
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const openLightbox = useCallback(() => setLightboxOpen(true), []);
  const closeLightbox = useCallback(() => setLightboxOpen(false), []);

  const imageAlt = zoomable ? "" : alt;

  const image = fill ? (
    <div
      className={`relative w-full overflow-hidden rounded-[20px] shadow-card ${aspect} ${zoomable ? "" : className}`}
    >
      <img
        src={src}
        alt={imageAlt}
        className="absolute inset-0 block h-full w-full object-cover object-center"
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        width={width}
        height={height}
      />
    </div>
  ) : (
    <img
      src={src}
      alt={imageAlt}
      className={`block h-auto w-full rounded-[20px] shadow-card bg-white ${zoomable ? "" : className}`}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      width={width ?? 1600}
      height={height ?? 900}
    />
  );

  if (!zoomable) return image;

  return (
    <>
      <button
        type="button"
        onClick={openLightbox}
        className={`group relative block h-full w-full cursor-zoom-in rounded-[20px] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${className}`}
        aria-label={`${alt} — ampliar`}
      >
        {image}
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium text-white opacity-90 transition-opacity group-hover:opacity-100">
          Ampliar
        </span>
      </button>
      {lightboxOpen ? (
        <CaseImageLightbox src={src} alt={alt} onClose={closeLightbox} />
      ) : null}
    </>
  );
}

export type CaseBentoImage = {
  src: string;
  alt: string;
  /** Layout footprint inside the bento. */
  span?: "hero" | "tall" | "wide" | "default";
  priority?: boolean;
};

/**
 * @description Zoomable image bento — groups case artifacts for scan + enlarge.
 * @uses CaseImage
 * @usedBy UnileverPage
 */
export function CaseBentoGallery({
  label,
  images,
}: {
  label?: string;
  images: readonly CaseBentoImage[];
}) {
  return (
    <div className="v2-case-bento">
      {label ? <p className="eyebrow v2-case-bento__label">{label}</p> : null}
      <div className="v2-case-bento__grid">
        {images.map((image) => (
          <div
            key={image.src}
            className={`v2-case-bento__cell v2-case-bento__cell--${image.span ?? "default"}`}
          >
            <CaseImage
              src={image.src}
              alt={image.alt}
              fill
              zoomable
              priority={image.priority}
              aspect="v2-case-bento__frame"
              className="v2-case-bento__image"
            />
          </div>
        ))}
      </div>
    </div>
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
