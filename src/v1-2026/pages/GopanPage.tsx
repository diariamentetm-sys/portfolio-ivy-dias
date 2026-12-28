import { CaseMacbook } from "../../components/cases/CaseMacbook";
import {
  CaseBlockSection,
  CaseImage,
  CaseQuote,
} from "../../components/cases/CaseBlocks";
import {
  HandwritingTitle,
  ScratchColumns,
} from "../../components/cases/WorkshopCraft";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";

const LOGIN_SRC = "/images/v2/gopan/originais/acesso.png";
const PROPOSTAS_SRC = "/images/v2/gopan/originais/propostas.png";
const SIMULACAO_SRC = "/images/v2/gopan/originais/resultado.png";
const FLUXO_SRC = "/images/v2/gopan/originais/wireflow-preview.png";
const JORNADA_OPERADOR_SRC = "/images/v2/gopan/jornada-4800.png";

const pageCopy = {
  pt: {
    contextLabel: "01 · Contexto",
    contextTitle: "o financiamento começa na loja.",
    contextBody: [
      "Uma pessoa escolhe um carro e quer saber se a parcela cabe no orçamento. Para chegar a essa resposta, o lojista e o operador precisam trocar informações com o banco.",
      "Como Product Designer na área de veículos do Banco PAN, acompanhei esse percurso pela perspectiva de quem prepara e acompanha a proposta.",
    ],
    gopanLabel: "02 · go!PAN",
    gopanTitle: "uma proposta, três pontos de vista.",
    gopanBody: [
      "No go!PAN, operadores, lojistas e gestores trabalhavam com a mesma proposta, cada um com suas permissões. Antes de desenhar uma ação, eu precisava saber quem podia executá-la e em que etapa.",
      "Investiguei as regras com um pesquisador, alinhei as prioridades com os responsáveis pelo produto e acompanhei o desenho das telas até a entrega para desenvolvimento.",
    ],
    discoveryLabel: "Discovery",
    discoveryTitle: "Onde investiguei",
    discoveryItems: [
      {
        t: "Distribuição de contas",
        d: "Iniciativas para organizar e redistribuir contas no ecossistema de parceiros.",
      },
      {
        t: "Gestão de lojas e perfis",
        d: "Configuração de lojas e perfis de acesso com permissões adequadas a cada ator.",
      },
      {
        t: "Resultado da simulação",
        d: "Clareza no retorno da simulação para apoiar a decisão do operador e do lojista.",
      },
      {
        t: "Preenchimento de propostas",
        d: "Simplificação do fluxo de captura para reduzir atrito e retrabalho.",
      },
    ],
    deliveryLabel: "Delivery",
    deliveryTitle: "Onde entreguei",
    deliveryItems: [
      {
        t: "Evolução de funcionalidades",
        d: "Condução contínua de melhorias no produto em produção.",
      },
      {
        t: "Revisão de usabilidade",
        d: "Ajustes de fluxos e interface a partir de fricções reais do dia a dia.",
      },
      {
        t: "Novo dashboard",
        d: "Construção de um dashboard para dar visibilidade operacional ao parceiro.",
      },
      {
        t: "Design System",
        d: "Aplicação do novo Design System do banco nas telas do go!PAN.",
      },
    ],
    serviceLabel: "03 · Design de serviços",
    serviceTitle: "a passagem da proposta entre loja e banco.",
    serviceBody:
      "Usei o service blueprint para colocar lado a lado o trabalho da loja, do operador e do banco. Assim, eu conseguia localizar de quem dependia a próxima ação antes de decidir o que mostrar na interface.",
    serviceBlueprintLabel: "Mapa da operação",
    serviceBlueprintTitle: "Jornada do operador · go!PAN",
    serviceBlueprintBody:
      "Leia o mapa na horizontal para acompanhar a operação. Na vertical, veja como as responsabilidades se distribuem em cada etapa.",
    serviceBlueprintAlt:
      "Blueprint da jornada do operador go!PAN: fases pré-operar, operar e pós-operar com camadas de banco, loja, operador, dores, oportunidades e canais de apoio",
    serviceOtherLabel: "Outros mapeamentos do ecossistema",
    journeys: [
      { t: "Jornada macro de veículos", d: "Visão transversal da cadeia de financiamento." },
      { t: "Jornada go!PAN", d: "Experiência ponta a ponta dentro da plataforma." },
      {
        t: "Financiamento pré-aprovado",
        d: "Relações entre pré-aprovação, produtos e atores do ecossistema.",
      },
    ],
    flowsLabel: "04 · Fluxos",
    flowsTitle: "duas maneiras de identificar o veículo.",
    flowsBody:
      "Na simulação de veículos leves, desenhei no Figma dois caminhos para identificar o veículo. Um começa pela busca da placa. O outro permite preencher os dados manualmente. O fluxo mostra onde cada escolha leva o operador.",
    flowsImageAlt:
      "Fluxo Figma Simulação — Leves: cenários de busca por placa e captação manual com ramificações e estados de interface",
    screensLabel: "05 · Telas go!PAN",
    screensTitle: "do acesso à escolha da parcela.",
    screensIntro:
      "Estas três telas mostram como o parceiro entra no go!PAN, acompanha o andamento das propostas e compara as condições de financiamento.",
    loginTitle: "Acesso go!PAN Veículos",
    loginBody:
      "Entrada na plataforma com identidade go!PAN e Banco Pan, autenticação e onboarding do parceiro no fluxo de crédito.",
    propostasTitle: "Gestão de propostas",
    propostasBody:
      "Lista de propostas com origem, dados do cliente, status e ações — do crédito pendente ao pagamento realizado.",
    simulacaoTitle: "Resultado da simulação",
    simulacaoBody:
      "Escolha de prazos e parcelas, resumo do financiamento e continuidade da proposta aprovada.",
    beyondLabel: "06 · Além do go!PAN",
    beyondTitle: "novos produtos para a área de veículos.",
    beyondBody:
      "Em paralelo ao go!PAN, participei da concepção de novos produtos. Usei o benchmarking para comparar alternativas e os canvases de negócio e de MVP para delimitar o que valia prototipar primeiro.",
    beyondItems: [
      {
        t: "Simulador institucional",
        d: "Simulador de financiamento de veículos para o canal institucional.",
      },
      {
        t: "Programa de fidelidade B2B",
        d: "Engajamento de lojistas e vendedores de concessionárias.",
      },
    ],
    beyondMethodsLabel: "Métodos",
    beyondMethods:
      "Análises competitivas · Benchmarking · Business Canvas · MVP Canvas · Mapeamento de jornadas · Protótipos navegáveis",
    closingQuote:
      "Essa experiência representa bem minha versatilidade como designer de produto e de serviços: atuar simultaneamente em diferentes níveis de abstração, compreender as interdependências de um ecossistema de negócio e desdobrar decisões estratégicas em soluções aplicáveis à realidade operacional de cada produto.",
  },
  en: {
    contextLabel: "01 · Context",
    contextTitle: "financing starts at the dealership.",
    contextBody: [
      "A buyer picks a car and wants to know whether the monthly payment fits their budget. To answer, the dealer and the financing agent need information from the bank.",
      "As a Product Designer in Banco PAN’s vehicle finance team, I followed that process from the perspective of the people preparing and tracking the application.",
    ],
    gopanLabel: "02 · go!PAN",
    gopanTitle: "one application, three perspectives.",
    gopanBody: [
      "Agents, dealers and managers worked on the same application with different permissions. Before designing an action, I needed to know who could take it and when.",
      "I investigated the rules with a researcher, agreed on priorities with product leads and took the screens through to developer handoff.",
    ],
    discoveryLabel: "Discovery",
    discoveryTitle: "Where I investigated",
    discoveryItems: [
      {
        t: "Account distribution",
        d: "Initiatives to organize and redistribute accounts across the partner ecosystem.",
      },
      {
        t: "Store and profile management",
        d: "Store setup and access profiles with permissions suited to each actor.",
      },
      {
        t: "Simulation result",
        d: "Clearer simulation outcomes to support operator and dealer decisions.",
      },
      {
        t: "Proposal intake",
        d: "Simplifying capture flows to reduce friction and rework.",
      },
    ],
    deliveryLabel: "Delivery",
    deliveryTitle: "Where I shipped",
    deliveryItems: [
      {
        t: "Feature evolution",
        d: "Ongoing improvements to the live product.",
      },
      {
        t: "Usability review",
        d: "Flow and interface fixes based on real day-to-day friction.",
      },
      {
        t: "New dashboard",
        d: "A dashboard to give partners operational visibility.",
      },
      {
        t: "Design System",
        d: "Applying the bank’s new Design System across go!PAN screens.",
      },
    ],
    serviceLabel: "03 · Service design",
    serviceTitle: "how the application changes hands.",
    serviceBody:
      "I used a service blueprint to compare what the dealer, agent and bank did at each stage. That helped me identify who had to act next before deciding what the interface should show.",
    serviceBlueprintLabel: "Operations map",
    serviceBlueprintTitle: "Operator journey · go!PAN",
    serviceBlueprintBody:
      "Read across to follow the process. Read down to see who is responsible at each stage.",
    serviceBlueprintAlt:
      "go!PAN operator journey blueprint: pre-operate, operate and post-operate phases with bank, dealership, operator, pains, opportunities and support channel layers",
    serviceOtherLabel: "Other ecosystem mappings",
    journeys: [
      { t: "Vehicles macro journey", d: "A cross-cutting view of the financing chain." },
      { t: "go!PAN journey", d: "End-to-end experience inside the platform." },
      {
        t: "Pre-approved financing",
        d: "Links between pre-approval, products and ecosystem actors.",
      },
    ],
    flowsLabel: "04 · Flows",
    flowsTitle: "two ways to identify the vehicle.",
    flowsBody:
      "For passenger vehicle quotes, I mapped two ways to identify the vehicle in Figma. Agents can look up the license plate or enter the details manually. The flow shows where each choice leads.",
    flowsImageAlt:
      "Figma flow Simulation — Light vehicles: license-plate search and manual capture scenarios with branches and interface states",
    screensLabel: "05 · go!PAN screens",
    screensTitle: "from sign-in to monthly payments.",
    screensIntro:
      "These screens show how partners sign in, track applications and compare financing terms.",
    loginTitle: "go!PAN Veículos access",
    loginBody:
      "Platform entry with go!PAN and Banco Pan identity, authentication and partner onboarding into the credit flow.",
    propostasTitle: "Proposal management",
    propostasBody:
      "Proposal list with origin, customer data, status and actions — from pending credit to payment completed.",
    simulacaoTitle: "Simulation result",
    simulacaoBody:
      "Term and installment selection, financing summary and next step for an approved proposal.",
    beyondLabel: "06 · Beyond go!PAN",
    beyondTitle: "new products for vehicle finance.",
    beyondBody:
      "Alongside go!PAN, I helped explore new products. I used benchmarking to compare alternatives and business and MVP canvases to decide what to prototype first.",
    beyondItems: [
      {
        t: "Institutional simulator",
        d: "Vehicle-financing simulator for the institutional channel.",
      },
      {
        t: "B2B loyalty program",
        d: "Engagement for dealers and dealership salespeople.",
      },
    ],
    beyondMethodsLabel: "Methods",
    beyondMethods:
      "Competitive analysis · Benchmarking · Business Canvas · MVP Canvas · Journey mapping · Navigable prototypes",
    closingQuote:
      "This experience is a clear example of my versatility as a product and service designer: working at different levels of abstraction at once, understanding the interdependencies of a business ecosystem, and turning strategic decisions into solutions that fit each product’s operational reality.",
  },
} as const;

/**
 * @description Case study — go!PAN Veículos (Banco Pan).
 */
export function GopanPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const copy = pageCopy[locale];
  const config = resolveCaseStudyConfig("gopan", locale, content.projects);

  return (
    <CaseStudyLayout config={config} ogImage="/images/v2/gopan-hero.jpg">
      <CaseBlockSection label={copy.contextLabel} title={copy.contextTitle}>
        <div className="max-w-3xl flex flex-col gap-4">
          {copy.contextBody.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>
      </CaseBlockSection>

      <CaseBlockSection label={copy.gopanLabel} title={copy.gopanTitle}>
        <div className="max-w-3xl flex flex-col gap-4">
          {copy.gopanBody.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>

        <p className="eyebrow mt-10 mb-3">{copy.discoveryLabel}</p>
        <HandwritingTitle>{copy.discoveryTitle}</HandwritingTitle>
        <div className="mt-6">
          <ScratchColumns columns={2} items={copy.discoveryItems} />
        </div>

        <p className="eyebrow mt-12 mb-3">{copy.deliveryLabel}</p>
        <HandwritingTitle>{copy.deliveryTitle}</HandwritingTitle>
        <div className="mt-6">
          <ScratchColumns columns={2} items={copy.deliveryItems} />
        </div>
      </CaseBlockSection>

      <CaseBlockSection label={copy.serviceLabel} title={copy.serviceTitle}>
        <p className="max-w-3xl body-md">{copy.serviceBody}</p>

        <p className="eyebrow mt-12 mb-3">{copy.serviceBlueprintLabel}</p>
        <HandwritingTitle>{copy.serviceBlueprintTitle}</HandwritingTitle>
        <p className="max-w-3xl body-md mt-4 mb-8">{copy.serviceBlueprintBody}</p>
        <CaseImage
          src={JORNADA_OPERADOR_SRC}
          width={4800}
          height={4179}
          alt={copy.serviceBlueprintAlt}
          zoomable
        />

        <p className="eyebrow mt-12 mb-4">{copy.serviceOtherLabel}</p>
        <ScratchColumns columns={2} items={copy.journeys} />
      </CaseBlockSection>

      <CaseBlockSection label={copy.flowsLabel} title={copy.flowsTitle}>
        <p className="max-w-3xl body-md mb-8">{copy.flowsBody}</p>
        <div style={{ backgroundColor: "var(--ivy-black, var(--ivy-ink, #000))", borderRadius: 20, padding: "clamp(12px, 4vw, 56px)" }}>
          <CaseImage src={FLUXO_SRC} width={4200} height={2400} alt={copy.flowsImageAlt} zoomable />
        </div>
        <a className="mt-3 inline-block underline" href="/images/v2/gopan/originais/wireflow.png" target="_blank" rel="noopener noreferrer">
          {locale === "pt" ? "Abrir fluxo em resolução original" : "Open full-resolution flow"} ↗
        </a>
      </CaseBlockSection>

      <CaseBlockSection label={copy.screensLabel} title={copy.screensTitle}>
        <p className="max-w-3xl body-md mb-10">{copy.screensIntro}</p>

        <HandwritingTitle>{copy.loginTitle}</HandwritingTitle>
        <p className="max-w-3xl body-md mt-3 mb-6">{copy.loginBody}</p>
        <CaseMacbook fitHeight src={LOGIN_SRC} alt={copy.loginTitle} width={1366} height={768} />

        <div className="mt-12">
          <HandwritingTitle>{copy.propostasTitle}</HandwritingTitle>
          <p className="max-w-3xl body-md mt-3 mb-6">{copy.propostasBody}</p>
          <CaseMacbook src={PROPOSTAS_SRC} alt={copy.propostasTitle} width={2880} height={2092} />
          <div className="mt-6" style={{ backgroundColor: "#efefef", borderRadius: 20, padding: "clamp(12px, 4vw, 56px) clamp(12px, 4vw, 56px) 0", display: "flex", justifyContent: "center", alignItems: "flex-end", overflow: "hidden" }}>
            <CaseImage src="/images/v2/gopan/originais/mobile.png" className="mx-auto max-w-[1024px] !h-auto !rounded-none [&>img]:!rounded-none [&>img]:!shadow-none [&>img]:!bg-transparent" width={2840} height={2304}
              alt={locale === "pt" ? "Simulação e consulta de propostas no celular" : "Mobile simulation and proposal list"} zoomable />
          </div>
        </div>

        <div className="mt-12">
          <HandwritingTitle>{copy.simulacaoTitle}</HandwritingTitle>
          <p className="max-w-3xl body-md mt-3 mb-6">{copy.simulacaoBody}</p>
          <CaseMacbook src={SIMULACAO_SRC} alt={copy.simulacaoTitle} width={1440} height={890} />
          <div className="mt-6">
            <CaseMacbook src="/images/v2/gopan/originais/proposta-desktop.webp" width={2048} height={1302} fitHeight
              alt={locale === "pt" ? "Dados pessoais e endereço de cobrança da proposta" : "Personal details and billing address for the proposal"} />
          </div>
        </div>
      </CaseBlockSection>

      <CaseBlockSection label={copy.beyondLabel} title={copy.beyondTitle}>
        <p className="max-w-3xl body-md">{copy.beyondBody}</p>
        <div className="mt-8">
          <ScratchColumns columns={2} items={copy.beyondItems} />
        </div>
        <p className="eyebrow mt-10 mb-2">{copy.beyondMethodsLabel}</p>
        <p className="max-w-3xl body-md">{copy.beyondMethods}</p>
        <figure className="mt-10">
          <CaseMacbook
            src="/images/v2/gopan/originais/fidelidade.webp"
            width={2048}
            height={1780}
            alt={locale === "pt" ? "Painel do vendedor com posição no ranking regional, metas, saldo e extrato de recompensas" : "Sales dashboard with regional ranking, goals, balance and rewards history"}
          />
          <figcaption className="mt-4 body-md">
            {locale === "pt"
              ? "No protótipo do programa de incentivo, o vendedor acompanha as metas do mês e consulta o saldo disponível para resgate."
              : "In the incentive program prototype, salespeople can track their monthly goals and check the balance available to redeem."}
          </figcaption>
        </figure>
      </CaseBlockSection>

      <CaseQuote quote={copy.closingQuote} maxWidth="max-w-3xl" showSticker />
    </CaseStudyLayout>
  );
}
