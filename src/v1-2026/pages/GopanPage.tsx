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

const LOGIN_SRC = "/images/v2/gopan/login.png";
const PROPOSTAS_SRC = "/images/v2/gopan/propostas.png";
const SIMULACAO_SRC = "/images/v2/gopan/simulacao.png";
const FLUXO_SRC = "/images/v2/gopan/fluxo-simulacao-leves.png?v=2";
const JORNADA_OPERADOR_SRC = "/images/v2/gopan/jornada-operador.jpg";

const pageCopy = {
  pt: {
    contextLabel: "01 · Contexto",
    contextTitle: "Design no ecossistema de financiamento de veículos",
    contextBody: [
      "Minha passagem pelo Banco PAN foi marcada por uma atuação no pilar de veículos — transitando entre estratégia de produto, design de serviços e construção de interfaces digitais.",
      "Como Product Designer da tribo de veículos, fui responsável pelas definições de design da stream de parceiros e clientes finais — acompanhando diferentes produtos, jornadas e perfis de usuários dentro de um mesmo ecossistema de negócio.",
    ],
    gopanLabel: "02 · go!PAN",
    gopanTitle: "A evolução de uma plataforma B2B",
    gopanBody: [
      "O go!PAN — plataforma de simulação e captação de propostas de financiamento de veículos — foi minha frente principal como Product Designer. O produto envolvia operadores, lojistas e gestores, cada um com necessidades, responsabilidades e permissões específicas.",
      "Atuei em uma squad ágil, com entregas priorizadas a cada sprint e alinhadas com Product Owners e o GPM da tribo de veículos. Nas investigações e validações do projeto, trabalhei em dupla com um researcher. Do Discovery ao Delivery, conduzi o entendimento das regras de negócio, a concepção de soluções, o refinamento de interfaces e o handoff para desenvolvimento.",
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
    serviceTitle: "Mapear o ecossistema para decidir melhor",
    serviceBody:
      "Para tirar decisões de interface do vácuo, mapeei o ecossistema em camadas — do banco à loja, do operador aos canais de apoio. O recorte mais crítico para o dia a dia do go!PAN foi a jornada do operador: onde a operação acontece, onde a fricção aparece e onde o design precisa responder.",
    serviceBlueprintLabel: "Mapa da operação",
    serviceBlueprintTitle: "Jornada do operador · go!PAN",
    serviceBlueprintBody:
      "O blueprint organiza pré-operar, operar e pós-operar — cruzando ações do Banco Pan, da loja e do operador com dores, oportunidades e canais. Foi a base para priorizar Discovery e Delivery sem perder a visão sistêmica.",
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
    flowsTitle: "Como trabalho com fluxos de interface",
    flowsBody:
      "Com a jornada mapeada, desdobro os caminhos da interface — cenários principais, ramificações e exceções. No fluxo de simulação de leves, por exemplo, detalhei a busca por placa versus a captação manual, com estados preenchidos e variações quando o retorno do sistema exige mais dados do operador.",
    flowsImageAlt:
      "Fluxo Figma Simulação — Leves: cenários de busca por placa e captação manual com ramificações e estados de interface",
    screensLabel: "05 · Telas go!PAN",
    screensTitle: "A plataforma em operação",
    screensIntro:
      "Três recortes da experiência que evoluí no go!PAN — do acesso à gestão de propostas e ao resultado da simulação.",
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
    beyondTitle: "Concepção de novos produtos",
    beyondBody:
      "Paralelamente, participei da concepção de novos produtos — com abordagem mais exploratória para materializar novas propostas de valor.",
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
    contextTitle: "Design in the vehicle-financing ecosystem",
    contextBody: [
      "My time at Banco PAN was defined by work inside the vehicles pillar — moving between product strategy, service design and digital interface building.",
      "As Product Designer on the vehicles tribe, I owned design decisions for the partner and end-customer stream — following different products, journeys and user profiles inside one business ecosystem.",
    ],
    gopanLabel: "02 · go!PAN",
    gopanTitle: "Evolving a B2B platform",
    gopanBody: [
      "go!PAN — a platform for simulating and capturing vehicle-financing proposals — was my main front as Product Designer. The product involved operators, dealers and managers, each with specific needs, responsibilities and permissions.",
      "I worked in an agile squad, with deliveries prioritized every sprint and aligned with Product Owners and the vehicles tribe’s GPM. On project investigations and validations, I paired with a researcher. From Discovery to Delivery, I led business-rule understanding, solution design, interface refinement and handoff to engineering.",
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
    serviceTitle: "Mapping the ecosystem to decide better",
    serviceBody:
      "To keep interface decisions grounded, I mapped the ecosystem in layers — from the bank to the dealership, from the operator to support channels. The most critical cut for go!PAN’s day-to-day was the operator journey: where the operation happens, where friction shows up, and where design has to respond.",
    serviceBlueprintLabel: "Operations map",
    serviceBlueprintTitle: "Operator journey · go!PAN",
    serviceBlueprintBody:
      "The blueprint lays out pre-operate, operate and post-operate — crossing Banco Pan, dealership and operator actions with pains, opportunities and channels. It became the base for prioritizing Discovery and Delivery without losing the systemic view.",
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
    flowsTitle: "How I work with interface flows",
    flowsBody:
      "With the journey mapped, I break down the interface paths — main scenarios, branches and exceptions. In the light-vehicle simulation flow, for example, I detailed license-plate search versus manual capture, with filled states and variations when the system response requires more data from the operator.",
    flowsImageAlt:
      "Figma flow Simulation — Light vehicles: license-plate search and manual capture scenarios with branches and interface states",
    screensLabel: "05 · go!PAN screens",
    screensTitle: "The platform in operation",
    screensIntro:
      "Three slices of the experience I evolved on go!PAN — from access to proposal management and simulation results.",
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
    beyondTitle: "Conception of new products",
    beyondBody:
      "In parallel, I joined the conception of new products — with a more exploratory approach to materialize new value propositions.",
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
          alt={copy.serviceBlueprintAlt}
          priority
          zoomable
        />

        <p className="eyebrow mt-12 mb-4">{copy.serviceOtherLabel}</p>
        <ScratchColumns columns={2} items={copy.journeys} />
      </CaseBlockSection>

      <CaseBlockSection label={copy.flowsLabel} title={copy.flowsTitle}>
        <p className="max-w-3xl body-md mb-8">{copy.flowsBody}</p>
        <CaseImage src={FLUXO_SRC} alt={copy.flowsImageAlt} priority zoomable />
      </CaseBlockSection>

      <CaseBlockSection label={copy.screensLabel} title={copy.screensTitle}>
        <p className="max-w-3xl body-md mb-10">{copy.screensIntro}</p>

        <HandwritingTitle>{copy.loginTitle}</HandwritingTitle>
        <p className="max-w-3xl body-md mt-3 mb-6">{copy.loginBody}</p>
        <CaseImage src={LOGIN_SRC} alt={copy.loginTitle} priority />

        <div className="mt-12">
          <HandwritingTitle>{copy.propostasTitle}</HandwritingTitle>
          <p className="max-w-3xl body-md mt-3 mb-6">{copy.propostasBody}</p>
          <CaseImage src={PROPOSTAS_SRC} alt={copy.propostasTitle} />
        </div>

        <div className="mt-12">
          <HandwritingTitle>{copy.simulacaoTitle}</HandwritingTitle>
          <p className="max-w-3xl body-md mt-3 mb-6">{copy.simulacaoBody}</p>
          <CaseImage src={SIMULACAO_SRC} alt={copy.simulacaoTitle} />
        </div>
      </CaseBlockSection>

      <CaseBlockSection label={copy.beyondLabel} title={copy.beyondTitle}>
        <p className="max-w-3xl body-md">{copy.beyondBody}</p>
        <div className="mt-8">
          <ScratchColumns columns={2} items={copy.beyondItems} />
        </div>
        <p className="eyebrow mt-10 mb-2">{copy.beyondMethodsLabel}</p>
        <p className="max-w-3xl body-md">{copy.beyondMethods}</p>
      </CaseBlockSection>

      <CaseQuote quote={copy.closingQuote} maxWidth="max-w-3xl" showSticker />
    </CaseStudyLayout>
  );
}
