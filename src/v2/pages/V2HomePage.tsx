import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { SeoHead } from "../../components/seo/SeoHead";
import {
  caseStudyConfigs,
  type CaseStudyId,
} from "../../data/casePagesContent";
import { useLocale } from "../../i18n/LocaleContext";
import { HeroDesignPlane } from "../components/hero-playground/HeroDesignPlane";
import {
  BOARD_RAIL_SLOT_ID,
  HeroPlayground,
} from "../components/hero-playground/HeroPlayground";
import { ProjectStage, type StageItem } from "../components/ProjectStage";
import { ScrollIndicator } from "../components/ScrollIndicator";
import { SiteHeader } from "../components/SiteHeader";
import { layoutBoxStyle } from "../data/heroLayout";
import { getResponsiveHeroElement } from "../data/heroResponsiveLayout";
import { useHeroBreakpoint } from "../hooks/useHeroBreakpoint";
import { projectVisuals } from "../data/projectVisuals";
import { playQueuedCaseReturn } from "../motion/caseReturn";
import { playQueuedHomeCollapse } from "../motion/homeCollapse";
import { playQueuedHomeOrigin } from "../motion/homeOriginReturn";
import { releaseNavVeil } from "../motion/navVeil";
import { consumeCameFromZoom } from "../motion/timings";
import "../tokens/tokens.css";

const V2_FONTS_ID = "v2-fonts";
const V2_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Caveat:wght@500;600&family=Space+Grotesk:wght@400;500;600&display=swap";

/**
 * @description v2 home — one continuous board (hero → work) with a sticky tool rail.
 */
export function V2HomePage() {
  const { locale } = useLocale();

  useEffect(() => {
    if (document.getElementById(V2_FONTS_ID)) return;
    const link = document.createElement("link");
    link.id = V2_FONTS_ID;
    link.rel = "stylesheet";
    link.href = V2_FONTS_HREF;
    document.head.appendChild(link);
  }, []);

  /** Clear leftover camera zoom styles (HMR / aborted nav) so work titles stay upright. */
  useEffect(() => {
    const board = document.querySelector<HTMLElement>(".v2-workspace");
    if (!board) return;
    board.style.transform = "";
    board.style.transformOrigin = "";
    board.style.filter = "";
    board.style.willChange = "";
    board.style.transition = "";
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }, []);

  /**
   * Sobre/Contato exit returns to the hero, even if a leftover
   * project-gallery session is still stored.
   */
  useLayoutEffect(() => {
    playQueuedHomeOrigin();
  }, []);

  /**
   * Enter expand → drop handoff veil.
   * Case exit → zoom out into that project's stage title.
   * Other exits → generic circle collapse.
   */
  useEffect(() => {
    if (playQueuedHomeOrigin()) return;

    const caseReturn = playQueuedCaseReturn();
    if (caseReturn) return;

    const collapse = playQueuedHomeCollapse();
    if (collapse) return;

    const fromZoom = consumeCameFromZoom();
    if (!fromZoom) return;
    const frame = window.requestAnimationFrame(() => {
      releaseNavVeil(0);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const copy =
    locale === "en"
      ? {
          title: "Ivy DC | Customer Experience Specialist | UX & Service Design",
          description:
            "Portfolio of Ivy Dias de Campos: 20+ years in CX, Service Design and User Research. Real cases with TSE, Claro, Federal Police, TrustHub and B2B fintechs.",
          roles: "Service Designer · Product Designer · CX Designer",
          scroll: "Scroll to see\nselected work",
          explore: "Explore case ↗",
          h1: "ivy.DC",
          reducedMotion: "Reduced motion: static stages (morph disabled)",
        }
      : {
          title: "Ivy DC | Customer Experience Specialist | UX & Service Design",
          description:
            "Portfólio de Ivy Dias de Campos: 20+ anos em CX, Service Design e User Research. Cases reais com TSE, Claro, Polícia Federal, TrustHub e fintechs B2B.",
          roles: "Service Designer · Product Designer · CX Designer",
          scroll: "Scroll para ver\ntrabalhos selecionados",
          explore: "Explorar case ↗",
          h1: "ivy.DC",
          reducedMotion: "Movimento reduzido: stages estáticos (morph desligado)",
        };

  const stages: StageItem[] = useMemo(
    () =>
      [...projectVisuals]
        .sort((a, b) => a.order - b.order)
        .map((project) => {
          const caseId = project.slug as CaseStudyId;
          const caseSubtitle = caseStudyConfigs[locale]?.[caseId]?.subtitle;
          return {
            id: project.slug,
            text: project.displayName,
            label: project.heroName ?? project.displayName,
            ink: project.postitColor,
            stageColor: project.themeColor,
            summary: caseSubtitle ?? project.summary,
            slug: project.slug,
            v2Path: `/cases/${project.slug}`,
          } satisfies StageItem;
        }),
    [locale],
  );

  const planeRef = useRef<HTMLDivElement>(null);
  const breakpoint = useHeroBreakpoint(planeRef);
  const titleEl = getResponsiveHeroElement("hero-title", breakpoint);
  const rolesEl = getResponsiveHeroElement("hero-roles", breakpoint);
  const scrollEl = getResponsiveHeroElement("scroll-hint", breakpoint);

  return (
    <div className="v2-root">
      <SeoHead
        title={copy.title}
        description={copy.description}
        path="/"
        locale={locale}
      />
      <SiteHeader />

      <main>
        <div className="v2-workspace v2-board-surface">
          <div className="v2-board-rail-sticky" aria-hidden={false}>
            <div id={BOARD_RAIL_SLOT_ID} className="v2-board-rail-slot" />
          </div>

          <div className="v2-workspace-content">
            <section aria-label={copy.h1} className="v2-frame v2-frame--hero">
              <HeroDesignPlane planeRef={planeRef}>
                <HeroPlayground locale={locale} />

                <h1 className="sr-only">{copy.h1}</h1>

                {titleEl ? (
                  <div
                    aria-hidden
                    className="v2-hero-name-slot"
                    style={layoutBoxStyle(titleEl.box, titleEl.layer, {
                      pointerEvents: "none",
                    })}
                  />
                ) : null}

                {rolesEl ? (
                  <p
                    className="v2-hero-roles"
                    style={layoutBoxStyle(rolesEl.box, rolesEl.layer, {
                      margin: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                      fontWeight: 500,
                      letterSpacing: "0.01em",
                      textAlign: "center",
                      pointerEvents: "none",
                    })}
                  >
                    {copy.roles}
                  </p>
                ) : null}

                {scrollEl ? (
                  <div
                    className="v2-hero-scroll-slot"
                    style={layoutBoxStyle(scrollEl.box, scrollEl.layer, {
                      left: "50%",
                      width: "min(90%, 28rem)",
                      transform: "translateX(-50%)",
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "center",
                      pointerEvents: "auto",
                    })}
                  >
                    <ScrollIndicator label={copy.scroll} targetId="work" />
                  </div>
                ) : null}
              </HeroDesignPlane>
            </section>

            <ProjectStage
              stages={stages}
              exploreLabel={copy.explore}
              reducedMotionLabel={copy.reducedMotion}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
