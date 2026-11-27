import {
  AsIsJourneyMap,
  ASIS_STICKY_PINKS,
} from "../../components/cases/AsIsJourneyMap";
import {
  CaseBlockSection,
  CaseImage,
  CaseQuote,
} from "../../components/cases/CaseBlocks";
import { TripleDiamond } from "../../components/cases/TripleDiamond";
import {
  HandwritingTitle,
  ScratchColumns,
  ScratchDivider,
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
  mapManagedOrFallback,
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
  const personaImages = getSectionImages(project, locale, 3);

  const personas = mapManagedOrFallback(
    personaImages,
    etituloData.personas.map((persona, index) => ({
      src: persona.img,
      alt: caseData.personas[index]?.imgAlt ?? persona.imgAlt,
    })),
  ).map((image, index) => {
    const base = caseData.personas[index];
    return {
      nome: base?.nome ?? image.alt ?? `Persona ${index + 1}`,
      meta: base?.meta ?? "",
      tags: base?.tags ?? [],
      mot: base?.mot ?? "",
      obj: base?.obj ?? "",
      img: image.src,
      imgAlt: image.alt || base?.imgAlt || "",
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

        <ScratchDivider />

        <div className="mt-2">
          <HandwritingTitle>{page.sections.s02.lensesTitle}</HandwritingTitle>
          <p className="mt-4 max-w-3xl body-md">{page.sections.s02.lensesBody}</p>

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

          <p className="eyebrow mt-12">
            {page.sections.s02.communicationLabel}
          </p>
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
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        label={page.sections.s04.label}
        title={page.sections.s04.title}
      >
        <p className="max-w-2xl body-md mb-8">{page.sections.s04.intro}</p>
        <div className="grid md:grid-cols-3 gap-8 md:gap-6">
          {personas.map((persona) => (
            <div key={persona.nome} className="overflow-hidden">
              {persona.img ? (
                <CaseImage
                  src={persona.img}
                  alt={persona.imgAlt ?? persona.nome}
                  className="!rounded-none shadow-none border-b border-neutral-200"
                />
              ) : null}
              <div className="pt-5">
                <HandwritingTitle>{persona.nome}</HandwritingTitle>
                <p className="mt-1 text-sm text-neutral-500">{persona.meta}</p>
                {persona.tags.length > 0 ? (
                  <div
                    className="v2-case-about__tags"
                    style={{ marginTop: "0.85rem" }}
                  >
                    {persona.tags.map((tag) => (
                      <span key={tag} className="v2-case-about__tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
                <div
                  className="mt-4 pt-4"
                  style={{
                    borderTop:
                      "1px solid color-mix(in srgb, var(--v2-ink) 14%, transparent)",
                  }}
                >
                  <p className="eyebrow mb-1.5">
                    {page.sections.s04.motivationLabel}
                  </p>
                  <p className="text-sm leading-relaxed text-neutral-700">
                    {persona.mot}
                  </p>
                </div>
                <div className="mt-3.5">
                  <p className="eyebrow mb-1.5">
                    {page.sections.s04.objectiveLabel}
                  </p>
                  <p className="text-sm leading-relaxed text-neutral-700">
                    {persona.obj}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CaseBlockSection>

      <CaseQuote
        label={page.sections.s05.label}
        quote={closingQuote}
        maxWidth="max-w-3xl"
      >
        <p>{page.sections.s05.body}</p>
      </CaseQuote>

      <CaseBlockSection
        label={page.sections.s06.label}
        title={page.sections.s06.title}
      >
        <ScratchColumns
          columns={2}
          items={caseData.pains.map((pain) => ({
            t: `${pain.n} · ${pain.t}`,
            d: pain.d,
          }))}
        />
      </CaseBlockSection>

      <CaseBlockSection
        label={page.sections.s07.label}
        title={page.sections.s07.title}
      >
        <p className="max-w-2xl body-md mb-8">{page.sections.s07.intro}</p>
        <ScratchColumns
          columns={4}
          items={caseData.steps.map((step) => ({
            t: `${step.n} · ${step.t}`,
            d: step.d,
          }))}
        />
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
        quote={`${page.sections.closing.titleBefore}${page.sections.closing.titleAccent}`}
        showSticker
        maxWidth="max-w-3xl"
      />
    </CaseStudyLayout>
  );
}
