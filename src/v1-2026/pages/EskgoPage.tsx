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
    contextTitle: "dois dias para publicar meu primeiro protótipo do eskgo.",
    contextBody: [
      "Escolhi um problema do dia a dia. Ao abrir a conta, vejo o saldo. Mas como entender quais lançamentos me trouxeram até ali?",
      "Em novembro de 2026, levei essa ideia ao workshop Do Design ao Deploy, da AI Creative Builders, com Lucas Marte. Saí de lá com o eskgo., um assistente financeiro que eu mesma desenhei e publiquei.",
    ],
    methodLabel: "02 / 04 · Metodologia",
    methodTitle: "do primeiro fluxo à publicação.",
    methodBody:
      "No Figma, defini o caminho entre a visão geral e os detalhes da conta. Com Cursor e Claude Code, implementei as telas e pude conferir no navegador se esse caminho funcionava como eu imaginava.",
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
    productTitle: "os lançamentos por trás do saldo.",
    productBody:
      "O saldo foi o ponto de partida. Para investigar o que mudou, a pessoa pode consultar os lançamentos e recorrer ao assistente. Esse percurso orientou a organização das telas.",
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
    protoTitle: "experimente o eskgo.",
    protoBody:
      "Abra o protótipo e escolha um lançamento. Use esse lançamento como ponto de partida para uma conversa com o assistente.",
  },
  en: {
    contextLabel: "01 / 04 · Context",
    contextTitle: "two days to publish my first eskgo. prototype.",
    contextBody: [
      "I started with an everyday question. I can see my balance, but which transactions got me there?",
      "In November 2026, I took that idea to Lucas Marte’s Do Design ao Deploy workshop at AI Creative Builders. I left with eskgo., a personal finance assistant I designed and published myself.",
    ],
    methodLabel: "02 / 04 · Method",
    methodTitle: "from the first flow to a live product.",
    methodBody:
      "In Figma, I mapped the path from the account overview to the details. I used Cursor and Claude Code to implement the screens and check that path in the browser.",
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
    productTitle: "the transactions behind the balance.",
    productBody:
      "The balance was my starting point. To investigate a change, people can review transactions and ask the assistant. I organized the screens around that sequence.",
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
    protoTitle: "try eskgo.",
    protoBody:
      "Open the prototype and pick a transaction. Use that transaction to start a conversation with the assistant.",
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
