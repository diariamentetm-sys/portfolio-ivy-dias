import { useState } from "react";

export type QuoteSlide = {
  text: string;
  name: string;
  role: string;
};

type QuotesCarouselProps = {
  label: string;
  quotes: readonly QuoteSlide[];
  prevLabel: string;
  nextLabel: string;
  className?: string;
  /** `panel` = gray band (Home). `editorial` = handwriting on case stage. */
  variant?: "panel" | "editorial";
};

function initialsFromName(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function QuotesCarousel({
  label,
  quotes,
  prevLabel,
  nextLabel,
  className = "",
  variant = "panel",
}: QuotesCarouselProps) {
  const [index, setIndex] = useState(0);
  const total = quotes.length;
  if (!total) return null;

  const current = quotes[index];
  const counter = `${index + 1} / ${total}`;
  const atStart = index === 0;
  const atEnd = index === total - 1;

  function goPrev() {
    setIndex((value) => Math.max(0, value - 1));
  }

  function goNext() {
    setIndex((value) => Math.min(total - 1, value + 1));
  }

  return (
    <div
      className={`quotes-carousel quotes-carousel--${variant} ${className}`.trim()}
    >
      <div className="quotes-carousel__layout">
        <div className="quotes-carousel__nav">
          <button
            type="button"
            onClick={goPrev}
            disabled={atStart}
            aria-label={prevLabel}
            aria-disabled={atStart}
            className="quotes-carousel__btn"
          >
            <span aria-hidden className="text-lg leading-none">
              ←
            </span>
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={atEnd}
            aria-label={nextLabel}
            aria-disabled={atEnd}
            className="quotes-carousel__btn"
          >
            <span aria-hidden className="text-lg leading-none">
              →
            </span>
          </button>
        </div>

        <div className="quotes-carousel__content">
          <p className="quotes-carousel__meta">
            <span className="tabular-nums">{counter}</span>
            <span className="quotes-carousel__meta-sep">·</span>
            <span>{label}</span>
          </p>

          <blockquote key={current.text} className="quotes-carousel__quote">
            <p>“{current.text}”</p>
          </blockquote>

          <div className="quotes-carousel__author">
            <div className="quotes-carousel__avatar" aria-hidden>
              {initialsFromName(current.name)}
            </div>
            <div className="quotes-carousel__byline">
              <p className="quotes-carousel__name">{current.name}</p>
              <p className="quotes-carousel__role">{current.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
