import { RiskMark, useCasePen } from "../cases/RiskMark";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import { useLocale } from "../../i18n/LocaleContext";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import { getCasePageSeo } from "../../seo/pageMeta";
import { buildCaseJsonLd } from "../../seo/siteConfig";
import type { CaseStudyConfig } from "../../types/portfolio";
import { getManagedProject } from "../../utils/projectMedia";
import { SeoHead } from "../seo/SeoHead";
import { PostItTag } from "../ui/PostItTag";
import { useCaseChromeMode, useCaseChromeName } from "./CaseChromeContext";
import { Footer } from "./Footer";

type CaseStudyLayoutProps = {
  config: CaseStudyConfig;
  children: ReactNode;
  /** Optional cover image for Open Graph / schema */
  ogImage?: string;
};

export function CaseStudyLayout({
  config,
  children,
  ogImage,
}: CaseStudyLayoutProps) {
  const chromeMode = useCaseChromeMode();
  const caseName = useCaseChromeName();
  const { locale, t } = useLocale();
  const penRoot = useCasePen(config.id, locale, config.about.join("\n"));
  const lp = useLocalizedPath();
  const { content } = useContent();
  const project = getManagedProject(content.projects, config.id);
  const pageSeo = getCasePageSeo(config.id, locale);
  const resolvedOgImage =
    pageSeo?.ogImage?.trim() ||
    ogImage?.trim() ||
    project?.overviewImage?.trim() ||
    undefined;
  const seoTitle = pageSeo?.title ?? `${config.title}${config.titleAccent ?? ""}`.trim();
  const seoDescription =
    pageSeo?.description ??
    config.about.find((paragraph) => paragraph.trim().length > 40)?.trim() ??
    config.subtitle;

  /* V2 host owns chrome + hero — V1 content, Petrobras template skin. */
  if (chromeMode === "v2") {
    const contextName = caseName ?? config.title;
    return (
      <div ref={penRoot} className="v2-legacy-case-body">
        <section
          className="v2-case-section ivy-case-dark"
          id="contexto"
          aria-label={t.caseChrome.aboutProject}
        >
          <div className="ivy-case-tag">
            <span>[ 01 / {t.caseChrome.context} ]</span>
            <span>{contextName} ↘</span>
          </div>
          <h2 className="ivy-case-sr">{t.caseChrome.aboutProject}</h2>
          <div className="v2-case-section__body ivy-case-dark__copy">
            {config.about.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>
                <RiskMark text={paragraph} phrase={contextHighlights[config.id]?.[locale] ?? ""} />
              </p>
            ))}
            {config.tags.length ? (
              <div className="v2-case-about__tags">
                {config.tags.map((tag) => (
                  <span key={tag} className="v2-case-about__tag">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </section>
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        path={config.path}
        image={resolvedOgImage}
        type="article"
        locale={locale}
        robots={pageSeo?.robots}
        jsonLd={buildCaseJsonLd({
          title: seoTitle,
          description: seoDescription,
          path: config.path,
          image: resolvedOgImage,
          locale,
        })}
      />

      <nav
        className="sticky top-0 z-40 flex items-center justify-between px-5 md:px-16 py-4 backdrop-blur-md bg-neutral-50/90 border-b border-neutral-200"
        aria-label={locale === "en" ? "Case navigation" : "Navegação do case"}
      >
        <Link
          to={lp("/#trabalhos")}
          className="text-sm font-semibold text-neutral-950 hover:text-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {t.caseChrome.back}
        </Link>
        <div className="eyebrow hidden sm:block">{config.breadcrumb}</div>
      </nav>

      <main>
        <article>
          <header className="max-w-5xl mx-auto px-5 md:px-16 pt-16 md:pt-24 pb-10">
            <p className="eyebrow mb-6 text-accent">{config.kicker}</p>
            <h1 className="display-h1 max-w-4xl">
              {config.title}
              {config.titleAccent && (
                <span className="text-accent">{config.titleAccent}</span>
              )}
            </h1>
            <p className="mt-6 max-w-2xl body-lg">{config.subtitle}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {config.tags.map((tag, index) => (
                <PostItTag key={tag} index={index}>
                  {tag}
                </PostItTag>
              ))}
            </div>
            {config.headerStats && (
              <div className="mt-8 flex flex-wrap gap-6 md:gap-14 pt-7 border-t border-neutral-200">
                {config.headerStats.map((stat) => (
                  <div key={stat.label}>
                    <div className="stat-value text-accent">{stat.value}</div>
                    <div className="text-xs text-neutral-500 mt-1.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </header>

          <section
            className="max-w-5xl mx-auto px-5 md:px-16 pb-12 grid md:grid-cols-2 gap-8 md:gap-16"
            aria-label={t.caseChrome.aboutProject}
          >
            <div className="grid grid-cols-2 gap-px bg-neutral-200 border border-neutral-200 rounded-ui overflow-hidden self-start shadow-card">
              {config.meta.map((item) => (
                <div key={item.k} className="bg-white p-5">
                  <div className="eyebrow mb-1.5">{item.k}</div>
                  <div className="text-sm font-medium text-neutral-950">
                    {item.v}
                  </div>
                </div>
              ))}
            </div>
            <div>
              <h2 className="eyebrow mb-4 text-accent">
                {t.caseChrome.aboutProject}
              </h2>
              {config.about.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 24)}
                  className="body-md mb-4 last:mb-0"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          {children}
        </article>

        <nav
          className="max-w-5xl mx-auto px-5 md:px-16 py-12 border-t border-neutral-200"
          aria-label={
            locale === "en" ? "Related work" : "Trabalhos relacionados"
          }
        >
          <div className="flex flex-wrap gap-3">
            <Link to={lp("/#trabalhos")} className="btn-ghost">
              {t.caseChrome.allWork}
            </Link>
            {config.next && (
              <Link to={lp(config.next.path)} className="btn-primary">
                {config.next.label}
              </Link>
            )}
          </div>
          {pageSeo?.related?.length ? (
            <p className="mt-6 text-sm text-neutral-500">
              <span className="font-medium text-neutral-700">
                {t.caseChrome.alsoSee}:{" "}
              </span>
              {pageSeo.related.map((item, index) => (
                <span key={item.path}>
                  {index > 0 ? " · " : null}
                  <Link
                    to={lp(item.path)}
                    className="text-neutral-700 underline-offset-2 hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {item.label}
                  </Link>
                </span>
              ))}
            </p>
          ) : null}
        </nav>
      </main>

      <div className="border-t border-neutral-200">
        <Footer />
      </div>
    </div>
  );
}

const contextHighlights: Record<string, { pt: string[]; en: string[] }> = {
  "cashlog": { pt: ["otimizar a aprovação de demandas","8 perfis distintos"], en: ["optimize investment line demand approval","8 distinct user profiles"] },
  "claro": { pt: ["o que o cliente precisava ver primeiro","discovery dos cards de venda"], en: ["what customers should see first","discovery for the sales cards"] },
  "eskgo": { pt: ["publiquei na Vercel em dois dias","com apoio de IA"], en: ["deployed it to production on Vercel","built the app with AI tools"] },
  "unilever": { pt: ["autonomia dos funcionários operacionais","validar hipóteses"], en: ["giving Unilever factory workers autonomy","validate hypotheses"] },
  "etitulo": { pt: ["liderei a squad de CX","Product Discovery"], en: ["led a CX squad","product discovery"] },
  "bbnk": { pt: ["operações rápidas e seguras","banking as a service"], en: ["fast, secure operations","banking-as-a-service"] },
  "gopan": { pt: ["priorização de cada sprint","financiamento de veículos para parceiros e clientes"], en: ["sprint planning","vehicle financing experiences for partners and customers"] },
  "trusthub": { pt: ["simplificar a gestão financeira","arquitetura da informação"], en: ["simplify financial management","information architecture"] },
  "policia-federal": { pt: ["alinhar especialistas de diversas regiões","a jornada futura"], en: ["align specialists from many regions","the future journey"] },
  "gerenciador-de-riscos-com-ai": { pt: ["consultavam e conferiam informações","orientar os testes do assistente"], en: ["found and verified information","guide testing of the assistant"] },
};
