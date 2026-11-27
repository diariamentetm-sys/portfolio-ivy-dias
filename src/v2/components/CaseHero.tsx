import type { MouseEvent } from "react";
import { useLocale } from "../../i18n/LocaleContext";
import { v2Theme } from "../tokens/theme";
import { readableOn } from "../utils/contrast";

type CaseHeroProps = {
  name: string;
  subtitle: string;
  meta: { k: string; v: string }[];
  kicker?: string;
  /** Solid post-it stage color — page/hero base. */
  color?: string;
  /** Full-bleed photo; luminosity over the solid stage (fade densifies under type). */
  backgroundImage?: string;
  /** Anchor for the scroll cue (default: case-content). */
  scrollTargetId?: string;
};

/**
 * @description Case hero — WCAG AA type over solid post-it + luminosity photo.
 * @uses theme.colors.ink · readableOn · --v2-font-hand · useLocale
 * @usedBy V2CasePage | V2ClaroPage
 * @tokens v2-font-hand · v2-space-* · theme.colors.ink
 */
export function CaseHero({
  name,
  subtitle,
  meta,
  kicker,
  color = v2Theme.colors.yellow,
  backgroundImage,
  scrollTargetId = "case-content",
}: CaseHeroProps) {
  const { locale } = useLocale();
  const ink = v2Theme.colors.ink;
  const white = "#ffffff";
  /**
   * Normal text (≥4.5:1) and large title (≥3:1) against the stage fill.
   * Prefer ink on light post-its; white on dark/mid stages.
   */
  /* Normal text AA ≥4.5:1 against the post-it stage (large title clears ≥3:1 too). */
  const type = readableOn(color, ink, white);
  /* UI separator — softer than body, still visible on stage. */
  const ruleType =
    type === white
      ? `color-mix(in srgb, ${white} 72%, transparent)`
      : `color-mix(in srgb, ${ink} 55%, transparent)`;
  /* Matches sticky chrome bar: padding + 44px control height. */
  const chromeBar = "calc(44px + 2 * var(--v2-space-3))";
  const scrollLabel =
    locale === "en" ? "Scroll to explore" : "Role para explorar";

  const onScrollCue = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById(scrollTargetId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
  };

  return (
    <header
      className="v2-case-hero"
      style={{
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        color: type,
        background: color,
        /* Pull photo up under the sticky case header. */
        marginTop: `calc(-1 * ${chromeBar})`,
        height: "100svh",
        minHeight: "100svh",
        boxSizing: "border-box",
      }}
    >
      {backgroundImage ? (
        <div
          className="v2-case-hero__photo"
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url("${backgroundImage.replace(/"/g, '\\"')}")`,
            backgroundSize: "cover",
            backgroundPosition: "center top",
            backgroundRepeat: "no-repeat",
            opacity: 0.42,
            mixBlendMode: "luminosity",
            zIndex: 0,
          }}
        />
      ) : null}

      {/* Dense stage veil under type — keeps photo vivid up top, AA contrast below. */}
      <div
        className="v2-case-hero__fade"
        aria-hidden
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "68%",
          background: `linear-gradient(
            to top,
            ${color} 0%,
            ${color} 18%,
            color-mix(in srgb, ${color} 92%, transparent) 38%,
            color-mix(in srgb, ${color} 58%, transparent) 62%,
            color-mix(in srgb, ${color} 22%, transparent) 82%,
            transparent 100%
          )`,
          zIndex: 1,
          pointerEvents: "none",
        }}
      />

      <div
        className="v2-case-hero__inner"
        style={{
          position: "relative",
          zIndex: 2,
          height: "100%",
          padding: `calc(${chromeBar} + var(--v2-space-3)) var(--v2-gutter) var(--v2-space-3)`,
          display: "flex",
          flexDirection: "column",
          gap: "var(--v2-space-3)",
          maxWidth: 1200,
          margin: "0 auto",
          boxSizing: "border-box",
          width: "100%",
          minWidth: 0,
          color: type,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            gap: "clamp(12px, 2.5vh, var(--v2-space-4))",
            minHeight: 0,
            minWidth: 0,
            width: "100%",
          }}
        >
          {kicker ? (
            <p
              style={{
                margin: 0,
                fontSize: 13,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: type,
                fontFamily: "var(--v2-font-body)",
                fontWeight: 600,
              }}
            >
              {kicker}
            </p>
          ) : null}

          <h1
            className="v2-case-hero__title"
            style={{
              margin: 0,
              fontFamily: "var(--v2-font-hand), var(--v2-font-body)",
              fontWeight: 600,
              fontSize: "clamp(3rem, 16vw, 11rem)",
              lineHeight: 0.86,
              letterSpacing: "-0.02em",
              color: type,
              textWrap: "balance",
              maxWidth: "min(14ch, 100%)",
            }}
          >
            {name}
          </h1>

          <p
            style={{
              margin: 0,
              maxWidth: "42rem",
              fontSize: "clamp(18px, 2.4vw, 22px)",
              lineHeight: 1.45,
              fontWeight: 500,
              fontFamily: "var(--v2-font-body)",
              color: type,
            }}
          >
            {subtitle}
          </p>

          <dl
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(min(100%, 9.5rem), 1fr))",
              gap: "var(--v2-space-3)",
              margin: 0,
              paddingTop: "var(--v2-space-3)",
              borderTop: `1px solid ${ruleType}`,
              fontFamily: "var(--v2-font-body)",
              width: "100%",
              minWidth: 0,
              color: type,
            }}
          >
            {meta.map((item) => (
              <div key={item.k}>
                <dt
                  style={{
                    margin: 0,
                    fontSize: 11,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: type,
                    fontWeight: 600,
                  }}
                >
                  {item.k}
                </dt>
                <dd
                  style={{
                    margin: "4px 0 0",
                    fontSize: 14,
                    fontWeight: 500,
                    color: type,
                  }}
                >
                  {item.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <a
          href={`#${scrollTargetId}`}
          className="v2-scroll-cue v2-scroll-indicator v2-case-hero__scroll"
          onClick={onScrollCue}
          style={{
            alignSelf: "center",
            display: "inline-flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            marginTop: "var(--v2-space-3)",
            fontSize: 12,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            textAlign: "center",
            lineHeight: 1.3,
            minHeight: 44,
            color: type,
            textDecoration: "none",
            fontFamily: "var(--v2-font-body)",
            fontWeight: 600,
          }}
        >
          <span>{scrollLabel}</span>
          <span
            aria-hidden="true"
            className="v2-scroll-cue__line"
            style={{ width: 1, height: 28, background: type }}
          />
        </a>
      </div>
    </header>
  );
}
