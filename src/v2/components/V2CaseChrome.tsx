import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import { projectVisuals } from "../data/projectVisuals";
import { useCaseEnter } from "../hooks/useCaseEnter";
import { galleryHashForSlug } from "../ivy/galleryCatalog";
import { queueCaseReturn, rememberCaseStage } from "../motion/caseReturn";
import { v2Motion } from "../motion/timings";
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
    const to = `${lp("/")}#${galleryHashForSlug(slug)}`;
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

  return (
    <div
      className="v2-root ivy-site ivy-case"
      style={{
        background: "#fff",
        color: "#000",
        ["--v2-case-stage" as string]: stageColor,
      }}
    >
      <div className="ivy-case-chrome">
        <Link
          to={lp("/")}
          aria-label="Ivy Dias"
          className="ivy-site-header__word"
          onClick={(event) => {
            event.preventDefault();
            goBrandHome();
          }}
        >
          Ivy Dias
        </Link>
        <span className="ivy-case-chrome__crumb">{breadcrumb}</span>
        <Link
          to={`${lp("/")}#${galleryHashForSlug(slug)}`}
          onClick={(event) => {
            event.preventDefault();
            goHome();
          }}
        >
          {locale === "en" ? "← Projects" : "← Projetos"}
        </Link>
      </div>

      <div style={enter.style}>{children}</div>

      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          padding: "var(--v2-space-4) var(--v2-gutter) var(--v2-space-5)",
          borderTop: "1px solid #000",
          maxWidth: 1200,
          margin: "0 auto",
          opacity: enter.style.opacity,
          transition: `opacity ${v2Motion.contentEnterMs}ms ${v2Motion.easeSoft}`,
        }}
        aria-label={locale === "en" ? "Case navigation" : "Navegação do case"}
      >
        <Link
          to={prev ? lp(`/cases/${prev.slug}`) : `${lp("/")}#${galleryHashForSlug(slug)}`}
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
            to={`${lp("/")}#${galleryHashForSlug(slug)}`}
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
