import { v2Theme } from "../tokens/theme";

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

/** Morph/stage order — each title has its own Post-it ink. */
export const projectVisuals: ProjectVisual[] = [
  {
    slug: "gerenciador-de-riscos-com-ai",
    displayName: "petrobras",
    heroName: "Petrobras",
    themeColor: v2Theme.colors.lime,
    postitColor: v2Theme.colors.lime,
    summary:
      "Service Design e IA generativa na Petrobras: RiskAI para gestão de riscos com discovery em cinco torres.",
    order: 1,
  },
  {
    slug: "claro",
    displayName: "claro",
    themeColor: v2Theme.colors.orange,
    postitColor: v2Theme.colors.orange,
    summary:
      "Service Design nos cards de vendas Claro AMX: discovery de regras de negócio, arquitetura de informação e hierarquia visual no e-commerce.",
    order: 2,
  },
  {
    slug: "etitulo",
    displayName: "e-Título",
    heroName: "e-Título",
    themeColor: v2Theme.colors.pink,
    postitColor: v2Theme.colors.pink,
    summary:
      "Service Design no onboarding do e-Título (TSE): cidadania digital com acessibilidade e jornada As-Is / To-Be.",
    order: 3,
  },
  {
    slug: "cashlog",
    displayName: "cashlog",
    themeColor: v2Theme.colors.yellow,
    postitColor: v2Theme.colors.yellow,
    summary:
      "UX/UI na Raízen: plataforma Cashlog com machine learning para aprovar demandas de investimento em Varejo, Aviação, LD&T e B2B.",
    order: 4,
  },
  {
    slug: "bbnk",
    displayName: "bbnk",
    themeColor: v2Theme.colors.pink,
    postitColor: v2Theme.colors.pink,
    summary:
      "UX/UI para banking as a service: plataforma white label BBNK com experiência bancária digital ágil e segura.",
    order: 5,
  },
  {
    slug: "gopan",
    displayName: "go!pan",
    heroName: "go!PAN",
    themeColor: v2Theme.colors.cyan,
    postitColor: v2Theme.colors.cyan,
    summary:
      "Product Design no Banco Pan: plataforma go!PAN Veículos para crédito B2B e B2B2C.",
    order: 6,
  },
  {
    slug: "trusthub",
    displayName: "trusthub",
    themeColor: v2Theme.colors.cyan,
    postitColor: v2Theme.colors.cyan,
    summary:
      "UX/UI para PME: conta digital TrustHub com arquitetura de informação e fluxos de gestão financeira.",
    order: 7,
  },
  {
    slug: "policia-federal",
    displayName: "policia federal",
    themeColor: v2Theme.colors.lime,
    postitColor: v2Theme.colors.lime,
    summary:
      "Design de serviço na Polícia Federal: workshop nacional de padronização de computadores (AS IS → TO BE).",
    order: 8,
  },
  {
    slug: "abtest",
    displayName: "abtest",
    themeColor: v2Theme.colors.yellow,
    postitColor: v2Theme.colors.yellow,
    summary:
      "CRO e testes A/B no e-commerce Claro: hipóteses validadas em produção com métricas de negócio mensuráveis.",
    order: 9,
  },
];
