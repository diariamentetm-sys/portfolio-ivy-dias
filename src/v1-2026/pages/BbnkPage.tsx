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
      "O BBNK oferecia uma plataforma bancária que outras empresas podiam apresentar com a própria marca. Como consultora de UX e UI, trabalhei na parte que precisava continuar familiar para o cliente a cada troca de identidade visual. Isso incluía a posição das informações e o destaque dado à próxima ação.",
    visualLabel: "02 / 03 · Conceito visual",
    visualTitle: "a cor orienta a navegação.",
    visualBody:
      "Usei a cor para chamar atenção para as ações e deixei espaço entre os grupos de informação. Compare as telas abaixo e repare no que chama seu olhar primeiro em cada uma.",
    protoLabel: "03 / 03 · Protótipo navegável",
    protoTitle: "da tela à próxima ação.",
    protoBody: "No protótipo, escolha uma ação e siga o caminho até a tela seguinte. Experimente o mesmo percurso no celular e no computador.",
  },
  en: {
    overviewLabel: "01 / 03 · Overview",
    overviewTitle: "one banking platform for multiple brands.",
    overviewBody:
      "BBNK offered a banking platform that businesses could put their own brand on. As a UX and UI consultant, I focused on what customers should still recognize when the branding changes. That included where information appears and how the next action stands out.",
    visualLabel: "02 / 03 · Visual concept",
    visualTitle: "color guides navigation.",
    visualBody:
      "I used color to draw attention to actions and spacing to separate groups of information. Compare what catches your eye first on each screen.",
    protoLabel: "03 / 03 · Navigable prototype",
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
      <section className="max-w-5xl mx-auto px-5 md:px-16 pb-4">
        <CaseImage
          src={INTRO_SRC}
          alt={`${config.title}${config.titleAccent ?? ""}`}
          priority
        />
      </section>

      <CaseBlockSection label={copy.overviewLabel} title={copy.overviewTitle}>
        <p className="max-w-3xl body-md">{copy.overviewBody}</p>
        <div className="mt-6">
          <CaseMacbook src={VISAO_GERAL_SRC} alt={copy.overviewTitle} width={1024} height={560} />
        </div>
      </CaseBlockSection>
      <CaseBlockSection label={copy.visualLabel} title={copy.visualTitle}>
        <p className="max-w-3xl body-md">{copy.visualBody}</p>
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
