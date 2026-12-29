import type { Locale } from "../i18n/types";
import type { CaseStudyId } from "../data/casePagesContent";

export type PageSeoCopy = {
  title: string;
  description: string;
  ogImage?: string;
  robots?: string;
  related?: { label: string; path: string }[];
};

const TITLE_SUFFIX = " | Ivy DC";

/** Ensures brand presence without duplicating "Ivy DC" in the title. */
export function withIvyDcTitle(title: string) {
  const trimmed = title.trim();
  if (/\bIvy DC\b/i.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed}${TITLE_SUFFIX}`;
}

export const homePageSeo: Record<Locale, PageSeoCopy> = {
  pt: {
    title: "Ivy DC | Customer Experience Specialist | UX & Service Design",
    description:
      "Portfólio de Ivy Dias de Campos: 20+ anos em CX, Service Design e User Research. Cases reais com TSE, Claro, Polícia Federal, TrustHub e fintechs B2B.",
    ogImage: "/images/ivy-hero-glass-board.png",
  },
  en: {
    title: "Ivy DC | Customer Experience Specialist | UX & Service Design",
    description:
      "Explore two decades of work in customer experience, service design and user research, including projects for Claro, Petrobras and Brazil’s electoral court.",
    ogImage: "/images/ivy-hero-glass-board.png",
  },
};

/**
 * Curated, non-generic on-page SEO per case.
 * Titles target ~50–60 chars ending with " | Ivy DC".
 * Descriptions target ~150–160 chars for CTR.
 */
export const casePageSeo: Record<
  Locale,
  Record<CaseStudyId, PageSeoCopy>
> = {
  pt: {
    cashlog: {
      title: "Cashlog | Raízen e MJV | UX/UI Design | Ivy DC",
      description:
        "Na MJV, entrevistei 15 profissionais e desenhei fluxos e interfaces para acompanhar solicitações de investimento da Raízen no Cashlog.",
      related: [
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
        { label: "TrustHub — conta digital PME", path: "/cases/trusthub" },
      ],
    },
    claro: {
      title: "Claro | Service Design para cards de venda | Ivy DC",
      description:
        "Na Claro, facilitei workshops com produto, design e tecnologia para definir o que destacar nos cards de venda do claro.com.br.",
      related: [
        { label: "eskgo. — assistente financeiro", path: "/cases/eskgo" },
        { label: "e-Título TSE — onboarding", path: "/cases/etitulo" },
      ],
    },
    eskgo: {
      title: "eskgo. | Product Builder | Ivy DC",
      description:
        "No workshop da AI Creative Builders, desenhei e desenvolvi o eskgo. com IA, integrei o banco de dados e publiquei o app na Vercel em dois dias.",
      ogImage: "/images/v2/eskgo-hero.jpg",
      related: [
        { label: "Cards Claro AMX", path: "/cases/claro" },
        { label: "e-Título TSE — onboarding", path: "/cases/etitulo" },
      ],
    },
    unilever: {
      title: "Unilever | Product Discovery para um app de RH | Ivy DC",
      description:
        "Na Stefanini, facilitei o discovery de um aplicativo de RH da Unilever e acompanhei testes com nove pessoas para avaliar a consulta ao holerite.",
      ogImage: "/images/v2/unilever/cocriacao.jpg",
      related: [
        { label: "Polícia Federal — workshop", path: "/cases/policia-federal" },
        { label: "Cards Claro AMX", path: "/cases/claro" },
      ],
    },
    etitulo: {
      title: "e-Título | TSE | Liderança de CX | Ivy DC",
      description:
        "Liderei a squad de CX e coordenei o cronograma do Product Discovery para investigar barreiras de acessibilidade no primeiro acesso ao e-Título.",
      related: [
        { label: "Polícia Federal — workshop", path: "/cases/policia-federal" },
        { label: "Cards Claro AMX", path: "/cases/claro" },
      ],
    },
    bbnk: {
      title: "BBNK | UX e UI para serviços bancários | Ivy DC",
      description:
        "Na MJV, desenhei interfaces para o BBNK, uma plataforma bancária que permite a empresas oferecer serviços financeiros com a própria marca.",
      ogImage: "/uploads/bbnk/bbnk-intro.png",
      related: [
        { label: "go!PAN — crédito veicular", path: "/cases/gopan" },
        { label: "TrustHub — fintech PME", path: "/cases/trusthub" },
      ],
    },
    gopan: {
      title: "go!PAN | Banco PAN | Product Design | Ivy DC",
      description:
        "No Banco PAN, trabalhei com pesquisa, produto e desenvolvimento para facilitar a simulação e o acompanhamento de propostas de financiamento de veículos.",
      ogImage: "/images/v2/gopan-hero.jpg",
      related: [
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
        { label: "TrustHub — fintech PME", path: "/cases/trusthub" },
      ],
    },
    trusthub: {
      title: "TrustHub | Conta digital para pequenas empresas | Ivy DC",
      description:
        "Na Tritone, organizei o histórico de transferências e a lista de favorecidos da conta digital da TrustHub para pequenas empresas.",
      ogImage: "/images/trusthub-overview.jpg",
      related: [
        { label: "go!PAN — crédito veicular", path: "/cases/gopan" },
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
      ],
    },
    "policia-federal": {
      title: "Polícia Federal | Workshop de Service Design | Ivy DC",
      description:
        "Na Stefanini, facilitei um workshop com mais de 30 policiais federais para mapear a distribuição e a renovação de computadores em diferentes regiões.",
      ogImage: "/images/policia-federal-overview.png",
      related: [
        {
          label: "RiskAI — Petrobras",
          path: "/cases/gerenciador-de-riscos-com-ai",
        },
        { label: "e-Título TSE — Service Design", path: "/cases/etitulo" },
      ],
    },
    "gerenciador-de-riscos-com-ai": {
      title: "RiskAI | Petrobras | Service Design | Ivy DC",
      description:
        "Na Claro Empresas, mapeei com as equipes da Petrobras como os analistas consultavam fontes e testei a proposta de um assistente de IA para análise de riscos.",
      robots: "noindex, nofollow",
      related: [
        {
          label: "Polícia Federal — Design de Serviço",
          path: "/cases/policia-federal",
        },
        { label: "e-Título TSE — Service Design", path: "/cases/etitulo" },
        { label: "Cards Claro AMX", path: "/cases/claro" },
      ],
    },
  },
  en: {
    cashlog: {
      title: "Cashlog | Raízen and MJV | UX/UI Design | Ivy DC",
      description:
        "At MJV, I interviewed 15 professionals and designed flows and interfaces for tracking investment requests in Raízen’s Cashlog platform.",
      related: [
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
        { label: "TrustHub — SME digital account", path: "/cases/trusthub" },
      ],
    },
    claro: {
      title: "Claro | Service Design for sales cards | Ivy DC",
      description:
        "At Claro, I led workshops with product, design and engineering teams to decide what to highlight on sales cards at claro.com.br.",
      related: [
        { label: "eskgo. — financial assistant", path: "/cases/eskgo" },
        { label: "e-Título TSE — onboarding", path: "/cases/etitulo" },
      ],
    },
    eskgo: {
      title: "eskgo. | Product Builder | Ivy DC",
      description:
        "At an AI Creative Builders workshop, I designed and built eskgo. with AI, connected its database and deployed it to Vercel in two days.",
      ogImage: "/images/v2/eskgo-hero.jpg",
      related: [
        { label: "Claro AMX Cards", path: "/cases/claro" },
        { label: "e-Título TSE — onboarding", path: "/cases/etitulo" },
      ],
    },
    unilever: {
      title: "Unilever | Product discovery for an HR app | Ivy DC",
      description:
        "At Stefanini, I facilitated discovery for a Unilever HR app and observed nine participants testing how to access their payslips.",
      ogImage: "/images/v2/unilever/cocriacao.jpg",
      related: [
        {
          label: "Federal Police — workshop",
          path: "/cases/policia-federal",
        },
        { label: "Claro AMX Cards", path: "/cases/claro" },
      ],
    },
    etitulo: {
      title: "e-Título | TSE | CX Leadership | Ivy DC",
      description:
        "I led the CX team and coordinated the product discovery schedule to investigate accessibility barriers for first-time users of Brazil’s e-Título digital voter ID app.",
      related: [
        {
          label: "Federal Police — workshop",
          path: "/cases/policia-federal",
        },
        { label: "Claro AMX Cards", path: "/cases/claro" },
      ],
    },
    bbnk: {
      title: "BBNK | Banking UX and UI | Ivy DC",
      description:
        "At MJV, I designed interfaces for BBNK, a banking platform that lets companies offer financial services under their own brand.",
      ogImage: "/uploads/bbnk/bbnk-intro.png",
      related: [
        { label: "go!PAN — vehicle credit", path: "/cases/gopan" },
        { label: "TrustHub — SME fintech", path: "/cases/trusthub" },
      ],
    },
    gopan: {
      title: "go!PAN | Banco PAN | Product Design | Ivy DC",
      description:
        "At Banco PAN, I worked with research, product and engineering teams to help dealers compare vehicle financing options and track applications.",
      ogImage: "/images/v2/gopan-hero.jpg",
      related: [
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
        { label: "TrustHub — SME fintech", path: "/cases/trusthub" },
      ],
    },
    trusthub: {
      title: "TrustHub | Small business banking | Ivy DC",
      description:
        "At Tritone, I designed the transfer history and recipient list for TrustHub’s small business account.",
      ogImage: "/images/trusthub-overview.jpg",
      related: [
        { label: "go!PAN — vehicle credit", path: "/cases/gopan" },
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
      ],
    },
    "policia-federal": {
      title: "Brazilian Federal Police | Service design workshop | Ivy DC",
      description:
        "At Stefanini, I facilitated a workshop with over 30 Brazilian federal police officers to map how teams distribute and replace computers across regions.",
      ogImage: "/images/policia-federal-overview.png",
      related: [
        {
          label: "RiskAI — Petrobras",
          path: "/cases/gerenciador-de-riscos-com-ai",
        },
        { label: "e-Título TSE — Service Design", path: "/cases/etitulo" },
      ],
    },
    "gerenciador-de-riscos-com-ai": {
      title: "RiskAI | Petrobras | Service Design | Ivy DC",
      description:
        "At Claro Empresas, I mapped how Petrobras analysts consulted sources and tested a proposed AI assistant for risk analysis.",
      robots: "noindex, nofollow",
      related: [
        {
          label: "Federal Police — Service Design",
          path: "/cases/policia-federal",
        },
        { label: "e-Título TSE — Service Design", path: "/cases/etitulo" },
        { label: "Claro AMX Cards", path: "/cases/claro" },
      ],
    },
  },
};

export function getCasePageSeo(
  id: string,
  locale: Locale,
): PageSeoCopy | undefined {
  const byLocale = casePageSeo[locale];
  if (id in byLocale) {
    return byLocale[id as CaseStudyId];
  }
  return undefined;
}
