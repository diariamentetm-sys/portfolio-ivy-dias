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
    contextTitle: "do briefing ao aplicativo em dois dias.",
    contextBody: [
      "No workshop Do Design ao Deploy, da AI Creative Builders, tive dois dias para transformar um briefing em um aplicativo de finanças pessoais.",
      "Comecei pela análise dos requisitos. Parte das regras de negócio estava implícita no briefing, então precisei interpretar o que a proposta pedia e decidir como isso se traduziria no uso do aplicativo.",
    ],
    methodLabel: "02 / 04 · Metodologia",
    methodTitle: "como construí o eskgo.",
    methodBody:
      "Na pesquisa e no benchmarking, reuni referências e comparei diferentes formas de organizar as informações financeiras. Essas referências orientaram a definição da solução e a direção criativa do eskgo. Usei ferramentas de IA ao longo de todo o processo.",
    methodItems: [
      {
        t: "Direção criativa",
        d: "Reuni referências e defini cores, tipografia e hierarquia visual para destacar saldos, valores e ações.",
      },
      {
        t: "Desenvolvimento com IA",
        d: "Com apoio de IA, desenvolvi as telas e a lógica de interação entre os lançamentos e o resumo financeiro.",
      },
      {
        t: "Integração e deploy",
        d: "Conectei o aplicativo ao banco de dados para gravar e consultar os lançamentos. Depois, fiz o deploy em produção na Vercel.",
      },
    ],
    productLabel: "03 / 04 · Produto",
    productTitle: "do saldo às metas de economia.",
    productBody:
      "No eskgo., quem registra uma despesa pode acompanhar quanto gastou, consultar o limite do orçamento e usar o assistente para analisar as próprias finanças.",
    productItems: [
      {
        t: "Gestão do dia a dia",
        d: "Lançamentos, cartões e limites de orçamento.",
      },
      {
        t: "Assistente",
        d: "Modos de documentos, análise, especialidade e simulação a partir dos dados do app.",
      },
      {
        t: "Metas de economia",
        d: "Depósitos associados a cada meta permitem acompanhar o progresso.",
      },
    ],
    protoLabel: "04 / 04 · Demonstração",
    protoTitle: "experimente o eskgo.",
    protoBody:
      "A demonstração usa dados de exemplo. Abra o histórico de lançamentos e veja como as despesas aparecem no resumo financeiro.",
  },
  en: {
    contextLabel: "01 / 04 · Context",
    contextTitle: "from brief to working app in two days.",
    contextBody: [
      "At AI Creative Builders’ Do Design ao Deploy workshop, I had two days to turn a brief into a personal finance app.",
      "I started by analyzing the requirements. Some business rules were implicit in the brief, so I had to interpret them and decide how they would shape the way people used the app.",
    ],
    methodLabel: "02 / 04 · Method",
    methodTitle: "how I built eskgo.",
    methodBody:
      "Through research and benchmarking, I compared different ways of organizing financial information. Those findings shaped the product and its visual identity. I used AI tools throughout the process.",
    methodItems: [
      {
        t: "Creative direction",
        d: "I drew on visual references to define colors, typography and visual hierarchy for balances, amounts and actions.",
      },
      {
        t: "AI-assisted development",
        d: "I used AI tools to build the screens and the logic connecting transactions to the financial overview.",
      },
      {
        t: "Integration and deployment",
        d: "I connected the app to a database to store and retrieve transactions, then deployed it to production on Vercel.",
      },
    ],
    productLabel: "03 / 04 · Product",
    productTitle: "from account balance to savings goals.",
    productBody:
      "People can log expenses, track spending against their budget and ask the assistant to analyze their finances.",
    productItems: [
      {
        t: "Day-to-day management",
        d: "Transactions, cards and budget limits.",
      },
      {
        t: "Assistant",
        d: "Document, analyst, specialist, and simulation modes grounded in app data.",
      },
      {
        t: "Savings goals",
        d: "Deposits linked to individual goals help people track their progress.",
      },
    ],
    protoLabel: "04 / 04 · Interactive demo",
    protoTitle: "try eskgo.",
    protoBody:
      "This demo uses sample data. Open the transaction history and see how expenses appear in the financial overview.",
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
              ? "eskgo. — demonstração interativa"
              : "eskgo. — interactive demo"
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
