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
    contextTitle: "Do Design ao Deploy em dois dias",
    contextBody: [
      "Em novembro de 2026, participei do workshop prático Do Design ao Deploy — também promovido como Black Builders Workshop — ministrado pelo designer e educador Lucas Marte, pela escola AI Creative Builders.",
      "A proposta era clara: tirar um produto digital real do zero até a publicação, mesmo sem background de programação, combinando ferramentas de interface e inteligência artificial.",
    ],
    methodLabel: "02 / 04 · Metodologia",
    methodTitle: "Ferramentas e ritmo da imersão",
    methodBody:
      "Ao longo de dois dias, o treinamento conectou desenho de produto, geração assistida por IA e deploy. Trabalhamos com Figma, Cursor, Claude Code e Supabase — cada ferramenta cobrindo um pedaço do caminho entre a intenção e o produto publicado.",
    methodItems: [
      {
        t: "Interface",
        d: "Figma para estruturar fluxos, telas e a linguagem visual do assistente.",
      },
      {
        t: "Código assistido",
        d: "Cursor e Claude Code para implementar a experiência com velocidade e revisão contínua.",
      },
      {
        t: "Backend e publish",
        d: "Supabase para dados e autenticação, com deploy para deixar o app navegável de verdade.",
      },
    ],
    productLabel: "03 / 04 · Produto",
    productTitle: "eskgo. — assistente financeiro",
    productBody:
      "O eskgo. nasceu nesse ritmo de imersão: um assistente financeiro pessoal para acompanhar saldo, lançamentos, cartões, orçamentos e metas. Mais do que um mock estático, publiquei um produto com o qual dá para entrar, explorar e conversar com o assistente sobre a própria vida financeira.",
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
        t: "Deploy real",
        d: "App publicado — o mesmo que você pode navegar abaixo.",
      },
    ],
    protoLabel: "04 / 04 · Protótipo navegável",
    protoTitle: "Explore o eskgo.",
    protoBody:
      "Interaja com o protótipo publicado — o assistente financeiro que construí no workshop, na versão desktop ou mobile conforme a tela.",
  },
  en: {
    contextLabel: "01 / 04 · Context",
    contextTitle: "From Design to Deploy in two days",
    contextBody: [
      "In November 2026, I joined the hands-on workshop From Design to Deploy — also promoted as Black Builders Workshop — taught by designer and educator Lucas Marte through the AI Creative Builders school.",
      "The brief was clear: take a real digital product from zero to publish, even without a coding background, by combining interface tools and AI.",
    ],
    methodLabel: "02 / 04 · Method",
    methodTitle: "Tools and immersion pace",
    methodBody:
      "Across two days, the training connected product design, AI-assisted generation, and deploy. We worked with Figma, Cursor, Claude Code, and Supabase — each covering a stretch of the path from intent to a published product.",
    methodItems: [
      {
        t: "Interface",
        d: "Figma to structure flows, screens, and the assistant’s visual language.",
      },
      {
        t: "Assisted code",
        d: "Cursor and Claude Code to implement the experience with speed and continuous review.",
      },
      {
        t: "Backend & publish",
        d: "Supabase for data and auth, with deploy so the app is truly navigable.",
      },
    ],
    productLabel: "03 / 04 · Product",
    productTitle: "eskgo. — financial assistant",
    productBody:
      "eskgo. came out of that immersion pace: a personal finance assistant for balance, transactions, cards, budgets, and goals. More than a static mock, I published a product you can sign into, explore, and talk to about your own finances.",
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
        t: "Real deploy",
        d: "A published app — the same one you can navigate below.",
      },
    ],
    protoLabel: "04 / 04 · Navigable prototype",
    protoTitle: "Explore eskgo.",
    protoBody:
      "Interact with the published prototype — the financial assistant I built in the workshop, in the desktop or mobile layout that fits the screen.",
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
