import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import { projectVisuals } from "../data/projectVisuals";
import { useCaseEnter } from "../hooks/useCaseEnter";
import { queueCaseReturn, rememberCaseStage } from "../motion/caseReturn";
import { v2Motion } from "../motion/timings";
import { v2Theme } from "../tokens/theme";
import { readableOn } from "../utils/contrast";
import { CircleReveal } from "./CircleReveal";

type V2CaseChromeProps = {
  slug: string;
  breadcrumb: string;
  stageColor: string;
  children: ReactNode;
};

/**
 * @description Shared v2 case chrome: sticky close, gallery/next links, enter/exit motion.
 */
export function V2CaseChrome({
  slug,
  breadcrumb,
  stageColor,
  children,
}: V2CaseChromeProps) {
  const { locale } = useLocale();
  const lp = useLocalizedPath();
  const navigate = useNavigate();
  const enter = useCaseEnter(slug);
  const [crossfade, setCrossfade] = useState<{
    color: string;
    to: string;
    origin?: { x: number; y: number };
  } | null>(null);

  const ordered = [...projectVisuals].sort((a, b) => a.order - b.order);
  const index = ordered.findIndex((item) => item.slug === slug);
  const prev = index > 0 ? ordered[index - 1] : null;
  const next = index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null;

  /**
   * Leave case → zoom out into this project's title on the home stage.
   * Navigate to /v2 without #work — the hash jumps to the first title and
   * breaks restore (sticky morph only tags the active slug).
   */
  const returnToStageTitle = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = lp("/");
    if (reduced) {
      rememberCaseStage(slug);
      navigate(to);
      return;
    }
    queueCaseReturn({ slug, color: stageColor });
    navigate(to);
  };

  const goHome = () => returnToStageTitle();
  const goBrandHome = () => returnToStageTitle();

  const goCase = (targetSlug: string, color: string) => {
    rememberCaseStage(targetSlug);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = lp(`/cases/${targetSlug}`);
    if (reduced) {
      navigate(to);
      return;
    }
    setCrossfade({ color, to });
  };

  /* Same stage hue, light transparency; type picks white/ink for AA on stage. */
  const chromeFg = readableOn(stageColor, v2Theme.colors.ink, "#ffffff");
  const chromeOnLight = chromeFg === v2Theme.colors.ink;

  return (
    <div
      className="v2-root"
      style={{
        background: stageColor,
        ["--v2-case-stage" as string]: stageColor,
      }}
    >
      <div
        className="v2-case-chrome__bar"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          display: "grid",
          gridTemplateColumns: "auto minmax(0, 1fr) auto",
          alignItems: "center",
          columnGap: 12,
          padding: "var(--v2-space-3) var(--v2-gutter)",
          background: `color-mix(in srgb, ${stageColor} 78%, transparent)`,
          color: chromeFg,
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          width: "100%",
          maxWidth: "100%",
          boxSizing: "border-box",
        }}
      >
        <Link
          to={lp("/")}
          aria-label="ivy.DC"
          onClick={(event) => {
            event.preventDefault();
            goBrandHome();
          }}
          style={{
            minHeight: 44,
            display: "inline-flex",
            alignItems: "center",
            lineHeight: 0,
            flexShrink: 0,
          }}
        >
          <img
            src="/images/ivy-dc-cx-logo.png"
            alt="ivy.DC"
            width={120}
            height={36}
            decoding="async"
            style={{
              display: "block",
              height: 28,
              width: "auto",
              maxWidth: 96,
              filter: chromeOnLight
                ? "brightness(0)"
                : "brightness(0) invert(1)",
            }}
          />
        </Link>
        <span
          className="v2-case-chrome__crumb"
          style={{
            fontSize: 13,
            color: chromeFg,
            fontWeight: 500,
            textAlign: "center",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            minWidth: 0,
            paddingInline: 4,
          }}
        >
          {breadcrumb}
        </span>
        <Link
          to={lp("/#work")}
          onClick={(event) => {
            event.preventDefault();
            goHome();
          }}
          style={{
            fontWeight: 600,
            fontSize: 14,
            minHeight: 44,
            display: "inline-flex",
            alignItems: "center",
            flexShrink: 0,
            justifySelf: "end",
            color: chromeFg,
          }}
        >
          {locale === "en" ? "Close" : "Fechar"}
        </Link>
      </div>

      <div style={enter.style}>{children}</div>

      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          padding: "var(--v2-space-4) var(--v2-gutter) var(--v2-space-5)",
          borderTop: `1px solid color-mix(in srgb, ${v2Theme.colors.ink} 18%, transparent)`,
          maxWidth: 1200,
          margin: "0 auto",
          opacity: enter.style.opacity,
          transition: `opacity ${v2Motion.contentEnterMs}ms ${v2Motion.easeSoft}`,
        }}
        aria-label={locale === "en" ? "Case navigation" : "Navegação do case"}
      >
        <Link
          to={prev ? lp(`/cases/${prev.slug}`) : lp("/#work")}
          onClick={(event) => {
            if (!prev) {
              event.preventDefault();
              goHome();
              return;
            }
            event.preventDefault();
            goCase(prev.slug, prev.themeColor);
          }}
          style={{
            fontWeight: 600,
            minHeight: 44,
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          ←{" "}
          {prev
            ? (prev.heroName ?? prev.displayName)
            : locale === "en"
              ? "Gallery"
              : "Galeria"}
        </Link>
        {next ? (
          <Link
            to={lp(`/cases/${next.slug}`)}
            onClick={(event) => {
              event.preventDefault();
              goCase(next.slug, next.themeColor);
            }}
            style={{
              fontWeight: 600,
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            {next.heroName ?? next.displayName} →
          </Link>
        ) : (
          <Link
            to={lp("/#work")}
            onClick={(event) => {
              event.preventDefault();
              goHome();
            }}
            style={{
              fontWeight: 600,
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            {locale === "en" ? "Gallery" : "Galeria"} →
          </Link>
        )}
      </nav>

      {crossfade ? (
        <CircleReveal
          color={crossfade.color}
          to={crossfade.to}
          origin={
            crossfade.origin ?? {
              x: window.innerWidth / 2,
              y: window.innerHeight / 2,
            }
          }
          mode="expand"
          onDone={() => setCrossfade(null)}
        />
      ) : null}
    </div>
  );
}
