import { transitionPalette } from "../tokens/theme";

/**
 * Visual metadata for the v2 project stage.
 * Slugs come from the live inventory — displayName is the Post-it brand title.
 * `summary` is the PT fallback; prefer `caseStudyConfigs[locale][slug].subtitle` in UI.
 */
export type ProjectVisual = {
  slug: string;
  /** Lowercase client title — same casing convention as ivy.dc. */
  displayName: string;
  /** Optional hero title when brand casing differs from the morph wordmark. */
  heroName?: string;
  /** Board / zoom accent (usually matches post-it ink). */
  themeColor: string;
  /** Post-it paper color for this title. */
  postitColor: string;
  summary: string;
  order: number;
};

/** Array position drives gallery scroll and case navigation in both languages.
 * Keep the derived order field for consumers of the original catalog API.
 */
export const projectVisuals: ProjectVisual[] = [
  {
    slug: "claro",
    displayName: "claro",
    themeColor: transitionPalette.lime,
    postitColor: transitionPalette.lime,
    summary:
      "Service Design nos cards de vendas Claro AMX: discovery de regras de negócio, arquitetura de informação e hierarquia visual no e-commerce.",
  },
  {
    slug: "gerenciador-de-riscos-com-ai",
    displayName: "petrobras",
    heroName: "Petrobras",
    themeColor: transitionPalette.lavender,
    postitColor: transitionPalette.lavender,
    summary:
      "Service Design e IA generativa na Petrobras: RiskAI para gestão de riscos com discovery em cinco torres.",
  },
  {
    slug: "eskgo",
    displayName: "eskgo",
    heroName: "eskgo.",
    themeColor: transitionPalette.cobalt,
    postitColor: transitionPalette.cobalt,
    summary:
      "Design e desenvolvimento com IA de um aplicativo de finanças pessoais, publicado na Vercel em dois dias.",
  },
  {
    slug: "etitulo",
    displayName: "e-Título",
    heroName: "e-Título",
    themeColor: transitionPalette.lavender,
    postitColor: transitionPalette.lavender,
    summary:
      "Service Design no onboarding do e-Título (TSE): cidadania digital com acessibilidade e jornada As-Is / To-Be.",
  },
  {
    slug: "gopan",
    displayName: "go!pan",
    heroName: "go!PAN",
    themeColor: transitionPalette.lavender,
    postitColor: transitionPalette.lavender,
    summary:
      "Design no ecossistema de financiamento de veículos do Banco PAN: go!PAN, novos produtos e visão transversal do Discovery ao Delivery.",
  },
  {
    slug: "cashlog",
    displayName: "cashlog",
    themeColor: transitionPalette.lime,
    postitColor: transitionPalette.lime,
    summary:
      "UX/UI na Raízen: plataforma Cashlog com machine learning para aprovar demandas de investimento em Varejo, Aviação, LD&T e B2B.",
  },
  {
    slug: "bbnk",
    displayName: "bbnk",
    themeColor: transitionPalette.cobalt,
    postitColor: transitionPalette.cobalt,
    summary:
      "UX/UI para banking as a service: plataforma white label BBNK com experiência bancária digital ágil e segura.",
  },
  {
    slug: "trusthub",
    displayName: "trusthub",
    themeColor: transitionPalette.lime,
    postitColor: transitionPalette.lime,
    summary:
      "UX/UI para PME: conta digital TrustHub com arquitetura de informação e fluxos de gestão financeira.",
  },
  {
    slug: "policia-federal",
    displayName: "policia federal",
    themeColor: transitionPalette.cobalt,
    postitColor: transitionPalette.cobalt,
    summary:
      "Design de serviço na Polícia Federal: workshop nacional de padronização de computadores (AS IS → TO BE).",
  },
  {
    slug: "unilever",
    displayName: "unilever",
    heroName: "Unilever",
    themeColor: transitionPalette.lavender,
    postitColor: transitionPalette.lavender,
    summary:
      "O RH na palma da mão de quem está no chão de fábrica — Service Design e Product Discovery para autosserviço de pagamento.",
  },
].map((project, index) => ({ ...project, order: index + 1 }));
