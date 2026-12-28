import {
  CaseImage,
  CaseQuote,
  CaseSection,
} from "../../components/cases/CaseBlocks";
import { CaseEmbed } from "../../components/cases/CaseEmbed";
import {
  HandwritingTitle,
  ScratchColumns,
  SCRATCH_STICKY_YELLOWS,
} from "../../components/cases/WorkshopCraft";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import {
  cashlogCaseDataContent,
  cashlogPageContent,
} from "../../data/casePagesContent";
import { cashlogData } from "../../data/caseStudies";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";
import {
  getManagedProject,
  getSectionImages,
  resolveOverviewSrc,
} from "../../utils/projectMedia";

/** Bump whenever the Cashlog embed is rebuilt — forces a fresh iframe shell. */
const EMBED_SRC = "/embeds/cashlog/index.html?v=20260731a";

function ImageGrid({
  label,
  images,
}: {
  label: string;
  images: { src: string; alt: string; width: number; height: number }[];
}) {
  return (
    <div className="mt-10">
      <p className="eyebrow mb-4">{label}</p>
      <div className="flex flex-col gap-5">
        {images.map((image) => (
          <CaseImage
            key={image.src}
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            zoomable
          />
        ))}
      </div>
    </div>
  );
}

export function CashlogPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const config = resolveCaseStudyConfig("cashlog", locale, content.projects);
  const page = cashlogPageContent[locale];
  const caseData = cashlogCaseDataContent[locale];
  const project = getManagedProject(content.projects, "cashlog");
  const overviewSrc = resolveOverviewSrc(project);
  const researchImages = getSectionImages(project, locale, 1);

  const researchSrc = researchImages[0]?.src?.trim() || cashlogData.researchImg;
  const showOverview = Boolean(overviewSrc && overviewSrc !== researchSrc);

  const screen = (file: string, width: number, height: number, alt: string) => ({
    src: `/images/v2/cashlog/originais/${file}.png`, width, height, alt,
  });
  const wireframes = [
    screen("dashboard", 2732, 2016, caseData.wireframeAlts[0]),
    screen("tancagem", 2732, 1282, caseData.wireframeAlts[1]),
    screen("acompanhamento", 2732, 1282, caseData.wireframeAlts[2]),
    screen("resumo", 2424, 8192, locale === "pt" ? "Resumo da demanda de investimento" : "Investment request summary"),
    screen("priorizacao", 2732, 3584, caseData.wireframeAlts[3]),
  ];
  const uiScreens = [
    screen("dashboard-raizen", 2400, 1700, caseData.uiScreenAlts[0]),
    screen("priorizador", 2395, 1704, caseData.uiScreenAlts[1]),
    screen("linha-investimento", 2410, 3678, locale === "pt" ? "Seleção da linha de investimento" : "Investment category selection"),
  ];

  return (
    <CaseStudyLayout config={config}>
      {showOverview ? (
        <CaseSection
          number="00"
          kicker={locale === "pt" ? "Visão geral" : "Overview"}
          title={
            locale === "pt" ? "Cashlog na Raízen" : "Cashlog at Raízen"
          }
        >
          <CaseImage
            src={overviewSrc}
            alt={`${config.title}${config.titleAccent ?? ""}`}
            fill
            priority
          />
        </CaseSection>
      ) : null}

      <CaseSection
        number="01"
        kicker={page.sections.s01.kicker}
        title={page.sections.s01.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s01.body}</p>
        <div
          className="mt-10 flex flex-wrap gap-8 md:gap-12"
          style={{
            paddingTop: "1rem",
            borderTop:
              "1px solid color-mix(in srgb, var(--v2-ink) 14%, transparent)",
          }}
        >
          {page.sections.s01.stats.map((stat) => (
            <div key={stat.label} style={{ minWidth: "8rem", maxWidth: "16rem" }}>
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
      </CaseSection>

      <CaseSection
        number="02"
        kicker={page.sections.s02.kicker}
        title={page.sections.s02.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s02.body}</p>
        <p className="eyebrow mt-10 mb-4">{page.sections.s02.profilesLabel}</p>
        <ScratchColumns
          columns={4}
          sticky
          stickyColors={SCRATCH_STICKY_YELLOWS}
          items={caseData.perfis.map((perfil) => ({
            t: perfil.t,
            d: perfil.d,
          }))}
        />
        <div className="mt-10">
          <CaseImage src={researchSrc} alt={caseData.researchImgAlt} />
        </div>
      </CaseSection>

      <CaseSection
        number="03"
        kicker={page.sections.s03.kicker}
        title={page.sections.s03.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s03.body}</p>
        <p className="eyebrow mt-10 mb-4">{page.sections.s03.discoveriesLabel}</p>
        <ScratchColumns
          columns={2}
          sticky
          stickyColors={SCRATCH_STICKY_YELLOWS}
          items={caseData.descobertas}
        />
      </CaseSection>

      <CaseSection
        number="04"
        kicker={page.sections.s04.kicker}
        title={page.sections.s04.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s04.body}</p>
        <div className="mt-10">
          <ScratchColumns
            columns={3}
            items={caseData.diretrizes.map((item) => ({
              t: item.n,
              d: item.d,
            }))}
          />
        </div>
        <ImageGrid
          label={page.sections.s04.wireframesLabel}
          images={wireframes}
        />
      </CaseSection>

      <CaseSection
        number="05"
        kicker={page.sections.s05.kicker}
        title={page.sections.s05.title}
      >
        <p className="max-w-3xl body-md">{page.sections.s05.body}</p>

        <p className="eyebrow mt-10 mb-3">{page.sections.s05.paletteLabel}</p>
        <HandwritingTitle>
          {locale === "pt" ? "Cores do produto" : "Product colors"}
        </HandwritingTitle>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {cashlogData.palette.map((color) => (
            <div key={color.hex} className="min-w-0">
              <div
                className="h-24 w-full"
                style={{
                  backgroundColor: color.hex,
                  borderRadius: 3,
                  border:
                    "1px solid color-mix(in srgb, var(--v2-ink) 14%, transparent)",
                }}
              />
              <p
                className="mt-2.5 font-mono text-xs"
                style={{ color: "var(--v2-ink)", margin: "0.65rem 0 0" }}
              >
                {color.hex}
              </p>
              <p
                className="text-xs"
                style={{
                  margin: "0.2rem 0 0",
                  opacity: 0.55,
                  color: "var(--v2-ink)",
                }}
              >
                {color.name}
              </p>
            </div>
          ))}
        </div>

        <ImageGrid
          label={page.sections.s05.uiScreensLabel}
          images={uiScreens}
        />

        <p className="eyebrow mt-12 mb-3">{page.sections.s05.protoLabel}</p>
        <HandwritingTitle>
          {locale === "pt" ? "Explore o Cashlog" : "Explore Cashlog"}
        </HandwritingTitle>
        <p className="max-w-3xl body-md mt-3 mb-8">{page.sections.s05.protoBody}</p>
        <CaseEmbed
          src={EMBED_SRC}
          title={
            locale === "en"
              ? "Cashlog Raízen — navigable prototype"
              : "Cashlog Raízen — protótipo navegável"
          }
          designWidth={1200}
          designHeight={857}
          mobileLayout="scaled"
        />
      </CaseSection>

      <CaseQuote quote={caseData.quote} maxWidth="max-w-3xl" showSticker />
    </CaseStudyLayout>
  );
}
