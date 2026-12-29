import { useLayoutEffect, useState, useRef, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import { projectVisuals } from "../data/projectVisuals";
import { useCaseEnter } from "../hooks/useCaseEnter";
import { galleryHashForSlug } from "../ivy/galleryCatalog";
import { queueCaseReturn, rememberCaseStage } from "../motion/caseReturn";
import { v2Motion } from "../motion/timings";
import { IvySiteFooter, IvySiteHeader } from "../ivy/IvySiteHeader";
import { CircleReveal } from "./CircleReveal";

type V2CaseChromeProps = {
  slug: string;
  breadcrumb: string;
  stageColor: string;
  children: ReactNode;
};

function sectionNavLabel(
  node: HTMLElement,
  locale: "pt" | "en",
): string {
  const tag = node.querySelector(".ivy-case-tag span")?.textContent?.trim();
  const fromTag = tag
    ?.replace(/^\[\s*/, "")
    .replace(/\s*\]$/, "")
    .replace(/^\d+\s*\/\s*/, "")
    .trim();
  if (fromTag) {
    if (fromTag.length <= 22) return fromTag;
    return fromTag.split("·")[0]?.trim() || fromTag;
  }
  if (node.id === "contexto") return locale === "en" ? "Context" : "Contexto";
  return node.querySelector("h2")?.textContent?.trim() || node.id.replace("secao-", "");
}

/**
 * @description Shared case chrome in the Petrobras template: section nav, close band, footer.
 */
export function V2CaseChrome({
  slug,
  breadcrumb,
  stageColor,
  children,
}: V2CaseChromeProps) {
  const { locale, t } = useLocale();
  const lp = useLocalizedPath();
  const navigate = useNavigate();
  const enter = useCaseEnter(slug);
  const [crossfade, setCrossfade] = useState<{
    color: string;
    to: string;
    origin?: { x: number; y: number };
  } | null>(null);
  const [sections, setSections] = useState<{ id: string; label: string }[]>([]);

  const menu = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    menu.current?.scrollTo({ left: 0, behavior: "instant" });
    const nodes = [
      ...document.querySelectorAll<HTMLElement>(
        ".ivy-case #contexto, .ivy-case .v2-case-section[id], .ivy-case .v2-editorial[id]",
      ),
    ];
    const unique = nodes.filter(
      (node, index) =>
        nodes.findIndex((item) => item.id === node.id) === index &&
        node.id !== "secao-00",
    );
    const used = new Set<string>();
    setSections(
      unique.map((node) => {
        let label = sectionNavLabel(node, locale);
        if (used.has(label.toLowerCase())) {
          label =
            node.querySelector("h2")?.textContent?.trim() ||
            `${label} ${node.id.replace("secao-", "")}`;
        }
        used.add(label.toLowerCase());
        return { id: node.id, label };
      }),
    );
  }, [locale, slug]);

  const index = projectVisuals.findIndex((item) => item.slug === slug);
  const prev = index > 0 ? projectVisuals[index - 1] : null;
  const next = index >= 0 && index < projectVisuals.length - 1 ? projectVisuals[index + 1] : null;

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
      id="topo"
      style={{
        backgroundColor: "#fff",
        color: "#000",
        ["--v2-case-stage" as string]: stageColor,
      }}
    >
      <IvySiteHeader />
      <div className="ivy-case-chrome">
        <span className="ivy-case-chrome__crumb" hidden>
          {breadcrumb}
        </span>
        {sections.length > 0 ? (
          <nav
            ref={menu}
            className="ivy-case-chrome__nav"
            aria-label={locale === "en" ? "Case sections" : "Seções do case"}
          >
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.label}
              </a>
            ))}
          </nav>
        ) : null}
        <Link
          to={`${lp("/")}#${galleryHashForSlug(slug)}`}
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            goHome();
          }}
        >
          {locale === "en" ? "← Projects" : "← Projetos"}
        </Link>
      </div>

      <div style={enter.style}>{children}</div>

      <section
        className="ivy-case-close"
        style={{
          opacity: enter.style.opacity,
          transition: `opacity ${v2Motion.contentEnterMs}ms ${v2Motion.easeSoft}`,
        }}
      >
        <div className="ivy-case-close__row">
          <small>{t.caseChrome.endStudy}</small>
          <a href="#topo">
            <b>{t.caseChrome.backTop}</b>
          </a>
        </div>
        <nav
          className="ivy-case-close__nav"
          aria-label={locale === "en" ? "Case navigation" : "Navegação do case"}
        >
          <Link
            to={prev ? lp(`/cases/${prev.slug}`) : `${lp("/")}#${galleryHashForSlug(slug)}`}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
              if (!prev) {
                event.preventDefault();
                goHome();
                return;
              }
              event.preventDefault();
              goCase(prev.slug, prev.themeColor);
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
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                goCase(next.slug, next.themeColor);
              }}
            >
              {next.heroName ?? next.displayName} →
            </Link>
          ) : (
            <Link
              to={`${lp("/")}#${galleryHashForSlug(slug)}`}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                goHome();
              }}
            >
              {locale === "en" ? "Gallery" : "Galeria"} →
            </Link>
          )}
        </nav>
      </section>
      <IvySiteFooter />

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
