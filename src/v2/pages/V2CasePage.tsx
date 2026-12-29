import type { ComponentType } from "react";
import { Navigate, useParams } from "react-router-dom";
import { CaseChromeProvider } from "../../components/layout/CaseChromeContext";
import { SeoHead } from "../../components/seo/SeoHead";
import { useContent } from "../../content/ContentContext";
import { caseStudyConfigs, type CaseStudyId } from "../../data/casePagesContent";
import { cashlogData } from "../../data/caseStudies";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import {
  BbnkPage,
  CashlogPage,
  ClaroPage,
  EskgoPage,
  EtituloPage,
  GopanPage,
  PoliciaFederalPage,
  RiskaiPage,
  TrusthubPage,
  UnileverPage,
} from "../../v1-2026";
import { getCasePageSeo } from "../../seo/pageMeta";
import {
  getManagedProject,
  resolveOverviewSrc,
} from "../../utils/projectMedia";
import { CaseHero } from "../components/CaseHero";
import { V2CaseChrome } from "../components/V2CaseChrome";
import { projectVisuals } from "../data/projectVisuals";
import "../tokens/tokens.css";
import "../tokens/v2-case-body.css";
import "../ivy/internas.css";
import "../ivy/ivy-case-body.css";

const V1_CASE_PAGES: Record<string, ComponentType> = {
  cashlog: CashlogPage,
  claro: ClaroPage,
  eskgo: EskgoPage,
  unilever: UnileverPage,
  etitulo: EtituloPage,
  bbnk: BbnkPage,
  gopan: GopanPage,
  trusthub: TrusthubPage,
  "policia-federal": PoliciaFederalPage,
  "gerenciador-de-riscos-com-ai": RiskaiPage,
};

/**
 * @description V2 case host — V2 chrome/hero + full V1 consolidated case body
 * (embeds, canvases, blueprints, quotes, galleries).
 */
export function V2CasePage() {
  const { slug } = useParams();
  const { locale } = useLocale();
  const lp = useLocalizedPath();
  const { content } = useContent();

  const visual = projectVisuals.find((item) => item.slug === slug);
  const LegacyBody = slug ? V1_CASE_PAGES[slug] : undefined;
  const project = getManagedProject(content.projects, slug ?? "");

  if (!slug || !visual || !LegacyBody) {
    return <Navigate to={lp("/")} replace />;
  }

  if (project && !project.published) {
    return <Navigate to={lp("/")} replace />;
  }

  const caseId = slug as CaseStudyId;
  const config = resolveCaseStudyConfig(caseId, locale, content.projects);
  // Older records may omit the employer or label an in-house team as a client.
  const organization = /^(empresa|company|cliente|client|cliente final|end client)$/i;
  const credits = caseStudyConfigs[locale][caseId].meta.filter(item => organization.test(item.k));
  const heroMeta = credits.length
    ? [...credits, ...config.meta.filter(item => !organization.test(item.k))]
    : config.meta;
  const pageSeo = getCasePageSeo(caseId, locale);
  const fullTitle =
    pageSeo?.title ?? `${config.title}${config.titleAccent ?? ""}`.trim();
  const description =
    pageSeo?.description ??
    config.about.find((paragraph) => paragraph.trim().length > 40)?.trim() ??
    config.subtitle;

  const heroOverrides: Record<string, string> = {
    bbnk: "/uploads/bbnk/bbnk-intro.png",
    "policia-federal": "/images/policia-federal-overview.png",
    claro: "/images/v2/claro-hero.jpg",
    eskgo: "/images/v2/eskgo-hero.jpg",
    etitulo: "/images/v2/tse-hero.jpg",
    "gerenciador-de-riscos-com-ai": "/images/v2/petrobras-hero.png",
    cashlog: "/images/v2/raizen-hero.png",
    gopan: "/images/v2/gopan-hero.jpg",
    trusthub: "/images/v2/trusthub-hero.jpg",
    unilever: "/images/v2/unilever/cocriacao.jpg",
  };

  const backgroundImage =
    heroOverrides[slug] ||
    resolveOverviewSrc(project) ||
    (slug === "cashlog"
      ? cashlogData.contextImg || cashlogData.researchImg
      : undefined) ||
    undefined;

  return (
    <V2CaseChrome
      slug={slug}
      breadcrumb={config.breadcrumb}
      stageColor={visual.themeColor}
    >
      <SeoHead
        title={fullTitle}
        description={description}
        path={`/cases/${slug}`}
        locale={locale}
        image={backgroundImage}
      />

      <main>
        <CaseHero
          slug={slug}
          name={visual.heroName ?? visual.displayName}
          kicker={config.kicker}
          subtitle={caseStudyConfigs[locale][caseId].subtitle}
          meta={heroMeta}
          stats={config.headerStats}
          color={visual.themeColor}
        />

        <div id="case-content" style={{ width: "100%", maxWidth: "100%", minWidth: 0, overflowX: "clip" }}>
          <CaseChromeProvider
            mode="v2"
            caseName={visual.heroName ?? visual.displayName}
          >
            <LegacyBody />
          </CaseChromeProvider>
        </div>
      </main>
    </V2CaseChrome>
  );
}
