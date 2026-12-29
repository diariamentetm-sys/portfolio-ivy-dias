import { RiskMark } from "../../components/cases/RiskMark";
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
    overviewTitle: "duas horas para mapear um processo nacional.",
    overviewBody:
      "Pela Stefanini, facilitei um workshop com mais de 30 policiais de diferentes regiões para discutir como a Polícia Federal recebe, distribui e renova computadores. Meu trabalho como service designer era tornar as diferenças locais visíveis e ajudar o grupo a construir uma referência comum.",
    agendaLabel: "Agenda",
    agendaTitle: "o roteiro de um encontro com mais de 30 pessoas.",
    agendaBody:
      "Dividi o encontro em três momentos. Primeiro delimitamos o desafio. Depois, quem conhecia a operação descreveu o processo atual. Reservamos a parte final para desenhar as mudanças em conjunto.",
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
    asIsTitle: "o caminho do equipamento até a unidade.",
    asIsBody:
      "Enquanto os especialistas descreviam cada etapa, os demais participantes registravam dificuldades no mapa da jornada atual. Assim, podíamos localizar uma falha no recebimento, na distribuição ou na renovação.",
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
    hmwTitle: "cada dificuldade virou uma pauta de trabalho.",
    hmwBody:
      "Usei a dinâmica Como Podemos? para transformar os problemas do mapa em perguntas que o grupo pudesse explorar. Abaixo, cada proposta de discussão aparece junto da situação que a motivou.",
    hmw: [
      "Como podemos justificar equipamentos de maior custo quando a necessidade for real?",
      "Como adaptar os critérios de distribuição às necessidades de cada região?",
      "Como podemos definir critérios claros de distribuição?",
      "Como podemos identificar a real necessidade do usuário (função, competências e TI)?",
      "Como podemos definir cenários de uso com mais clareza?",
      "Como podemos rever a obrigatoriedade de determinados equipamentos?",
    ],
    solutionLabel: "TO BE",
    solutionTitle: "distribuir e renovar exigem caminhos diferentes.",
    solutionBody:
      "Desenhamos dois service blueprints. O primeiro acompanha o equipamento do recebimento à distribuição. O segundo começa com a necessidade de substituição. Em cada etapa, a linha de baixo mostra o canal ou sistema que apoia a ação de cima.",
    journeyLane: "jornada",
    frontstageLane: "frontstage",
    flows: [
      {
        t: "Recebimento e distribuição de computadores",
        stages: [
          {
            journey: "Definição de critérios comuns de distribuição",
            frontstage: "Comunicação interna",
            tone: "blue" as const,
          },
          {
            journey: "Entrega dos kits",
            frontstage: "Equipe de tecnologia",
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
            journey: "Distribuição conforme os critérios acordados",
            frontstage: "Equipe de tecnologia",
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
              "A equipe avisa quem solicitou o novo equipamento",
            frontstage: "Canal de atendimento",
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
            frontstage: "Equipe de tecnologia",
            tone: "mint" as const,
          },
          {
            journey: "Distribuição conforme os critérios acordados",
            frontstage: "Equipe de tecnologia",
            tone: "mint" as const,
          },
        ],
      },
    ],
    resultsLabel: "Resultado",
    resultsTitle: "os acordos que saíram do encontro.",
    resultsBody:
      "Os dois mapas deram às equipes regionais uma referência para discutir o mesmo processo, etapa por etapa. Estes foram os pontos de acordo.",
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
    nextTitle: "o que ficou para as próximas oficinas.",
    nextBody:
      "As questões que ainda dependiam de discussão entraram no backlog. Ele registra onde as equipes precisam retomar o trabalho.",
    backlog: [
      "Como podemos aumentar a vida útil dos desktops que estão fora da garantia?",
      "Como podemos estender a vida útil dos equipamentos Ultrabook?",
      "Como podemos definir o tempo para substituição? Quais critérios?",
      "Como decidir quais equipamentos podem ser reparados, doados ou reutilizados?",
      "Como acompanhar a vida útil dos equipamentos de tecnologia?",
      "Como podemos impedir que as localidades adquiram outros desktops / ultrabooks via T.A.C.?",
      "Como podemos evitar que equipamentos ainda úteis sejam enviados ao depósito com a chegada de novos?",
    ],
    closingQuote:
      "Em duas horas, conseguimos colocar experiências de várias regiões no mesmo mapa. Para mim, o ganho foi sair da sala sabendo onde já havia acordo e onde ainda precisávamos ouvir as equipes.",
  },
  en: {
    overviewLabel: "Overview",
    overviewTitle: "two hours to map a national process.",
    overviewBody:
      "At Stefanini, I facilitated a workshop with more than 30 Brazilian federal police officers from different regions to discuss how they receive, distribute and replace computers. As the service designer, I helped the group compare local practices and agree on a common approach.",
    agendaLabel: "Agenda",
    agendaTitle: "a workshop plan for more than 30 people.",
    agendaBody:
      "I split the session into three parts. We agreed on the scope, heard from the people doing the work and reserved the last part for designing changes together.",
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
    asIsTitle: "how a computer reaches a field office.",
    asIsBody:
      "As specialists walked us through the process, other participants marked problems on the current journey map. We could then see whether each issue occurred during receipt, distribution or replacement.",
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
    hmwTitle: "turning problems into design prompts.",
    hmwBody:
      "I used How Might We prompts to turn the issues on our map into topics the group could explore. Each prompt sits alongside the situation that inspired it.",
    hmw: [
      "How might we justify higher-cost equipment when the need is real?",
      "How can distribution criteria reflect regional needs?",
      "How might we define clear distribution criteria?",
      "How might we identify the user’s real needs (role, skills, and IT)?",
      "How might we define usage scenarios more clearly?",
      "How might we revisit mandatory requirements for certain equipment?",
    ],
    solutionLabel: "TO BE",
    solutionTitle: "distribution and replacement follow different paths.",
    solutionBody:
      "We built two service blueprints. One tracks a computer from receipt to distribution. The other starts when a computer needs replacing. At each step, the lower lane shows the channel or system supporting the action above.",
    journeyLane: "journey",
    frontstageLane: "frontstage",
    flows: [
      {
        t: "Receiving and distributing computers",
        stages: [
          {
            journey: "Define shared distribution criteria",
            frontstage: "Internal communications",
            tone: "blue" as const,
          },
          {
            journey: "Kit delivery",
            frontstage: "IT team",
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
            journey: "Distribute equipment using the agreed criteria",
            frontstage: "IT team",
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
              "The team notifies the person who requested the new equipment",
            frontstage: "Support channel",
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
            frontstage: "IT team",
            tone: "mint" as const,
          },
          {
            journey: "Distribute equipment using the agreed criteria",
            frontstage: "IT team",
            tone: "mint" as const,
          },
        ],
      },
    ],
    resultsLabel: "Outcome",
    resultsTitle: "what the group agreed on.",
    resultsBody:
      "With both maps in hand, regional teams could compare the same steps. These were the points they agreed on.",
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
    nextTitle: "the next workshop agenda.",
    nextBody:
      "We added unresolved issues to a backlog so the teams could pick up where the workshop ended.",
    backlog: [
      "How might we increase the lifespan of desktops that are out of warranty?",
      "How might we extend the lifespan of Ultrabook equipment?",
      "How might we define the time for replacement? Which criteria?",
      "How can we decide which devices to repair, donate or reuse?",
      "How can we track the useful life of IT equipment?",
      "How might we prevent locations from acquiring other desktops / ultrabooks via T.A.C.?",
      "How might we avoid sending still-useful equipment to storage when new ones arrive?",
    ],
    closingQuote:
      "In two hours, we put experiences from different regions on the same map. I left knowing where teams agreed and where we still needed to listen.",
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
        <div className="mt-8 pf-hmw">
          <ScratchColumns
            columns={3}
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
        <div className="mt-8 pf-hmw">
          <ScratchColumns
            columns={3}
            sticky
            stickyColors={SCRATCH_STICKY_LIMES}
            items={copy.backlog}
          />
        </div>
      </CaseBlockSection>

      <CaseQuote quote={<RiskMark closing text={copy.closingQuote} phrase={locale === "en" ? ["where we still needed to listen","experiences from different regions"] : ["onde ainda precisávamos ouvir as equipes","experiências de várias regiões"]} />} maxWidth="max-w-3xl" showSticker />
    </CaseStudyLayout>
  );
}
