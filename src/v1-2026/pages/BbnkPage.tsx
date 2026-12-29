import { RiskMark } from "../../components/cases/RiskMark";
import { CaseMacbook } from "../../components/cases/CaseMacbook";
import { CaseBlockSection, CaseImage } from "../../components/cases/CaseBlocks";
import { CaseEmbed } from "../../components/cases/CaseEmbed";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";
import {
  getManagedProject,
  getSectionImages,
} from "../../utils/projectMedia";

/** Bump whenever the pocket embed is rebuilt — forces a fresh iframe shell. */
const EMBED_SRC = "/embeds/bbnk/index.html?v=20260728w";

/** Case board — project introduction (bbnk-4 case board). */
const INTRO_SRC = "/uploads/bbnk/bbnk-intro.png";

/** UI mockup for Visão geral / Banking as a Service section. */
const VISAO_GERAL_SRC = "/uploads/bbnk/bbnk-visao-geral.png?v=20260728u";

const pageCopy = {
  pt: {
    overviewLabel: "01 / 03 · Visão geral",
    overviewTitle: "uma plataforma bancária para várias marcas.",
    overviewBody:
      "Na MJV, trabalhei na plataforma bancária do BBNK. Cada empresa podia aplicar sua própria marca. Ao desenhar a interface, mantive as informações e as ações principais em posições consistentes, mesmo quando mudavam as cores e o logotipo.",
    visualLabel: "02 / 03 · Conceito visual",
    visualTitle: "a cor orienta a navegação.",
    visualBody:
      "Usei a cor para destacar a próxima ação e o espaço entre os blocos para agrupar informações relacionadas.",
    protoLabel: "03 / 03 · Protótipo navegável",
    protoTitle: "da tela à próxima ação.",
    protoBody: "No protótipo, escolha uma ação e siga o caminho até a tela seguinte. Experimente o mesmo percurso no celular e no computador.",
  },
  en: {
    overviewLabel: "01 / 03 · Overview",
    overviewTitle: "one banking platform for multiple brands.",
    overviewBody:
      "At MJV, I worked on BBNK’s banking platform. Each company could apply its own branding. I kept key information and actions in consistent positions as colors and logos changed.",
    visualLabel: "02 / 03 · Visual concept",
    visualTitle: "color guides navigation.",
    visualBody:
      "I used color to draw attention to the next action and spacing to group related information.",
    protoLabel: "03 / 03 · Interactive prototype",
    protoTitle: "from one screen to the next.",
    protoBody: "Pick an action in the prototype and follow it to the next screen. Try the same path on mobile and desktop.",
  },
} as const;

function SectionGallery({
  images,
  title,
}: {
  images: { src: string; alt?: string }[];
  title: string;
}) {
  if (!images.length) return null;
  return (
    <div className="mt-6 flex flex-col gap-5">
      {images.map((image) => (
        <CaseImage
          key={image.src}
          src={image.src}
          alt={image.alt?.trim() || title}
        />
      ))}
    </div>
  );
}

export function BbnkPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const copy = pageCopy[locale];
  const config = resolveCaseStudyConfig("bbnk", locale, content.projects);
  const project = getManagedProject(content.projects, "bbnk");
  const visualImages = getSectionImages(project, locale, 1);
  const protoImages = getSectionImages(project, locale, 2);

  return (
    <CaseStudyLayout config={config} ogImage={INTRO_SRC}>
      <CaseBlockSection label={copy.overviewLabel} title={copy.overviewTitle}>
        <p className="max-w-3xl body-md">{copy.overviewBody}</p>
        <div className="mt-6">
          <CaseMacbook src={VISAO_GERAL_SRC} alt={copy.overviewTitle} width={1024} height={560} />
        </div>
      </CaseBlockSection>
      <CaseBlockSection label={copy.visualLabel} title={copy.visualTitle}>
        <p className="max-w-3xl body-md"><RiskMark closing text={copy.visualBody} phrase={locale === "en" ? "draw attention to the next action" : "destacar a próxima ação"} /></p>
        <SectionGallery images={visualImages} title={copy.visualTitle} />
      </CaseBlockSection>
      <CaseBlockSection label={copy.protoLabel} title={copy.protoTitle}>
        <p className="max-w-3xl body-md mb-8">{copy.protoBody}</p>
        <SectionGallery images={protoImages} title={copy.protoTitle} />
        <CaseEmbed
          src={EMBED_SRC}
          title="BBNK — protótipo navegável"
          designWidth={1366}
          designHeight={768}
        />
      </CaseBlockSection>
    </CaseStudyLayout>
  );
}
