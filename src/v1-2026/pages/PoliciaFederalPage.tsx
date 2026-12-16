import {
  CaseBlockSection,
  CaseImage,
  CaseQuote,
} from "../../components/cases/CaseBlocks";
import { ServiceBlueprint } from "../../components/cases/ServiceBlueprint";
import {
  ScratchColumns,
  SCRATCH_STICKY_LIMES,
} from "../../components/cases/WorkshopCraft";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";
import {
  getManagedProject,
  getSectionImages,
  resolveOverviewSrc,
} from "../../utils/projectMedia";

const OVERVIEW_FALLBACK = "/images/policia-federal-overview.png";
const OVERVIEW_CACHE_BUST = "v=20260722workshop";

function withOverviewCacheBust(src: string) {
  if (!src.includes("policia-federal-overview")) return src;
  const [path] = src.split("?");
  return `${path}?${OVERVIEW_CACHE_BUST}`;
}

const pageCopy = {
  pt: {
    overviewLabel: "Visão geral",
    overviewTitle: "Padronização nacional de computadores",
    overviewBody:
      "O Workshop de Padronização de Computadores reuniu representantes da Polícia Federal de diversas regiões do Brasil para revisar o processo de disponibilização de equipamentos e construir uma proposta de padronização nacional. O encontro combinou facilitação, roteirização e Design de Serviço — o extrato abaixo reúne os resultados de cada ferramenta na linguagem do workshop.",
    agendaLabel: "Agenda",
    agendaTitle: "Roteiro do workshop",
    agendaBody:
      "A sessão seguiu um roteiro claro: alinhar o desafio, mapear o cenário atual e desenhar o futuro desejado.",
    agenda: [
      {
        t: "01 · Alinhamento do desafio",
        d: "Construção coletiva da pergunta norteadora e alinhamento de expectativas entre as regiões.",
      },
      {
        t: "02 · Jornada AS IS",
        d: "Mapeamento do cenário de uso atual: recebimento, distribuição e renovação de equipamentos.",
      },
      {
        t: "03 · Jornada TO BE",
        d: "Desenho colaborativo do processo futuro, com responsabilidades e pontos de contato definidos.",
      },
    ],
    asIsLabel: "AS IS",
    asIsTitle: "Jornada do cenário atual",
    asIsBody:
      "Especialistas compartilharam o funcionamento real do processo enquanto os demais participantes registravam dificuldades e oportunidades. Três frentes estruturaram o mapa:",
    asIs: [
      {
        t: "Recebimento",
        d: "Como os equipamentos chegam à instituição e entram no fluxo operacional.",
      },
      {
        t: "Distribuição",
        d: "Como os ativos são alocados às unidades e às demandas regionais.",
      },
      {
        t: "Renovação",
        d: "Como acontece a substituição e o ciclo de vida dos computadores em uso.",
      },
    ],
    challengeLabel: "Desafio",
    challenge:
      "Como podemos melhorar o modelo atual de disponibilização de computadores da Polícia Federal?",
    challengeContext:
      "O workshop partiu dessa pergunta para revisar um processo que precisava ser mais padronizado, eficiente e aderente às diferentes realidades da instituição.",
    hmwLabel: "How Might We",
    hmwTitle: "Problemas convertidos em oportunidades",
    hmwBody:
      "Na dinâmica Como Podemos?, cada fricção do AS IS virou uma pergunta aberta de inovação — o registro do workshop:",
    hmw: [
      "Como podemos justificar equipamentos de maior custo quando a necessidade for real?",
      "Como podemos flexibilizar a MOC sem perder controle institucional?",
      "Como podemos definir critérios claros de distribuição?",
      "Como podemos identificar a real necessidade do usuário (função, competências e TI)?",
      "Como podemos definir cenários de uso com mais clareza?",
      "Como podemos rever a obrigatoriedade de determinados equipamentos?",
    ],
    solutionLabel: "TO BE",
    solutionTitle: "Dois fluxos da jornada futura",
    solutionBody:
      "Na sessão de Design de Serviços, consolidamos os insights em dois service blueprints TO BE — faixa de ações do usuário e faixa de frontstage (canais e sistemas), alinhados na linha do tempo:",
    journeyLane: "jornada",
    frontstageLane: "frontstage",
    flows: [
      {
        t: "Recebimento e distribuição de computadores",
        stages: [
          {
            journey: "MOC obrigatório por determinação TOP/BOTTOM",
            frontstage: "E-mail e papel de parede por superintendência",
            tone: "blue" as const,
          },
          {
            journey: "Entrega dos kits",
            frontstage: "NTIS",
            tone: "blue" as const,
          },
          {
            journey: "Comunicar deadline para devolução do equipamento antigo",
            frontstage: null,
            tone: "blue" as const,
          },
          {
            journey: "Recolhimento do equipamento antigo",
            frontstage: null,
            tone: "mint" as const,
          },
          {
            journey: "Equipamentos distribuídos de acordo com a MOC",
            frontstage: "NTIS",
            tone: "mint" as const,
          },
        ],
      },
      {
        t: "Renovação de computadores",
        stages: [
          {
            journey: "Consultar a área técnica sobre o melhor equipamento",
            frontstage: null,
            tone: "lavender" as const,
          },
          {
            journey:
              "Assim que for solicitado novo equipamento, equipe DTI notifica usuário",
            frontstage: "TEAM",
            tone: "lavender" as const,
          },
          {
            journey:
              "Formulário para entendimento de novas demandas, aplicado de tempos em tempos",
            frontstage: "Formulário com tipo e quantidade",
            tone: "lavender" as const,
          },
          {
            journey: "Recolhimento do equipamento antigo",
            frontstage: "NTIS",
            tone: "mint" as const,
          },
          {
            journey: "Equipamentos distribuídos de acordo com a MOC",
            frontstage: "NTIS",
            tone: "mint" as const,
          },
        ],
      },
    ],
    resultsLabel: "Resultado",
    resultsTitle: "O que o workshop consolidou",
    resultsBody:
      "Mais do que um fluxograma, o encontro criou consenso operacional. Os principais resultados:",
    results: [
      {
        t: "Alinhamento",
        d: "Entre áreas e regiões da Polícia Federal.",
      },
      {
        t: "Jornada TO BE",
        d: "Consolidação da jornada futura.",
      },
      {
        t: "Modelo padronizado",
        d: "Disponibilização alinhada à instituição.",
      },
      {
        t: "Visão compartilhada",
        d: "Leitura comum do processo ponta a ponta.",
      },
      {
        t: "Backlog",
        d: "Melhorias para evolução contínua.",
      },
    ],
    nextLabel: "Próximos passos",
    nextTitle: "Visão do backlog futuro",
    nextBody:
      "O time identificou algumas dores na atual jornada, formando um composto de dores a serem abordadas em dinâmicas futuras.",
    backlog: [
      "Como podemos aumentar a vida útil dos desktops que estão fora da garantia?",
      "Como podemos estender a vida útil dos equipamentos Ultrabook?",
      "Como podemos definir o tempo para substituição? Quais critérios?",
      "Como podemos gerar procedimentos que possam separar os equipamentos insensíveis, a reparar, a doar, a utilizar?",
      "Como podemos ter um sistema eficiente de gestão de patrimônio que atenda as especificidades de equipamento de TIC?",
      "Como podemos impedir que as localidades adquiram outros desktops / ultrabooks via T.A.C.?",
      "Como podemos evitar que equipamentos ainda úteis sejam enviados ao depósito com a chegada de novos?",
    ],
    closingQuote:
      "Esse workshop ilustra bem o tipo de desafio que enfrento como service designer: sintetizar, em apenas duas horas, uma quantidade massiva de informação com mais de 30 policiais na mesa — e transformar conhecimento disperso entre regiões em consenso operacional, blueprints e backlog compartilhado.",
  },
  en: {
    overviewLabel: "Overview",
    overviewTitle: "National computer standardization",
    overviewBody:
      "The Computer Standardization Workshop brought together Federal Police representatives from regions across Brazil to review how equipment is made available and to build a national standardization proposal. Facilitation, scripting, and Service Design shaped the session — the extract below captures each tool’s outcomes in the workshop language.",
    agendaLabel: "Agenda",
    agendaTitle: "Workshop script",
    agendaBody:
      "The session followed a clear path: align on the challenge, map the current scenario, and design the desired future.",
    agenda: [
      {
        t: "01 · Challenge alignment",
        d: "Collective framing of the guiding question and shared expectations across regions.",
      },
      {
        t: "02 · AS-IS journey",
        d: "Mapping the current scenario: receiving, distributing, and renewing equipment.",
      },
      {
        t: "03 · TO-BE journey",
        d: "Collaborative design of the future process, with responsibilities and touchpoints defined.",
      },
    ],
    asIsLabel: "AS IS",
    asIsTitle: "Current-state journey",
    asIsBody:
      "Specialists shared how the process really worked while others captured friction and opportunities. Three fronts structured the map:",
    asIs: [
      {
        t: "Receiving",
        d: "How equipment enters the institution and the operational flow.",
      },
      {
        t: "Distribution",
        d: "How assets are allocated to units and regional demands.",
      },
      {
        t: "Renewal",
        d: "How replacement and the computer lifecycle work in practice.",
      },
    ],
    challengeLabel: "Challenge",
    challenge:
      "How might we improve the Federal Police’s current model for making computers available?",
    challengeContext:
      "The workshop started from this question to revise a process that needed to be more standardized, efficient, and aligned with the institution’s diverse realities.",
    hmwLabel: "How Might We",
    hmwTitle: "Problems turned into opportunities",
    hmwBody:
      "In the How Might We exercise, each AS-IS friction became an open innovation question — the workshop record:",
    hmw: [
      "How might we justify higher-cost equipment when the need is real?",
      "How might we make the MOC more flexible without losing institutional control?",
      "How might we define clear distribution criteria?",
      "How might we identify the user’s real needs (role, skills, and IT)?",
      "How might we define usage scenarios more clearly?",
      "How might we revisit mandatory requirements for certain equipment?",
    ],
    solutionLabel: "TO BE",
    solutionTitle: "Two flows of the future journey",
    solutionBody:
      "In the Service Design session, we consolidated insights into two TO-BE service blueprints — a user-actions lane and a frontstage lane (channels and systems), aligned on the timeline:",
    journeyLane: "journey",
    frontstageLane: "frontstage",
    flows: [
      {
        t: "Receiving and distributing computers",
        stages: [
          {
            journey: "Mandatory MOC by TOP/BOTTOM determination",
            frontstage: "Email and wallpaper by superintendency",
            tone: "blue" as const,
          },
          {
            journey: "Kit delivery",
            frontstage: "NTIS",
            tone: "blue" as const,
          },
          {
            journey: "Communicate deadline to return old equipment",
            frontstage: null,
            tone: "blue" as const,
          },
          {
            journey: "Collect old equipment",
            frontstage: null,
            tone: "mint" as const,
          },
          {
            journey: "Equipment distributed according to the MOC",
            frontstage: "NTIS",
            tone: "mint" as const,
          },
        ],
      },
      {
        t: "Computer renewal",
        stages: [
          {
            journey: "Consult the technical area about the best equipment",
            frontstage: null,
            tone: "lavender" as const,
          },
          {
            journey:
              "As soon as new equipment is requested, the DTI team notifies the user",
            frontstage: "TEAM",
            tone: "lavender" as const,
          },
          {
            journey:
              "Form to understand new demands, applied from time to time",
            frontstage: "Form with type and quantity",
            tone: "lavender" as const,
          },
          {
            journey: "Collect old equipment",
            frontstage: "NTIS",
            tone: "mint" as const,
          },
          {
            journey: "Equipment distributed according to the MOC",
            frontstage: "NTIS",
            tone: "mint" as const,
          },
        ],
      },
    ],
    resultsLabel: "Outcome",
    resultsTitle: "What the workshop consolidated",
    resultsBody:
      "More than a flowchart, the session built operational consensus. Key outcomes:",
    results: [
      {
        t: "Alignment",
        d: "Across Federal Police areas and regions.",
      },
      {
        t: "TO-BE journey",
        d: "Consolidated future journey.",
      },
      {
        t: "Standardized model",
        d: "Provisioning aligned to the institution.",
      },
      {
        t: "Shared vision",
        d: "A common end-to-end process read.",
      },
      {
        t: "Backlog",
        d: "Improvements for continuous evolution.",
      },
    ],
    nextLabel: "Next steps",
    nextTitle: "Future backlog vision",
    nextBody:
      "The team identified pain points in the current journey, forming a set of issues to address in future workshops.",
    backlog: [
      "How might we increase the lifespan of desktops that are out of warranty?",
      "How might we extend the lifespan of Ultrabook equipment?",
      "How might we define the time for replacement? Which criteria?",
      "How might we create procedures to separate equipment: to repair, to donate, to reuse?",
      "How might we have an efficient asset management system that meets ICT equipment specificities?",
      "How might we prevent locations from acquiring other desktops / ultrabooks via T.A.C.?",
      "How might we avoid sending still-useful equipment to storage when new ones arrive?",
    ],
    closingQuote:
      "This workshop is a clear example of the kind of challenge I face as a service designer: synthesizing, in only two hours, a massive amount of information with more than 30 officers at the table — and turning knowledge scattered across regions into operational consensus, blueprints and a shared backlog.",
  },
} as const;

/**
 * @description Case study — Polícia Federal workshop (computer standardization).
 * @uses CaseBlockSection | CaseImage | CaseQuote | ServiceBlueprint | ScratchColumns
 * @tokens SCRATCH_STICKY_LIMES · stage #C8E66B
 */
export function PoliciaFederalPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const copy = pageCopy[locale];
  const config = resolveCaseStudyConfig(
    "policia-federal",
    locale,
    content.projects,
  );
  const project = getManagedProject(content.projects, "policia-federal");
  const overviewSrc = resolveOverviewSrc(project, OVERVIEW_FALLBACK);
  const overviewImages = getSectionImages(project, locale, 0);

  const heroSrc = withOverviewCacheBust(
    overviewSrc || overviewImages[0]?.src?.trim() || OVERVIEW_FALLBACK,
  );

  return (
    <CaseStudyLayout config={config}>
      <CaseBlockSection
        number="01"
        label={copy.overviewLabel}
        title={copy.overviewTitle}
      >
        <p className="max-w-3xl body-md">{copy.overviewBody}</p>
        {heroSrc ? (
          <div className="mt-8">
            <CaseImage
              src={heroSrc}
              alt={`${config.title}${config.titleAccent ?? ""}`}
              priority
            />
          </div>
        ) : null}
      </CaseBlockSection>

      <CaseBlockSection
        number="02"
        label={copy.agendaLabel}
        title={copy.agendaTitle}
      >
        <p className="max-w-3xl body-md">{copy.agendaBody}</p>
        <div className="mt-8">
          <ScratchColumns
            columns={3}
            sticky
            stickyColors={SCRATCH_STICKY_LIMES}
            items={copy.agenda}
          />
        </div>
      </CaseBlockSection>

      <CaseQuote
        label={copy.challengeLabel}
        quote={copy.challenge}
        maxWidth="max-w-3xl"
        showSticker={false}
      >
        <p>{copy.challengeContext}</p>
      </CaseQuote>

      <CaseBlockSection number="03" label={copy.asIsLabel} title={copy.asIsTitle}>
        <p className="max-w-3xl body-md">{copy.asIsBody}</p>
        <div className="mt-8">
          <ScratchColumns
            columns={3}
            sticky
            stickyColors={SCRATCH_STICKY_LIMES}
            items={copy.asIs}
          />
        </div>
      </CaseBlockSection>

      <CaseBlockSection number="04" label={copy.hmwLabel} title={copy.hmwTitle}>
        <p className="max-w-3xl body-md">{copy.hmwBody}</p>
        <div className="mt-8">
          <ScratchColumns
            columns={2}
            sticky
            stickyColors={SCRATCH_STICKY_LIMES}
            items={copy.hmw}
          />
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="05"
        label={copy.solutionLabel}
        title={copy.solutionTitle}
      >
        <p className="max-w-3xl body-md">{copy.solutionBody}</p>
        <div className="mt-10 flex flex-col gap-16">
          {copy.flows.map((flow, flowIndex) => (
            <ServiceBlueprint
              key={flow.t}
              title={flow.t}
              journeyLane={copy.journeyLane}
              frontstageLane={copy.frontstageLane}
              stages={flow.stages}
              toneOffset={flowIndex * 2}
            />
          ))}
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="06"
        label={copy.resultsLabel}
        title={copy.resultsTitle}
      >
        <p className="max-w-3xl body-md">{copy.resultsBody}</p>
        <div className="mt-8">
          <ScratchColumns
            columns={3}
            sticky
            stickyColors={SCRATCH_STICKY_LIMES}
            items={copy.results}
          />
        </div>
      </CaseBlockSection>

      <CaseBlockSection number="07" label={copy.nextLabel} title={copy.nextTitle}>
        <p className="max-w-3xl body-md">{copy.nextBody}</p>
        <div className="mt-8">
          <ScratchColumns
            columns={2}
            sticky
            stickyColors={SCRATCH_STICKY_LIMES}
            items={copy.backlog}
          />
        </div>
      </CaseBlockSection>

      <CaseQuote quote={copy.closingQuote} maxWidth="max-w-3xl" showSticker />
    </CaseStudyLayout>
  );
}
