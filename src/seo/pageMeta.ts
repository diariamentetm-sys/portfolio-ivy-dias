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
      "Portfolio of Ivy Dias de Campos: 20+ years in CX, Service Design and User Research. Real cases with TSE, Claro, Federal Police, TrustHub and B2B fintechs.",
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
      title: "Cashlog Raízen | UX & Machine Learning | Ivy DC",
      description:
        "Case UX/UI do Cashlog (Raízen): plataforma de demandas de investimento com machine learning, pesquisa com 15 profissionais e 8 perfis de usuário distintos.",
      related: [
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
        { label: "TrustHub — conta digital PME", path: "/cases/trusthub" },
      ],
    },
    claro: {
      title: "Claro Empresas | Customer Experience | Ivy DC",
      description:
        "Discovery e Service Design dos cards de vendas no portal Claro.com.br: regras de negócio, arquitetura de informação e DesignOps para o e-commerce.",
      related: [
        { label: "eskgo. — assistente financeiro", path: "/cases/eskgo" },
        { label: "e-Título TSE — onboarding", path: "/cases/etitulo" },
      ],
    },
    eskgo: {
      title: "eskgo. | Assistente financeiro | Ivy DC",
      description:
        "Case eskgo.: assistente financeiro do workshop Do Design ao Deploy (Black Builders) — Figma, Cursor, Claude Code e Supabase, do zero ao deploy em dois dias.",
      ogImage: "/images/v2/eskgo-hero.jpg",
      related: [
        { label: "Cards Claro AMX", path: "/cases/claro" },
        { label: "e-Título TSE — onboarding", path: "/cases/etitulo" },
      ],
    },
    unilever: {
      title: "Unilever | Service Design e Product Discovery | ivy.dc",
      description:
        "Case de Service Design e Product Discovery para a Unilever, com foco em arquitetura metodológica, facilitação de Design Sprint, Employee Experience e validação de uma plataforma digital de autosserviço.",
      ogImage: "/images/v2/unilever/cocriacao.jpg",
      related: [
        { label: "Polícia Federal — workshop", path: "/cases/policia-federal" },
        { label: "Cards Claro AMX", path: "/cases/claro" },
      ],
    },
    etitulo: {
      title: "e-Título TSE | Service Design & A11y | Ivy DC",
      description:
        "Redesenho do onboarding do e-Título (TSE): Service Design com acessibilidade, inclusão digital e jornada completa do eleitor desde o primeiro acesso ao app.",
      related: [
        { label: "Polícia Federal — workshop", path: "/cases/policia-federal" },
        { label: "Cards Claro AMX", path: "/cases/claro" },
      ],
    },
    bbnk: {
      title: "BBNK | UX Case Study | Ivy DC",
      description:
        "Estudo de caso BBNK: plataforma white-label de banking as a service com UX/UI minimalista, protótipo navegável e entrega ágil de produtos bancários digitais.",
      ogImage: "/uploads/bbnk/bbnk-intro.png",
      related: [
        { label: "go!PAN — crédito veicular", path: "/cases/gopan" },
        { label: "TrustHub — fintech PME", path: "/cases/trusthub" },
      ],
    },
    gopan: {
      title: "go!PAN | Banco Pan | Product Design | Ivy DC",
      description:
        "Case Banco PAN: design no ecossistema de financiamento de veículos — go!PAN, novos produtos e visão transversal do Discovery ao Delivery.",
      ogImage: "/images/v2/gopan-hero.jpg",
      related: [
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
        { label: "TrustHub — fintech PME", path: "/cases/trusthub" },
      ],
    },
    trusthub: {
      title: "TrustHub | UX Case Study | Ivy DC",
      description:
        "TrustHub Conta Pag Digital: arquitetura da informação e interface web para PME — landing, transferências, favorecidos e navegação clara e consistente.",
      ogImage: "/images/trusthub-overview.jpg",
      related: [
        { label: "go!PAN — crédito veicular", path: "/cases/gopan" },
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
      ],
    },
    "policia-federal": {
      title: "Polícia Federal | Service Design Workshop | Ivy DC",
      description:
        "Workshop de padronização de computadores da Polícia Federal: facilitação, jornadas AS IS/TO BE, How Might We e backlog priorizado de melhorias de serviço.",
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
      title: "RiskAI | Petrobras | Ivy DC",
      description:
        "Case Petrobras RiskAI: discovery em 5 torres, Product Canvas, blueprint TO-BE conversacional e validação com CES 6,2.",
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
      title: "Cashlog Raízen | UX & Machine Learning | Ivy DC",
      description:
        "Cashlog (Raízen) UX/UI case: investment-demand platform powered by machine learning, research with 15 professionals and 8 distinct user profiles.",
      related: [
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
        { label: "TrustHub — SME digital account", path: "/cases/trusthub" },
      ],
    },
    claro: {
      title: "Claro Empresas | Customer Experience | Ivy DC",
      description:
        "Service Design discovery for Claro.com.br sales cards: business rules, information architecture and DesignOps for the e-commerce portal.",
      related: [
        { label: "eskgo. — financial assistant", path: "/cases/eskgo" },
        { label: "e-Título TSE — onboarding", path: "/cases/etitulo" },
      ],
    },
    eskgo: {
      title: "eskgo. | Financial assistant | Ivy DC",
      description:
        "eskgo. case: financial assistant from the From Design to Deploy (Black Builders) workshop — Figma, Cursor, Claude Code and Supabase, zero to deploy in two days.",
      ogImage: "/images/v2/eskgo-hero.jpg",
      related: [
        { label: "Claro AMX Cards", path: "/cases/claro" },
        { label: "e-Título TSE — onboarding", path: "/cases/etitulo" },
      ],
    },
    unilever: {
      title: "Unilever | Service Design & Product Discovery | ivy.dc",
      description:
        "Service Design and Product Discovery case for Unilever, focused on methodological architecture, Design Sprint facilitation, Employee Experience and validation of a digital self-service platform.",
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
      title: "e-Título TSE | Service Design & A11y | Ivy DC",
      description:
        "e-Título (TSE) onboarding redesign: Service Design focused on accessibility, digital inclusion and the voter journey from the very first app touch.",
      related: [
        {
          label: "Federal Police — workshop",
          path: "/cases/policia-federal",
        },
        { label: "Claro AMX Cards", path: "/cases/claro" },
      ],
    },
    bbnk: {
      title: "BBNK | UX Case Study | Ivy DC",
      description:
        "BBNK UX case study: white-label banking-as-a-service platform with minimalist UX/UI, a navigable prototype and fast delivery of digital banking products.",
      ogImage: "/uploads/bbnk/bbnk-intro.png",
      related: [
        { label: "go!PAN — vehicle credit", path: "/cases/gopan" },
        { label: "TrustHub — SME fintech", path: "/cases/trusthub" },
      ],
    },
    gopan: {
      title: "go!PAN | Banco Pan | Product Design | Ivy DC",
      description:
        "Banco PAN case: design in the vehicle-financing ecosystem — go!PAN, new products and a transversal view from Discovery to Delivery.",
      ogImage: "/images/v2/gopan-hero.jpg",
      related: [
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
        { label: "TrustHub — SME fintech", path: "/cases/trusthub" },
      ],
    },
    trusthub: {
      title: "TrustHub | UX Case Study | Ivy DC",
      description:
        "TrustHub Conta Pag Digital: information architecture and web UI for SMEs — landing, transfers, recipients and clear, consistent product navigation.",
      ogImage: "/images/trusthub-overview.jpg",
      related: [
        { label: "go!PAN — vehicle credit", path: "/cases/gopan" },
        { label: "BBNK — banking as a service", path: "/cases/bbnk" },
      ],
    },
    "policia-federal": {
      title: "Federal Police | Service Design Workshop | Ivy DC",
      description:
        "Federal Police computer-standardization workshop: facilitation, AS-IS/TO-BE journeys, How Might We prompts and a prioritized Service Design backlog.",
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
      title: "RiskAI | Petrobras | Ivy DC",
      description:
        "Petrobras RiskAI case: discovery across 5 towers, Product Canvas, conversational TO-BE blueprint and CES 6.2 validation.",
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
