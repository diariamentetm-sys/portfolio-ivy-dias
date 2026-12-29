import { RiskMark } from "../../components/cases/RiskMark";
import {
  AsIsJourneyMap,
  ASIS_STICKY_PINKS,
} from "../../components/cases/AsIsJourneyMap";
import {
  CaseBlockSection,
  CaseQuote,
} from "../../components/cases/CaseBlocks";
import { ToBeJourneyMap } from "../../components/cases/ToBeJourneyMap";
import { TripleDiamond } from "../../components/cases/TripleDiamond";
import {
  HandwritingTitle,
  ScratchColumns,
} from "../../components/cases/WorkshopCraft";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import {
  etituloCaseDataContent,
  etituloPageContent,
  type EtituloVerbatim,
} from "../../data/casePagesContent";
import { etituloData } from "../../data/caseStudies";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";
import {
  getManagedProject,
  getSectionImages,
} from "../../utils/projectMedia";

/** Petrobras PersonaScratchGrid voice — verbatims with source + emotion chip. */
function VerbatimScratchGrid({
  verbatims,
  sourceLabel,
  columns = 2,
}: {
  verbatims: readonly EtituloVerbatim[];
  sourceLabel: string;
  columns?: 2 | 3;
}) {
  const lastRowStart =
    verbatims.length - ((verbatims.length % columns) || columns);

  return (
    <ul
      className="v2-case-scratch-grid v2-case-scratch-grid--personas"
      data-cols={columns}
      style={{ ["--scratch-cols" as string]: columns }}
    >
      {verbatims.map((item, index) => {
        const isLastInRow =
          (index + 1) % columns === 0 || index === verbatims.length - 1;
        const isLastRow = index >= lastRowStart;
        const chipColor = ASIS_STICKY_PINKS[index % ASIS_STICKY_PINKS.length];

        return (
          <li
            key={`${item.source}-${index}`}
            className="v2-case-scratch-grid__item v2-case-persona"
            data-last-col={isLastInRow || undefined}
            data-last-row={isLastRow || undefined}
          >
            <div className="v2-case-persona__head">
              <span
                className="v2-case-persona__icon"
                style={{ backgroundColor: chipColor }}
                aria-hidden
              >
                {item.emotion}
              </span>
              <div className="v2-case-persona__meta">
                <p className="v2-case-scratch-grid__micro">{item.source}</p>
                <p className="v2-case-persona__tower">{sourceLabel}</p>
              </div>
            </div>
            <p className="v2-case-scratch-grid__body v2-case-persona__quote">
              “{item.quote}”
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function EtituloPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const config = resolveCaseStudyConfig("etitulo", locale, content.projects);
  const page = etituloPageContent[locale];
  const caseData = etituloCaseDataContent[locale];
  const project = getManagedProject(content.projects, "etitulo");
  const personaImages = getSectionImages(project, locale, 6);

  const personas = caseData.personas.map((persona, index) => {
    const managed = personaImages[index];
    const fallback = etituloData.personas[index];
    return {
      nome: persona.nome,
      meta: persona.meta,
      tags: persona.tags,
      quote: persona.quote,
      mot: persona.mot,
      obj: persona.obj,
      img: persona.img || managed?.src || fallback?.img || "",
      imgAlt:
        persona.imgAlt || managed?.alt || fallback?.imgAlt || persona.nome,
    };
  });

  const closingQuote = `${page.sections.s05.quote}${page.sections.s05.quoteAccent}${page.sections.s05.quoteEnd}`;

  return (
    <CaseStudyLayout config={config}>
      <CaseBlockSection
        number="01"
        label={page.sections.challenge.label}
        title={page.sections.challenge.title}
        tool={page.sections.challenge.tool}
        toolLabel={page.sections.challenge.toolLabel}
      >
        <p className="max-w-3xl body-md">{page.sections.challenge.body}</p>
        <p className="mt-4 max-w-3xl body-md font-medium text-neutral-950">
          {page.sections.challenge.invite}
        </p>
        <p className="eyebrow mt-10">{page.sections.motivators.label}</p>
        <div className="mt-4 grid gap-6 md:grid-cols-3 md:gap-8">
          {page.sections.motivators.items.map((item) => (
            <div key={item.t}>
              <HandwritingTitle>{item.t}</HandwritingTitle>
              <p className="body-md" style={{ margin: "0.75rem 0 0" }}>
                {item.d}
              </p>
            </div>
          ))}
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="02"
        label={page.sections.s03.label}
        title={page.sections.s03.title}
      >
        {page.sections.s03.body ? (
          <p className="max-w-3xl body-md">{page.sections.s03.body}</p>
        ) : null}
        <div className={page.sections.s03.body ? "mt-8" : undefined}>
          <TripleDiamond phases={page.sections.s03.phases} />
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="03"
        label={page.sections.s02.label}
        title={page.sections.s02.title}
        tool={page.sections.s02.tool}
        toolLabel={page.sections.s02.toolLabel}
      >
        <p className="max-w-3xl body-md">{page.sections.s02.body}</p>
        <div className="mt-10">
          <AsIsJourneyMap
            title={page.sections.s02.mapTitle}
            momentLane={page.sections.s02.momentLane}
            painLane={page.sections.s02.painLane}
            emotionLane={page.sections.s02.emotionLane}
            phases={caseData.asIsJourney}
          />
        </div>
        <div className="mt-14">
          <HandwritingTitle>
            {page.sections.s02.verbatimsTitle}
          </HandwritingTitle>
          <div className="mt-8">
            <VerbatimScratchGrid
              verbatims={caseData.verbatims}
              sourceLabel={page.sections.s02.verbatimsSourceLabel}
            />
          </div>
        </div>
      </CaseBlockSection>

      <CaseQuote
        label={page.sections.s05.label}
        quote={closingQuote}
        maxWidth="max-w-3xl"
        showSticker={false}
      >
        <p>{page.sections.s05.body}</p>
      </CaseQuote>

      <CaseBlockSection
        label={page.sections.s06.label}
        title={page.sections.s06.title}
      >
        <ScratchColumns
          columns={3}
          items={caseData.pains.map((pain) => ({
            t: `${pain.n} · ${pain.t}`,
            d: pain.d,
          }))}
        />
      </CaseBlockSection>

      <CaseBlockSection
        label={page.sections.s02.label}
        title={page.sections.s02.lensesTitle}
      >
        <p className="max-w-3xl body-md">{page.sections.s02.lensesBody}</p>

        <p className="eyebrow mt-10">{page.sections.s02.heuristicLabel}</p>
        <HandwritingTitle>{page.sections.s02.heuristicTitle}</HandwritingTitle>
        <p className="mt-3 max-w-3xl body-md">
          {page.sections.s02.heuristicBody}
        </p>
        <div className="mt-6">
          <ScratchColumns
            columns={2}
            sticky
            stickyColors={ASIS_STICKY_PINKS}
            items={caseData.heuristicIssues}
          />
        </div>

        <p className="eyebrow mt-12">{page.sections.s02.communicationLabel}</p>
        <HandwritingTitle>
          {page.sections.s02.communicationTitle}
        </HandwritingTitle>
        <p className="mt-3 max-w-3xl body-md">
          {page.sections.s02.communicationBody}
        </p>
        <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-10">
          {caseData.communicationLenses.map((item) => (
            <div key={item.t}>
              <HandwritingTitle>{item.t}</HandwritingTitle>
              <p className="body-md" style={{ margin: "0.75rem 0 0" }}>
                {item.d}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-neutral-600">
          {page.sections.s02.communicationRef}
        </p>

        <p className="eyebrow mt-12">{page.sections.s02.marketLabel}</p>
        <HandwritingTitle>{page.sections.s02.marketTitle}</HandwritingTitle>
        <p className="mt-3 max-w-3xl body-md">
          {page.sections.s02.marketBody}
        </p>
        <div className="mt-6">
          <ScratchColumns
            columns={2}
            sticky
            stickyColors={ASIS_STICKY_PINKS}
            items={caseData.marketPractices}
          />
        </div>

        <p className="mt-10 max-w-3xl body-md font-medium text-neutral-950">
          {page.sections.s02.lensesClose}
        </p>
      </CaseBlockSection>

      <CaseBlockSection
        number="04"
        label={page.sections.s04.label}
        title={page.sections.s04.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s04.intro}</p>

        <p className="eyebrow mt-10">{page.sections.s04.insightsLabel}</p>
        <div
          className="mt-4 flex flex-wrap gap-8 md:gap-12"
          style={{
            paddingTop: "1rem",
            borderTop:
              "1px solid color-mix(in srgb, var(--v2-ink) 14%, transparent)",
          }}
        >
          {page.sections.s04.insights.map((stat) => (
            <div key={stat.label} style={{ minWidth: "8rem" }}>
              <p className="v2-case-hand-title" style={{ margin: 0 }}>
                {stat.value}
              </p>
              <p
                className="mt-1 text-sm leading-snug"
                style={{
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  opacity: 0.55,
                }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
          {personas.map((persona) => (
            <article key={persona.nome} className="etitulo-persona">
              {persona.img ? (
                <img
                  className="etitulo-persona__photo"
                  src={persona.img}
                  alt={persona.imgAlt || persona.nome}
                  loading="lazy"
                  decoding="async"
                />
              ) : null}
              <div className="etitulo-persona__body">
                <HandwritingTitle>{persona.nome}</HandwritingTitle>
                <p className="mt-1 text-sm text-neutral-500">{persona.meta}</p>
                {persona.quote ? (
                  <p className="etitulo-persona__quote">“{persona.quote}”</p>
                ) : (
                  <>
                    <p className="eyebrow mt-4 mb-1.5">
                      {page.sections.s04.motivationLabel}
                    </p>
                    <p className="text-sm leading-relaxed text-neutral-700">
                      {persona.mot}
                    </p>
                    <p className="eyebrow mt-3.5 mb-1.5">
                      {page.sections.s04.objectiveLabel}
                    </p>
                    <p className="text-sm leading-relaxed text-neutral-700">
                      {persona.obj}
                    </p>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        label={page.sections.s07.label}
        title={page.sections.s07.title}
      >
        <p className="max-w-2xl body-md mb-8">{page.sections.s07.intro}</p>
        <div className="etitulo-onboarding">
          <ToBeJourneyMap
            title={page.sections.s07.mapTitle}
            steps={caseData.steps}
            phases={page.sections.s07.phases}
          />
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        label={page.sections.s08.label}
        title={page.sections.s08.title}
      >
        <p className="max-w-2xl body-md mb-8">{page.sections.s08.intro}</p>
        <ScratchColumns
          columns={2}
          items={caseData.oportunidades.map((item) => ({
            t: `${item.n} · ${item.tag} · ${item.t}`,
            d: item.d,
          }))}
        />
      </CaseBlockSection>

      <CaseQuote
        label={page.sections.closing.kicker}
        quote={<RiskMark closing text={`${page.sections.closing.titleBefore}${page.sections.closing.titleAccent}`} phrase={locale === "en" ? ["barriers in the voter’s digital experience","connecting each stage of discovery"] : ["dificuldades de acesso enfrentadas pelo cidadão","conectar as etapas do discovery"]} />}
        showSticker
        maxWidth="max-w-3xl"
      />
    </CaseStudyLayout>
  );
}
