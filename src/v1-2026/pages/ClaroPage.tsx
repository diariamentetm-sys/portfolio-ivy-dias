import { RiskMark } from "../../components/cases/RiskMark";
import {
  BulletList,
  CaseImage,
  CaseQuote,
  CaseSection,
} from "../../components/cases/CaseBlocks";
import { ClaroRequirementsBoard } from "../../components/cases/ClaroRequirementsBoard";
import { TargetVoteDiagram } from "../../components/cases/TargetVoteDiagram";
import {
  HandwritingTitle,
  ScratchColumns,
} from "../../components/cases/WorkshopCraft";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { MiroUserChip } from "../../components/ui/MiroUserChip";
import { useContent } from "../../content/ContentContext";
import {
  claroCaseDataContent,
  claroPageContent,
} from "../../data/casePagesContent";
import { claroData } from "../../data/caseStudies";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";
import {
  getManagedProject,
  getSectionImages,
  mapManagedOrFallback,
} from "../../utils/projectMedia";

export function ClaroPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const config = resolveCaseStudyConfig("claro", locale, content.projects);
  const page = claroPageContent[locale];
  const caseData = claroCaseDataContent[locale];
  const project = getManagedProject(content.projects, "claro");
  const cardImages = getSectionImages(project, locale, 5);

  const cards = mapManagedOrFallback(
    cardImages,
    claroData.cards.map((card, index) => ({
      src: card.src,
      alt: caseData.cardAlts[index],
    })),
  );

  const maxParticipants = Math.max(1, ...caseData.funil.map(({ n }) => Number(n)));
  const ruleGroups = [
    {
      title: page.sections.s03.groupTitles.premissas,
      items: caseData.premissas,
    },
    {
      title: page.sections.s03.groupTitles.restricoes,
      items: caseData.restricoes,
    },
    {
      title: page.sections.s03.groupTitles.riscos,
      items: caseData.riscos,
    },
  ];

  return (
    <CaseStudyLayout config={config}>
      <CaseSection
        number="01"
        kicker={page.sections.s01.kicker}
        title={page.sections.s01.title}
      >
        <div className="max-w-3xl flex flex-col gap-4">
          {page.sections.s01.body.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>
        <div
          className="mt-6 claro-funil-board"
          aria-label={page.sections.s01.funilLabel}
        >
          <p className="eyebrow mb-4">{page.sections.s01.funilLabel}</p>
          <div className="claro-funil-board__rows flex flex-col gap-4">
            {caseData.funil.map((item) => (
              <div
                key={item.s}
                className="grid grid-cols-[120px_1fr_auto] gap-4 items-center"
              >
                <div className="text-sm font-medium text-neutral-950">
                  {item.s}
                </div>
                <div className="h-2 rounded-full bg-neutral-200">
                  <div
                    className="h-2 rounded-full"
                    style={{ width: `${100 * Number(item.n) / maxParticipants}%`, backgroundColor: "var(--ivy-blue)" }}
                  />
                </div>
                <div className="claro-funil-board__metric text-sm text-neutral-500">
                  <strong className="text-neutral-950 text-base">{item.n}</strong>{" "}
                  · {item.d}
                </div>
              </div>
            ))}
          </div>
          <div className="claro-funil-board__presence" aria-hidden="true">
            {caseData.perfis.map((perfil, index) => (
              <MiroUserChip key={perfil} name={perfil} index={index} />
            ))}
          </div>
        </div>
      </CaseSection>

      <CaseSection
        number="02"
        kicker={page.sections.s02.kicker}
        title={page.sections.s02.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s02.body}</p>
        <div className="case-scenarios">
          {[
            { label: page.sections.s02.macroLabel, items: caseData.macro },
            { label: page.sections.s02.compLabel, items: caseData.comp },
          ].map(({ label, items }) => (
            <section key={label}>
              <h3>
                <span>{items.length}</span>{" "}
                {label.replace(/^\d+\s*/, "")}
              </h3>
              <ul>
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ))}
        </div>
      </CaseSection>

      <CaseSection
        number="03"
        kicker={page.sections.s03.kicker}
        title={page.sections.s03.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s03.body}</p>
        <div className="case-criteria">
          {ruleGroups.map((group) => (
            <div key={group.title} className="case-criteria__column">
              <HandwritingTitle>{group.title}</HandwritingTitle>
              <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
      </CaseSection>

      <CaseSection
        number="04"
        kicker={page.sections.s04.kicker}
        title={page.sections.s04.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s04.body}</p>
        <div className="case-methods">
          <article>
            <h3>{page.sections.s04.diagramLabel}</h3>
            <p className="body-md">{page.sections.s04.diagram}</p>
          </article>
          <article>
            <h3>Zen Voting</h3>
            <p className="body-md">{page.sections.s04.voteLegend}</p>
          </article>
        </div>
        <div className="mt-6">
          <TargetVoteDiagram
            primary={caseData.regrasP}
            secondary={caseData.regrasS}
            tertiary={caseData.regrasT}
            ringLabels={page.sections.s04.ringLabels}
            voteUnit={page.sections.s04.voteUnit}
            participants={caseData.perfis}
            locale={locale}
          />
        </div>
        <div className="case-finding">
          <h3>{page.sections.s04.findingLabel}</h3>
          <dl>
            {[...caseData.regrasP, ...caseData.regrasS, ...caseData.regrasT]
              .sort((a, b) => b.v - a.v)
              .slice(0, 3)
              .map(({ t, v }) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd><strong>{v}</strong> {page.sections.s04.voteUnit}</dd>
                </div>
              ))}
          </dl>
          <p className="max-w-3xl body-md">{page.sections.s04.finding}</p>
        </div>
      </CaseSection>

      <CaseSection
        number="05"
        kicker={page.sections.s05.kicker}
        title={page.sections.s05.title}
        divided
      >
        <p className="max-w-3xl body-md">{page.sections.s05.intro}</p>
        <div className="case-mvp">
          <div className="case-mvp__goal">
            <HandwritingTitle>{page.sections.s05.productGoalLabel}</HandwritingTitle>
            <p className="max-w-3xl body-md">{page.sections.s05.productGoal}</p>
          </div>
          <div>
            <HandwritingTitle>
              {page.sections.s05.expectedResultsLabel}
            </HandwritingTitle>
            <div className="mt-3">
              <BulletList items={caseData.resultados} />
            </div>
          </div>
          <div>
            <HandwritingTitle>
              {page.sections.s05.validationMetricsLabel}
            </HandwritingTitle>
            <div className="mt-3 v2-case-about__tags">
              {caseData.metricas.map((metrica) => (
                <span key={metrica} className="v2-case-about__tag">
                  {metrica}
                </span>
              ))}
            </div>
          </div>
        </div>
      </CaseSection>

      <CaseSection
        number="06"
        kicker={page.sections.s06.kicker}
        title={page.sections.s06.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s06.body}</p>
        <ScratchColumns
          columns={2}
          items={[
            {
              t: page.sections.s06.jointWorkTitle,
              d: page.sections.s06.jointWorkBody,
            },
            {
              t: "8",
              d: page.sections.s06.cardsReadyBody,
            },
          ]}
        />
        <div className="mt-8">
          <p className="eyebrow mb-3.5">{page.sections.s06.cardArchLabel}</p>
          <ClaroRequirementsBoard />
        </div>
        <div className="mt-8">
          <p className="eyebrow mb-3.5">{page.sections.s06.finalSetLabel}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {cards.map((card) => (
              <CaseImage key={card.src} src={card.src} alt={card.alt} />
            ))}
          </div>
        </div>
      </CaseSection>

      <CaseQuote quote={<RiskMark closing text={caseData.quote} phrase={locale === "en" ? ["what customers needed to compare at a glance","up to 45 people"] : ["o que o cliente precisava comparar de imediato","até 45 pessoas"]} />} maxWidth="max-w-2xl" showSticker />
    </CaseStudyLayout>
  );
}
