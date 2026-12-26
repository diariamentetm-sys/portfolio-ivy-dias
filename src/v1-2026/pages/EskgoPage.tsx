import { CaseBlockSection } from "../../components/cases/CaseBlocks";
import { CaseEmbed } from "../../components/cases/CaseEmbed";
import {
  HandwritingTitle,
  ScratchColumns,
} from "../../components/cases/WorkshopCraft";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";

/** Local embed of the workshop app — opens already signed into demo data. */
const EMBED_SRC = "/embeds/eskgo/index.html?demo=1&v=20261214c";

const HERO_SRC = "/images/v2/eskgo-hero.jpg";

const pageCopy = {
  pt: {
    contextLabel: "01 / 04 · Contexto",
    contextTitle: "um briefing, uma identidade própria.",
    contextBody: [
      "Lucas Marte chegou ao workshop Do Design ao Deploy, da AI Creative Builders, com a ideia do aplicativo e todos os requisitos de negócio definidos.",
      "Meu exercício foi de direção criativa. Reuni referências visuais para dar ao eskgo. uma identidade forte e reconhecível.",
    ],
    methodLabel: "02 / 04 · Metodologia",
    methodTitle: "das referências à linguagem visual.",
    methodBody:
      "Para perceber como a identidade se manifesta nas telas, vale observar três aspectos.",
    methodItems: [
      {
        t: "Cor",
        d: "O contraste entre as informações e as ações em destaque.",
      },
      {
        t: "Tipografia",
        d: "A diferença de peso e escala entre valores, títulos e descrições.",
      },
      {
        t: "Composição",
        d: "O ritmo criado pelos espaços, alinhamentos e agrupamentos de informações.",
      },
    ],
    productLabel: "03 / 04 · Produto",
    productTitle: "a identidade em uso.",
    productBody:
      "O saldo, os lançamentos e o assistente fazem parte da proposta de Lucas. Ao navegar entre essas áreas, observe como a linguagem visual mantém a unidade do aplicativo.",
    productItems: [
      {
        t: "Gestão do dia a dia",
        d: "Lançamentos, cartões, limites de orçamento e metas com depósitos.",
      },
      {
        t: "Assistente",
        d: "Modos de documentos, análise, especialidade e simulação a partir dos dados do app.",
      },
      {
        t: "Protótipo",
        d: "O aplicativo do workshop está disponível para navegação abaixo.",
      },
    ],
    protoLabel: "04 / 04 · Protótipo navegável",
    protoTitle: "experimente o eskgo.",
    protoBody:
      "Compare a tela de saldo com a de lançamentos. Repare em como os valores se destacam em cada contexto.",
  },
  en: {
    contextLabel: "01 / 04 · Context",
    contextTitle: "a brief and a visual identity.",
    contextBody: [
      "Lucas Marte brought the app concept and all the business requirements to the Do Design ao Deploy workshop at AI Creative Builders.",
      "My role was creative direction. I gathered visual references to give eskgo. a distinctive, recognizable identity.",
    ],
    methodLabel: "02 / 04 · Method",
    methodTitle: "from references to visual language.",
    methodBody:
      "Three details help illustrate how the visual identity comes through across the screens.",
    methodItems: [
      {
        t: "Color",
        d: "The contrast between information and highlighted actions.",
      },
      {
        t: "Typography",
        d: "Changes in weight and scale between amounts, headings and descriptions.",
      },
      {
        t: "Composition",
        d: "The rhythm of spacing, alignment and grouping.",
      },
    ],
    productLabel: "03 / 04 · Product",
    productTitle: "the identity in use.",
    productBody:
      "The balance, transactions and assistant were part of Lucas’s brief. As you move between them, notice how the visual language connects the screens.",
    productItems: [
      {
        t: "Day-to-day management",
        d: "Transactions, cards, budget caps, and goals with deposits.",
      },
      {
        t: "Assistant",
        d: "Document, analyst, specialist, and simulation modes grounded in app data.",
      },
      {
        t: "Prototype",
        d: "Explore the workshop app below.",
      },
    ],
    protoLabel: "04 / 04 · Navigable prototype",
    protoTitle: "try eskgo.",
    protoBody:
      "Compare the balance and transaction screens. Notice how amounts stand out in each context.",
  },
} as const;

export function EskgoPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const copy = pageCopy[locale];
  const config = resolveCaseStudyConfig("eskgo", locale, content.projects);

  return (
    <CaseStudyLayout config={config} ogImage={HERO_SRC}>
      <CaseBlockSection label={copy.contextLabel} title={copy.contextTitle}>
        {copy.contextBody.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="max-w-3xl body-md mt-4 first:mt-0">
            {paragraph}
          </p>
        ))}
      </CaseBlockSection>

      <CaseBlockSection label={copy.methodLabel} title={copy.methodTitle}>
        <p className="max-w-3xl body-md">{copy.methodBody}</p>
        <div className="mt-8">
          <ScratchColumns columns={3} items={[...copy.methodItems]} />
        </div>
      </CaseBlockSection>

      <CaseBlockSection label={copy.productLabel} title={copy.productTitle}>
        <p className="max-w-3xl body-md">{copy.productBody}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-3 md:gap-8">
          {copy.productItems.map((item) => (
            <div key={item.t}>
              <HandwritingTitle>{item.t}</HandwritingTitle>
              <p className="body-md" style={{ margin: "0.75rem 0 0" }}>
                {item.d}
              </p>
            </div>
          ))}
        </div>
      </CaseBlockSection>

      <CaseBlockSection label={copy.protoLabel} title={copy.protoTitle}>
        <p className="max-w-3xl body-md mb-8">{copy.protoBody}</p>
        <CaseEmbed
          src={EMBED_SRC}
          title={
            locale === "pt"
              ? "eskgo. — protótipo navegável"
              : "eskgo. — navigable prototype"
          }
          designWidth={1280}
          designHeight={800}
          mobileLayout="fluid"
          lockDesignViewport
        />
      </CaseBlockSection>
    </CaseStudyLayout>
  );
}
