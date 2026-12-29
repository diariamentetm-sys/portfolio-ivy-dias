import { RiskMark } from "../../components/cases/RiskMark";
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
const pageCopy = {
  "pt": {
    "contextLabel": "01 · Contexto",
    "contextTitle": "o financiamento começa na loja.",
    "contextBody": [
      "Uma pessoa escolhe um carro e quer saber se a parcela cabe no orçamento. Para chegar a essa resposta, o lojista e o operador precisam trocar informações com o banco.",
      "Como Product Designer na área de veículos do Banco PAN, acompanhei esse percurso pela perspectiva de quem prepara e acompanha a proposta."
    ],
    "gopanLabel": "02 · go!PAN",
    "gopanTitle": "o mesmo produto, visto de três lugares.",
    "gopanBody": [
      "O go!PAN é a plataforma de financiamento de veículos do Banco PAN. Na loja, o foco era atender quem queria comprar um carro. Já o operador e o gestor precisavam acompanhar várias propostas ao longo do dia.",
      "Com um pesquisador, comparei como cada perfil consultava uma proposta. Na hora de planejar a sprint, levei essas diferenças para a conversa com o time de produto. Elas ajudaram a decidir quais telas revisar primeiro."
    ],
    "discoveryLabel": "Discovery",
    "discoveryTitle": "Como investiguei",
    "discoveryItems": [
      {
        "t": "Pesquisa em dupla",
        "d": "Investigamos quais informações cada perfil consultava durante o atendimento."
      },
      {
        "t": "Jornadas",
        "d": "Mapeei o trabalho de cada perfil dentro e fora da plataforma."
      },
      {
        "t": "Leitura das telas",
        "d": "Revisei os pontos em que uma informação importante era difícil de encontrar."
      },
      {
        "t": "Prioridades",
        "d": "Discuti os achados com os responsáveis pelo produto para definir o próximo recorte."
      }
    ],
    "deliveryLabel": "Delivery",
    "deliveryTitle": "Como levei o trabalho até o desenvolvimento",
    "deliveryItems": [
      {
        "t": "Fluxos",
        "d": "No Figma, conectei as telas e anotei o que mudava entre os cenários."
      },
      {
        "t": "Hierarquia visual",
        "d": "No painel, separei o que precisava aparecer na lista do que cabia no detalhe."
      },
      {
        "t": "Design System",
        "d": "Apliquei os componentes do novo Design System do banco às telas do go!PAN."
      },
      {
        "t": "Entrega para desenvolvimento",
        "d": "Organizei os estados da interface junto às telas de referência para facilitar a consulta pelo time."
      }
    ],
    "serviceLabel": "03 · Design de serviços",
    "serviceTitle": "o trabalho que acontecia fora da tela.",
    "serviceBody": "Uma tela mostrava só um pedaço do atendimento. No service blueprint, coloquei lado a lado o trabalho da loja, do operador e do banco. Assim, eu conseguia identificar quando uma dúvida na interface tinha origem em outra parte do serviço.",
    "serviceBlueprintLabel": "Service blueprint",
    "serviceBlueprintTitle": "Como organizei a leitura da jornada",
    "serviceBlueprintBody": "Cada coluna representa um momento do atendimento. As linhas mostram diferentes perspectivas sobre esse mesmo momento.",
    "serviceBlueprintAlt": "Blueprint da jornada do operador com as atividades da loja, do operador e do banco.",
    "serviceOtherLabel": "Outros mapeamentos do ecossistema",
    "journeys": [
      {
        "t": "Financiamento de veículos",
        "d": "O serviço visto de ponta a ponta."
      },
      {
        "t": "Uso da plataforma",
        "d": "As tarefas que o parceiro realiza no go!PAN."
      },
      {
        "t": "Pontos de contato",
        "d": "Os momentos em que o atendimento passa de uma equipe para outra."
      }
    ],
    "flowsLabel": "04 · Fluxos",
    "flowsTitle": "como documentei as telas para o time.",
    "flowsBody": "No Figma, liguei cada ação à tela seguinte e deixei as observações junto ao estado que elas explicavam. Assim, quem desenvolvia podia seguir o caminho principal e consultar as variações no mesmo arquivo.",
    "flowsImageAlt": "Fluxo do go!PAN documentado no Figma com telas conectadas, variações e anotações.",
    "screensLabel": "05 · Telas go!PAN",
    "screensTitle": "a mesma informação em escalas diferentes.",
    "screensIntro": "Na lista, o parceiro precisa reconhecer uma proposta entre muitas. Ao abrir uma delas, precisa ler os detalhes com calma. Essa diferença orientou o peso dos textos e a posição das ações.",
    "loginTitle": "Acesso go!PAN Veículos",
    "loginBody": "Na entrada, usei os componentes do banco para manter o formulário de acesso em destaque.",
    "propostasTitle": "Gestão de propostas",
    "propostasBody": "No desktop, alinhei os dados em colunas para facilitar a comparação. No celular, agrupei as informações de cada proposta em um cartão.",
    "simulacaoTitle": "Resultado da simulação",
    "simulacaoBody": "Separei as opções para comparação e mantive o resumo à vista durante a escolha.",
    "beyondLabel": "06 · Além do go!PAN",
    "beyondTitle": "novos produtos para a área de veículos.",
    "beyondBody": "Em paralelo ao go!PAN, participei da concepção de novos produtos. Usei o benchmarking para comparar alternativas e os canvas de negócio e de MVP para delimitar o que valia prototipar primeiro.",
    "beyondItems": [
      {
        "t": "Simulador institucional",
        "d": "Simulador de financiamento de veículos para o canal institucional."
      },
      {
        "t": "Programa de fidelidade B2B",
        "d": "Engajamento de lojistas e vendedores de concessionárias."
      }
    ],
    "beyondMethodsLabel": "Métodos",
    "beyondMethods": "Análises competitivas · Benchmarking · Business Canvas · MVP Canvas · Mapeamento de jornadas · Protótipos navegáveis",
    "closingQuote": "Meu maior aprendizado no Banco PAN foi entender o financiamento de veículos de ponta a ponta. A mesma proposta tinha um significado diferente para quem comprava o carro, para o vendedor, para o operador e para o gestor. Entender o que cada um precisava em cada etapa me ajudou a identificar oportunidades além do go!PAN e a dar forma a produtos digitais que ainda não existiam, como o simulador de financiamento e o programa de incentivo aos vendedores."
  },
  "en": {
    "contextLabel": "01 · Context",
    "contextTitle": "financing starts at the dealership.",
    "contextBody": [
      "A buyer picks a car and wants to know whether the monthly payment fits their budget. To answer, the dealer and the financing agent need information from the bank.",
      "As a Product Designer in Banco PAN’s vehicle finance team, I followed that process from the perspective of the people preparing and tracking the application."
    ],
    "gopanLabel": "02 · go!PAN",
    "gopanTitle": "one product, three perspectives.",
    "gopanBody": [
      "Banco PAN’s go!PAN is a vehicle financing platform. Dealers focused on the customer in front of them, while operators and managers followed multiple applications throughout the day.",
      "A researcher and I compared how each group reviewed an application. I brought those differences to sprint planning to help the product team decide which screens to revisit first."
    ],
    "discoveryLabel": "Discovery",
    "discoveryTitle": "How I investigated",
    "discoveryItems": [
      {
        "t": "Research partnership",
        "d": "We explored which details each group looked for while helping customers."
      },
      {
        "t": "Journeys",
        "d": "I mapped work both inside and outside the platform."
      },
      {
        "t": "Interface review",
        "d": "I looked for information that was difficult to find."
      },
      {
        "t": "Priorities",
        "d": "I reviewed findings with product leads to agree on the next focus."
      }
    ],
    "deliveryLabel": "Delivery",
    "deliveryTitle": "From design to handoff",
    "deliveryItems": [
      {
        "t": "Flows",
        "d": "I connected screens in Figma and noted what changed between scenarios."
      },
      {
        "t": "Visual hierarchy",
        "d": "I separated list content from application details."
      },
      {
        "t": "Design system",
        "d": "I applied the bank’s new components across go!PAN."
      },
      {
        "t": "Handoff",
        "d": "I grouped interface states with their reference screens for developers."
      }
    ],
    "serviceLabel": "03 · Service design",
    "serviceTitle": "the work beyond the screen.",
    "serviceBody": "I used a service blueprint to compare the work of dealers, operators and the bank. This helped me trace a confusing interaction back to another part of the service.",
    "serviceBlueprintLabel": "Service blueprint",
    "serviceBlueprintTitle": "How I mapped the journey",
    "serviceBlueprintBody": "Each column represents a moment in the service. Rows show different perspectives on that moment.",
    "serviceBlueprintAlt": "Operator journey blueprint showing dealer, operator and bank activities.",
    "serviceOtherLabel": "Other ecosystem mappings",
    "journeys": [
      {
        "t": "Vehicle financing",
        "d": "An end-to-end view of the service."
      },
      {
        "t": "Platform use",
        "d": "Partner tasks within go!PAN."
      },
      {
        "t": "Touchpoints",
        "d": "Handovers between teams."
      }
    ],
    "flowsLabel": "04 · Flows",
    "flowsTitle": "how I documented screens for the team.",
    "flowsBody": "In Figma, I linked each action to the next screen and placed notes beside the state they described. Developers could follow the main path and check variations in one file.",
    "flowsImageAlt": "Go!PAN flow in Figma with linked screens, variations and notes.",
    "screensLabel": "05 · go!PAN screens",
    "screensTitle": "from overview to detail.",
    "screensIntro": "Finding one application among many calls for a different layout from reading its details. I used that distinction to guide typography and action placement.",
    "loginTitle": "go!PAN Veículos access",
    "loginBody": "I used the bank’s components to keep the sign-in form in focus.",
    "propostasTitle": "Proposal management",
    "propostasBody": "I aligned desktop columns for comparison and grouped each application into a card on mobile.",
    "simulacaoTitle": "Simulation result",
    "simulacaoBody": "I kept the summary visible alongside the options so partners could compare them.",
    "beyondLabel": "06 · Beyond go!PAN",
    "beyondTitle": "new products for vehicle finance.",
    "beyondBody": "Alongside go!PAN, I helped explore new products. I used benchmarking to compare alternatives and business and MVP canvases to decide what to prototype first.",
    "beyondItems": [
      {
        "t": "Institutional simulator",
        "d": "Vehicle-financing simulator for the institutional channel."
      },
      {
        "t": "B2B loyalty program",
        "d": "Engagement for dealers and dealership salespeople."
      }
    ],
    "beyondMethodsLabel": "Methods",
    "beyondMethods": "Competitive analysis · Benchmarking · Business Canvas · MVP Canvas · Journey mapping · Navigable prototypes",
    "closingQuote": "My biggest lesson at Banco PAN was understanding how vehicle financing works from end to end. The same application meant something different to the car buyer, salesperson, operator and manager. Understanding what each person needed at each stage helped me spot opportunities beyond go!PAN and shape ideas for new digital products, including a financing simulator and a sales incentive program."
  }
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
        <CaseImage src="/images/v2/gopan/jornada-4800.png" width={4800} height={4179} alt={copy.serviceBlueprintAlt} />

        <p className="eyebrow mt-12 mb-4">{copy.serviceOtherLabel}</p>
        <ScratchColumns columns={2} items={copy.journeys} />
      </CaseBlockSection>

      <CaseBlockSection label={copy.flowsLabel} title={copy.flowsTitle}>
        <p className="max-w-3xl body-md mb-8">{copy.flowsBody}</p>
        <div style={{ backgroundColor: "var(--ivy-black, var(--ivy-ink, #000))", borderRadius: 20, padding: "clamp(12px, 4vw, 56px)" }}>
          <CaseImage src="/images/v2/gopan/originais/wireflow-preview.png" width={4200} height={2400} alt={copy.flowsImageAlt} />
        </div>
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
            {/* Phone frames span x=140..2264 on a 2840px canvas. Offset the asymmetric shadow. */}
            <CaseImage src="/images/v2/gopan/originais/mobile.png" className="mx-auto translate-x-[7.676%] max-w-[1024px] !h-auto !rounded-none [&>img]:!rounded-none [&>img]:!shadow-none [&>img]:!bg-transparent" width={2840} height={2304}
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

      <CaseQuote quote={<RiskMark closing text={copy.closingQuote} phrase={locale === "en" ? ["vehicle financing works from end to end","what each person needed at each stage","shape ideas for new digital products"] : ["financiamento de veículos de ponta a ponta","o que cada um precisava em cada etapa","dar forma a produtos digitais que ainda não existiam"]} />} maxWidth="max-w-3xl" showSticker />
    </CaseStudyLayout>
  );
}
