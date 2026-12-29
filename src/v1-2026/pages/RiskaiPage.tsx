import { RiskMark } from "../../components/cases/RiskMark";
import { BlueprintCarouselScroll } from "../../components/cases/BlueprintCarouselScroll";
import { CaseBlockSection, CaseImage, CaseQuote } from "../../components/cases/CaseBlocks";
import { FeatureSequencer } from "../../components/cases/FeatureSequencer";
import { ProductCanvas } from "../../components/cases/ProductCanvas";
import { ServiceBlueprint } from "../../components/cases/ServiceBlueprint";
import { TripleDiamond } from "../../components/cases/TripleDiamond";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import {
  MiroUserChip,
  MIRO_DISCOVERY_SLOTS,
} from "../../components/ui/MiroUserChip";
import { useContent } from "../../content/ContentContext";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";

function ValidationPersonaCard({
  name,
  score,
  quote,
  insight,
}: {
  name: string;
  score: string;
  quote: string;
  insight: string;
}) {
  return (
    <article className="validation-persona">
      <header className="validation-persona__head">
        <h3 className="validation-persona__name">{name}</h3>
        <p className="validation-persona__score">{score}</p>
      </header>
      <blockquote className="validation-persona__quote">“{quote}”</blockquote>
      <p className="validation-persona__insight">{insight}</p>
    </article>
  );
}

type ScratchItem = string | { t: string; d: string };

type PersonaCard = {
  name: string;
  tower: string;
  quote: string;
};

/** Miro-like pastel sticker avatars for featured personas. */
const PERSONA_STICKERS: Record<
  string,
  { bg: string; ink: string; glyph: "shield" | "spark" | "search" | "wrench" | "handoff" | "doc" | "chat" | "map" }
> = {
  Humberto: { bg: "#FFF59B", ink: "#3D3418", glyph: "shield" },
  André: { bg: "#BBDEFB", ink: "#1A3A5C", glyph: "spark" },
  Felipe: { bg: "#FFCCBC", ink: "#5C2A1A", glyph: "search" },
  Cassiano: { bg: "#C8E6C9", ink: "#1B3D22", glyph: "wrench" },
  Renan: { bg: "#E1BEE7", ink: "#3A1F45", glyph: "handoff" },
  Eduardo: { bg: "#FFE0B2", ink: "#5C3A12", glyph: "doc" },
  Lucas: { bg: "#FFF59B", ink: "#3D3418", glyph: "chat" },
  Cláudia: { bg: "#BBDEFB", ink: "#1A3A5C", glyph: "map" },
};

function PersonaMiroIcon({ name }: { name: string }) {
  const sticker = PERSONA_STICKERS[name] ?? {
    bg: "#FFF59B",
    ink: "#3D3418",
    glyph: "shield" as const,
  };

  return (
    <span
      className="v2-case-persona__icon"
      style={{ background: sticker.bg, color: sticker.ink }}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" width="28" height="28" fill="none">
        {/* Simple Miro-ish bust */}
        <circle cx="24" cy="16" r="7" stroke="currentColor" strokeWidth="2" />
        <path
          d="M10 40c2.5-8 9-12 14-12s11.5 4 14 12"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {sticker.glyph === "shield" && (
          <path
            d="M34 8l5 2v4.5c0 3-2 5.5-5 6.5-3-1-5-3.5-5-6.5V10l5-2z"
            stroke="currentColor"
            strokeWidth="1.6"
            fill="currentColor"
            fillOpacity="0.15"
          />
        )}
        {sticker.glyph === "spark" && (
          <path
            d="M38 7l1.2 3.2L42.5 11l-3.3.8L38 15l-1.2-3.2L33.5 11l3.3-.8L38 7z"
            fill="currentColor"
          />
        )}
        {sticker.glyph === "search" && (
          <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            <circle cx="36.5" cy="11.5" r="4" />
            <path d="M39.5 14.5L43 18" />
          </g>
        )}
        {sticker.glyph === "wrench" && (
          <path
            d="M42 8.5c-2.2 0-4 1.8-4 4 0 .4.1.8.2 1.2L33 18.9l1.6 1.6 5.7-5.2c.4.1.8.2 1.2.2 2.2 0 4-1.8 4-4 0-.5-.1-1-.3-1.4L42.5 12l-2.7-2.7c.4-.2.9-.3 1.4-.3z"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="currentColor"
            fillOpacity="0.12"
          />
        )}
        {sticker.glyph === "handoff" && (
          <path
            d="M33 12h8M37.5 8.5L41.5 12l-4 3.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {sticker.glyph === "doc" && (
          <path
            d="M33 8h7v11h-7V8zm2 3h3M35 14h3M35 17h2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )}
        {sticker.glyph === "chat" && (
          <path
            d="M33 9h9v7.5l-3-2H33V9z"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="currentColor"
            fillOpacity="0.12"
          />
        )}
        {sticker.glyph === "map" && (
          <path
            d="M33 8l4 1.5 5-1.5v11l-5 1.5-4-1.5V8zm4 1.5v11"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </span>
  );
}

/** Cell grid with hand-scratched vertical + horizontal dividers between bullets. */
function ScratchColumns({
  items,
  columns = 3,
}: {
  items: readonly ScratchItem[];
  columns?: 3 | 4;
}) {
  const lastRowStart = items.length - ((items.length % columns) || columns);

  return (
    <ul
      className="v2-case-scratch-grid"
      data-cols={columns}
      style={{ ["--scratch-cols" as string]: columns }}
    >
      {items.map((item, index) => {
        const isLastInRow =
          (index + 1) % columns === 0 || index === items.length - 1;
        const isLastRow = index >= lastRowStart;
        const title = typeof item === "string" ? null : item.t;
        const body = typeof item === "string" ? item : item.d;
        const key = typeof item === "string" ? item : item.t;

        return (
          <li
            key={key}
            className="v2-case-scratch-grid__item"
            data-last-col={isLastInRow || undefined}
            data-last-row={isLastRow || undefined}
          >
            {title ? (
              <p className="v2-case-scratch-grid__micro">{title}</p>
            ) : null}
            <p className="v2-case-scratch-grid__body">{body}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** Featured personas in the scratched cell grid, with Miro-style stickers. */
function PersonaScratchGrid({
  personas,
  columns = 2,
}: {
  personas: readonly PersonaCard[];
  columns?: 2 | 3;
}) {
  const lastRowStart =
    personas.length - ((personas.length % columns) || columns);

  return (
    <ul
      className="v2-case-scratch-grid v2-case-scratch-grid--personas"
      role="group" aria-label="Personas" tabIndex={0}
      data-cols={columns}
      style={{ ["--scratch-cols" as string]: columns }}
    >
      {personas.map((persona, index) => {
        const isLastInRow =
          (index + 1) % columns === 0 || index === personas.length - 1;
        const isLastRow = index >= lastRowStart;

        return (
          <li
            key={persona.name}
            className="v2-case-scratch-grid__item v2-case-persona"
            data-last-col={isLastInRow || undefined}
            data-last-row={isLastRow || undefined}
          >
            <div className="v2-case-persona__head">
              <PersonaMiroIcon name={persona.name} />
              <div className="v2-case-persona__meta">
                <p className="v2-case-scratch-grid__micro">{persona.name}</p>
                <p className="v2-case-persona__tower">{persona.tower}</p>
              </div>
            </div>
            <p className="v2-case-scratch-grid__body v2-case-persona__quote">
              “{persona.quote}”
            </p>
          </li>
        );
      })}
    </ul>
  );
}

const PHASE_STICKY_GREENS = [
  "#E8F5A0",
  "#D4ED6E",
  "#C8E66B",
  "#B5DB55",
  "#A3CF45",
  "#C5E1A5",
  "#DCE775",
  "#CDDC39",
] as const;

function PhaseRoadmap({
  phases,
}: {
  phases: readonly {
    n: string;
    title: string;
    goal: string;
    items: readonly string[];
  }[];
}) {
  let stickyIndex = 0;

  return (
    <div className="phase-roadmap">
      {phases.map((phase) => (
        <article key={phase.n} className="phase-roadmap__col">
          <p className="phase-roadmap__index">{phase.n}</p>
          <h3 className="phase-roadmap__title">{phase.title}</h3>
          <p className="phase-roadmap__goal">{phase.goal}</p>
          <ul className="phase-roadmap__list">
            {phase.items.map((item) => {
              const color =
                PHASE_STICKY_GREENS[stickyIndex % PHASE_STICKY_GREENS.length];
              const rotate =
                (stickyIndex % 2 === 0 ? -1.1 : 1.3) + (stickyIndex % 3) * 0.25;
              stickyIndex += 1;
              return (
                <li key={item}>
                  <div
                    className="phase-roadmap__sticky"
                    style={{
                      backgroundColor: color,
                      ["--sticky-rotate" as string]: `${rotate}deg`,
                    }}
                  >
                    <p>{item}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </article>
      ))}
    </div>
  );
}

const pageCopy = {
  pt: {
    challengeLabel: "O desafio",
    challengeTitle: "cinco áreas, cinco maneiras de avaliar riscos.",
    challengeTool: "Briefing + alinhamento de motivadores do negócio",
    toolLabel: "Ferramenta",
    challengeBody:
      "Na Petrobras, uma análise podia depender de uma norma, de uma inspeção ou de uma recomendação da seguradora. Parte do histórico das decisões estava na memória de quem já tinha enfrentado um caso parecido.",
    challengeInvite:
      "Meu primeiro passo foi entender como cada área buscava essas referências e em que momento um assistente de IA poderia ajudar.",
    motivatorsLabel: "Motivadores",
    motivators: [
      {
        t: "Agilidade",
        d: "Menos tempo em buscas manuais; mais tempo para interpretar o que realmente importa.",
      },
      {
        t: "Padronização",
        d: "Unificar metodologias e interpretações entre torres que falavam línguas ligeiramente diferentes.",
      },
      {
        t: "Experiência",
        d: "Evoluir o dia a dia das equipes para algo moderno, intuitivo e capaz de sustentar decisões complexas.",
      },
    ],
    discoveryLabel: "Discovery",
    discoveryTitle: "da rotina dos analistas ao primeiro protótipo.",
    discoveryTool: "Roteiro de Discovery (Imersão → Melhoria Contínua)",
    discoveryBody:
      "Organizamos o discovery em cinco etapas com o triplo diamante. O quadro do Miro reúne as entrevistas e os mapas que usamos para comparar a rotina das áreas antes de definir o escopo do RiskAI.",
    discoveryMilestones: [
      {
        label: "Brief",
        detail: "Alinhar a visão do projeto e o escopo com as torres.",
      },
      {
        label: "Hipótese",
        detail: "Documentar o valor e a métrica de resolver a dor.",
      },
      {
        label: "POC",
        detail: "Decisão go / no-go / refactor a partir dos testes.",
      },
      {
        label: "Review",
        detail: "Decisão go / no-go / refactor do roadmap evolutivo.",
      },
    ] as const,
    discoveryPhases: [
      {
        title: "Problema",
        left: {
          label: "Imersão",
          detail:
            "Entrevistas com as torres, personas e mapeamento das jornadas AS-IS e microjornadas.",
        },
        right: {
          label: "Definição",
          detail:
            "Lean Inception: dores, necessidades e oportunidades por torre + direcionadores do MVP.",
        },
      },
      {
        title: "Solução",
        left: {
          label: "Ideação",
          detail:
            "Cocriação de fluxos, hipóteses e protótipos navegáveis a partir dos achados.",
        },
        right: {
          label: "Validação",
          detail:
            "Testes com usuários reais — mensagens, usabilidade e tomada de decisão.",
        },
      },
      {
        title: "Evolução",
        left: {
          label: "Melhoria",
          detail: "Priorização impacto × esforço para além do MVP.",
        },
        right: {
          label: "Roadmap",
          detail: "Roadmap evolutivo para entregar e iterar o produto.",
        },
      },
    ] as const,
    discoveryImageAlt:
      "Quadro Miro do discovery: personas entrevistadas, observações transversais e jornadas AS-IS mapeadas com as torres de risco da Petrobras.",
    discoveryImageCaption:
      "Board Miro Petrobras — personas, observações transversais e jornadas AS-IS do discovery.",
    immersionLabel: "Imersão",
    immersionTitle: "a busca por uma referência atravessava várias fontes.",
    immersionTool:
      "Entrevistas em profundidade · Jornadas AS-IS · Microjornadas",
    immersionBody:
      "Nas entrevistas, acompanhamos o caminho entre uma dúvida e a informação usada para tomar uma decisão. Ao decompor as jornadas atuais em microjornadas, vimos quanto trabalho dava reunir dados que já existiam.",
    stats: [
      { v: "30+", l: "Insights iniciais" },
      { v: "39", l: "Jornadas mapeadas" },
      { v: "100+", l: "Oportunidades" },
    ],
    definitionTitle: "o que se repetia e o que era próprio de cada área.",
    painsLabel: "Dores recorrentes",
    painsTool: "Síntese de dores a partir das jornadas AS-IS",
    pains: [
      {
        t: "Busca fragmentada",
        d: "Vasculhar múltiplas bases internas e externas para achar informação crítica",
      },
      {
        t: "Retrabalho histórico",
        d: "Consolidar recomendações e checar histórico com esforço desproporcional",
      },
      {
        t: "Interpretação sem padrão",
        d: "Interpretação variável de auditorias e seguradoras, sem padrão",
      },
      {
        t: "Memória institucional",
        d: "Decisões passadas sem rastro claro do porquê",
      },
      {
        t: "Acesso burocrático",
        d: "Acesso burocrático a normas e documentos com níveis de confidencialidade",
      },
      {
        t: "Cruzamento manual",
        d: "Sem automação no cruzamento de guias técnicos, bases regulatórias e análises de mercado",
      },
      {
        t: "Versionamento opaco",
        d: "Difícil comparar versões de documentos e ver o que mudou",
      },
      {
        t: "Integração quebrada",
        d: "Lacunas de integração com crédito, performance e vendas",
      },
    ],
    opportunitiesLabel: "Oportunidades",
    opportunitiesTool: "Mapa de oportunidades a partir das jornadas AS-IS",
    opportunities: [
      {
        t: "Hub unificado",
        d: "Consulta a inspeções e bases técnicas em um só lugar",
      },
      {
        t: "Leitura de PDFs",
        d: "Interpretação automática e ingestão estruturada de documentos",
      },
      {
        t: "Busca automatizada",
        d: "Automação de busca e cruzamento de conteúdos críticos",
      },
      {
        t: "Contexto de negócio",
        d: "Conectar performance e vendas das bases corporativas ao contexto de risco",
      },
      {
        t: "Memória de decisão",
        d: "Histórico de decisões para recomendações similares",
      },
      {
        t: "Filtros avançados",
        d: "Por risco, torre, severidade, origem e ativo",
      },
      {
        t: "Fluxos conversacionais",
        d: "Investigação guiada por diálogo na jornada de análise",
      },
      {
        t: "Normas centralizadas",
        d: "Acesso a normas técnicas com controle de confidencialidade",
      },
      {
        t: "Diff automático",
        d: "Comparação entre versões e fontes documentais",
      },
      {
        t: "Decisão assistida",
        d: "Relatórios automáticos, avisos de ciclo e apoio por IA",
      },
    ],
    personasLabel: "Definição",
    personasTitle: "quinze perfis, uma preocupação com a confiança.",
    personasTool: "Personas (extraídas das entrevistas reais)",
    personasBody:
      "Construímos 15 personas a partir das entrevistas. Os relatos voltavam ao tempo gasto nas buscas, ao retrabalho de repetir consultas e à confiança na resposta.",
    featuredPersonas: [
      {
        name: "Humberto",
        tower: "RO-BIR · Engenharia",
        quote:
          "Sou usuário básico de IA e conservador: não quero inventar moda, quero padrão. Se a plataforma ler o relatório, me devolver um texto guiado com base nas normas e em casos já aceitos… eu ganho tempo.",
      },
      {
        name: "André",
        tower: "RO-BIR · Early adopter",
        quote:
          "A IA precisa entregar um V0 comprovado — citações em normas técnicas, lições aprendidas e casos similares, separando fato de sugestão.",
      },
      {
        name: "Felipe",
        tower: "Operacional",
        quote:
          "Buscar uma recomendação, cruzar com as normas e consultar o histórico — ativos parecidos já passaram pela mesma situação.",
      },
      {
        name: "Cassiano",
        tower: "Ferramentas",
        quote:
          "O que a gente conseguir automatizar, que a gente consiga gastar menos HH, porque demandas adicionais tão sempre aparecendo.",
      },
      {
        name: "Renan",
        tower: "Projetos · Dados",
        quote:
          "Eu vejo o sucesso quando acontece uma entrega, quando um trabalho que está na minha mão passa pra mão da outra pessoa e anda com aquilo pra frente.",
      },
      {
        name: "Eduardo",
        tower: "Crédito",
        quote:
          "Nosso problema maior é extração de dados de PDFs e pesquisas bibliográficas.",
      },
      {
        name: "Lucas",
        tower: "Crédito",
        quote:
          "Pedir no Teams para o analista de crédito rodar um modelo e já receber o PDF pronto.",
      },
      {
        name: "Cláudia",
        tower: "F&A · Projetos",
        quote:
          "O produto do time é o Mapa de Riscos, não a revisão em si — atrapalha gente chegando sem preparo para discutir risco.",
      },
    ],
    otherPersonasLabel: "Também ouvidos",
    otherPersonas: [
      "Daniel · Projetos",
      "Renan (coord.) · Investimentos",
      "Vanessa · F&A",
      "Alexandre · Estocásticos",
      "Marcus · Estocásticos",
      "Roberta · Crédito",
      "Igor · Crédito",
    ],
    visionLabel: "Lean Inception",
    visionTitle: "uma visão comum para o RiskAI.",
    visionTool: "Canvas Visão do produto",
    visionBody:
      "Nas rodadas de Lean Inception, reunimos os achados das cinco áreas. O canvas de visão nos ajudou a explicitar para quem estávamos desenhando o assistente e qual tarefa ele deveria facilitar primeiro.",
    lean: [
      {
        k: "Para",
        v: "as equipes de gestão de riscos da Petrobras",
      },
      {
        k: "Que",
        v: "precisam acessar informações de risco com agilidade, precisão e consistência",
      },
      {
        k: "É um",
        v: "assistente inteligente de apoio à decisão que centraliza dados, interpreta recomendações e sugere ações",
      },
      {
        k: "Diferente",
        v: "dos processos atuais, distribuídos, manuais e fragmentados",
      },
      {
        k: "Nossa solução",
        v: "oferece uma experiência unificada, conversacional e orientada por evidências",
      },
    ],
    canvasLabel: "Product Canvas",
    canvasTitle: "o escopo do produto em doze blocos.",
    canvasTool: "Product Canvas (12 blocos)",
    canvasName: "RiskAI · Product Canvas",
    canvas: [
      {
        label: "Segmento de usuário",
        body: "Analistas de diferentes áreas de risco da Petrobras.",
      },
      {
        label: "Proposta de valor",
        body: "Assistente que centraliza, interpreta recomendações e sugere ações com evidências.",
      },
      {
        label: "Canais",
        body: "Interface conversacional do RiskAI integrada a sistemas corporativos, normativos, relatórios e bases RAG no desktop.",
      },
      {
        label: "Engajamento",
        body: "Chat inteligente, sugestões proativas e personalização por torre e perfil.",
      },
      {
        label: "Hipóteses arriscadas",
        body: "Confiança nas sugestões da IA; bases atualizadas para RAG; adoção unificada apesar de processos distintos.",
      },
      {
        label: "Formato do experimento",
        body: "Protótipo navegável com fluxos conversacionais simulados e testes qualitativos de usabilidade.",
      },
      {
        label: "Métricas",
        body: "CES de linguagem, clareza e esforço; tempo de resposta; redução de esforço percebido; consistência de interpretação.",
      },
      {
        label: "Critérios de sucesso",
        body: "CES ≥ 4,0 · tarefas completas sem suporte · adoção do assistente nas torres participantes.",
      },
      {
        label: "Problema-chave",
        body: "Informação de risco fragmentada em bases, normas e históricos sem conexão operacional.",
      },
      {
        label: "Solução MVP",
        body: "Consulta conversacional a inspeções, guias técnicos, bases regulatórias e análises de mercado — com síntese.",
      },
      {
        label: "Custos / esforço",
        body: "Orquestração RAG, governança de documentos e alinhamento de processos entre torres.",
      },
      {
        label: "Receita de valor",
        body: "Menos HH em busca manual, decisões mais rápidas e padronização da interpretação de risco.",
      },
    ],
    ideationLabel: "Ideação",
    ideationTitle: "o que acontece por trás de uma consulta.",
    ideationTool: "Cocriação · Blueprint TO-BE do MVP",
    ideationBody:
      "Com as equipes de negócio e tecnologia, desenhamos o service blueprint do MVP. Para cada ação do analista, registramos a resposta que apareceria na tela e o trabalho que o sistema precisaria executar nos bastidores.",
    journeyLane: "Momento",
    userActionLane: "Ações do usuário",
    systemLane: "Frontstage",
    backstageLane: "Backstage",
    blueprintTitle: "service blueprint do MVP",
    blueprintStages: [
      {
        journey: "Login",
        userAction:
          "Usuário acessa a URL do assistente e é redirecionado ao login corporativo.",
        frontstage:
          "A URL leva ao SSO da empresa. A sessão autenticada identifica o usuário.",
        backstage:
          "A sessão permanece válida durante o uso. Inatividade exige novo login.",
        tone: "blue" as const,
      },
      {
        journey: "Solicitação de consulta a relatórios técnicos",
        userAction:
          "Já autenticado, o usuário usa o diálogo para pedir informações sobre uma recomendação.",
        frontstage:
          "O sistema identifica a intenção e confirma o contexto da área.",
        backstage:
          "O orquestrador recebe a requisição e aciona a base de conhecimento adequada.",
        tone: "blue" as const,
      },
      {
        journey: "Caso 1) Consulta a relatórios de inspeção",
        userAction: "Usuário consulta relatórios de inspeção.",
        frontstage:
          "A interface indica que a resposta chegará em instantes. Ao responder, sugere ações relacionadas e oferece confirmação do conteúdo.",
        frontstageSpan: 2,
        backstage:
          "O sistema consulta o data lake e as bases documentais em busca de relatórios de inspeção.",
        tone: "mint" as const,
      },
      {
        journey: "Caso 2) Consulta a guias técnicos e learning sheets",
        userAction:
          "Usuário consulta guias técnicos e learning sheets de referência.",
        frontstage: null,
        backstage:
          "O sistema busca nas bases de guias técnicos e learning sheets indexados.",
        tone: "mint" as const,
      },
      {
        journey: "Caso 3) Consulta a relatórios regulatórios",
        userAction: "Usuário consulta relatórios de órgãos reguladores.",
        frontstage: null,
        backstage:
          "O sistema busca relatórios regulatórios nas bases indexadas.",
        tone: "mint" as const,
      },
      {
        journey: "Caso 4) Consulta a position papers de mercado",
        userAction: "Usuário consulta position papers e análises de mercado.",
        frontstage: null,
        backstage:
          "O sistema busca position papers nas bases de referência.",
        tone: "mint" as const,
      },
      {
        journey: "Busca de informações",
        userAction: "Usuário aguarda o retorno dos resultados.",
        frontstage:
          "O sistema consulta relatórios técnicos, planos de ação e histórico de tratativas.",
        backstage:
          "A busca organiza as referências pela relevância para a pergunta do analista.",
        tone: "lavender" as const,
      },
      {
        journey: "Revisão de diagnóstico",
        userAction:
          "Usuário lê o resumo e pede detalhes adicionais ou uma visão completa.",
        frontstage:
          "O sistema consolida as fontes e apresenta um resumo técnico da recomendação.",
        backstage:
          "O assistente resume o conteúdo e verifica as informações sobre as fontes.",
        tone: "lavender" as const,
      },
    ],
    flowsLabel: "Fluxos conversacionais",
    flowsTitle: "quatro fontes, uma conversa.",
    flowsTool: "Roteiros conversacionais Usuário ↔ Sistema · Protótipo Figma",
    flowsBody:
      "Escrevemos quatro roteiros para o protótipo no Figma. A base consultada mudava, mas o analista podia seguir a mesma sequência para formular a pergunta e ler a resposta.",
    flows: [
      {
        source: "Inspeções",
        q: "Sobre a nova recomendação de inspeção em gestão de mudança, quais ações foram adotadas historicamente?",
      },
      {
        source: "Guias técnicos",
        q: "Mesma cadência, trocando o tema para um fenômeno de corrosão — consultando guias e learning sheets de referência.",
      },
      {
        source: "Regulatório",
        q: "Tema de equipamentos ociosos em linha — consulta a relatórios regulatórios com a mesma lógica de interface e confirmação.",
      },
      {
        source: "Mercado",
        q: "Dúvida sobre revisão de segurança pré-partida — position papers de mercado no mesmo fluxo conversacional.",
      },
    ],
    validationLabel: "Validação",
    validationTitle: "a resposta também precisava inspirar confiança.",
    validationTool: "Testes de usabilidade qualitativos · CES (Customer Effort Score)",
    validationBody:
      "Em cinco entrevistas qualitativas, observamos como os participantes usavam o protótipo. Com o Customer Effort Score (CES), pedimos que avaliassem o esforço em uma escala de 1 a 7.",
    cesAverage: "6,2",
    cesAverageLabel: "CES médio de navegação",
    cesNoteValue: "20+",
    cesNoteLabel: "comentários espontaneamente positivos",
    cesResults: [
      {
        name: "Humberto",
        score: "6,3",
        quote:
          "Foi muito tranquilo, foi uma navegação muito bacana e tô bem contente com as percepções.",
        insight:
          "Adoção ligada a confiança e previsibilidade — transparência e fontes atualizadas são condição, não nice-to-have.",
      },
      {
        name: "Cassiano",
        score: "6,7",
        quote:
          "No geral, minha percepção é muito igual ao ChatGPT… e isso é bom, porque é o que a gente já usa.",
        insight:
          "Navegou com naturalidade; o desafio real está na contextualização inicial, não na usabilidade em si.",
      },
      {
        name: "Lucas",
        score: "7,0",
        quote:
          "É uma forma rápida de obter informações relacionadas às inspeções de seguro.",
        insight:
          "Postura exploratória validou o modelo conversacional para perfis digitais, sem fricções relevantes.",
      },
      {
        name: "Felipe",
        score: "6,8",
        quote:
          "É intuitivo — vocês estão com uma solução que é bem intuitiva.",
        insight:
          "Leu status e relações entre dados com facilidade — ajustes finos de clareza visual restantes.",
      },
      {
        name: "Daniel",
        score: "4,0",
        quote: "Não vejo dificuldades de usar a interface.",
        insight:
          "Sem compreensão rápida do “o que é / para que serve”, a navegação trava — reforçar onboarding conceitual.",
      },
    ],
    validationInsight:
      "A nota de esforço contava parte da história. Nas conversas, apareceram dúvidas sobre os conceitos usados, o caminho a seguir e a origem da informação. Esses pontos orientaram os ajustes propostos para o assistente.",
    roadmapLabel: "Roadmap do MVP",
    roadmapTitle: "Sete ondas até a visão futura",
    roadmapTool: "Sequenciador de funcionalidades",
    roadmapBody:
      "80 funcionalidades previstas → 21 épicos priorizados → roadmap contínuo com 60+ épicos. Sequenciamento em sete ondas:",
    waves: [
      {
        n: "Onda 1",
        title: "Operacional · Chat + RAG",
        items: [
          "Caixa de diálogo em linguagem natural",
          "Consulta a inspeções",
          "Guias técnicos e learning sheets",
        ],
      },
      {
        n: "Onda 2",
        title: "MVP completo",
        items: [
          "Consulta a bases regulatórias",
          "Position papers de mercado",
        ],
        milestone: "MVP",
      },
      {
        n: "Onda 3",
        title: "Projetos & Crédito",
        items: [
          "Dúvidas sobre análise de fase de projeto",
          "Busca de crédito e performance",
          "Consulta a dados de vendas",
        ],
      },
      {
        n: "Onda 4",
        title: "Expansão da torre de risco",
        items: [
          "Cronogramas de revisão",
          "Produtos de risco e gestão empresarial",
          "Acesso a sistemas de governança",
        ],
        milestone: "INCREMENTO",
      },
      {
        n: "Onda 5",
        title: "Fundamentos & Estocásticos",
        items: [
          "Controle por confidencialidade",
          "Consulta a normas técnicas",
          "Upload de PDFs",
        ],
      },
      {
        n: "Onda 6",
        title: "Escalabilidade",
        items: [
          "Filtros de bases",
          "Compartilhamento de análises",
          "Crédito em bases corporativas",
        ],
        milestone: "ESCALA",
      },
      {
        n: "Onda 7",
        title: "Visão futura",
        items: [
          "Notícias pré-cadastradas",
          "Risco de crédito",
          "Citações para comprovar respostas",
        ],
        milestone: "FUTURO",
      },
    ],
    phasesLabel: "Melhoria contínua",
    phasesTitle: "as próximas entregas em três fases.",
    phasesTool: "Roadmap de produto (Quick Wins → Consolidação → Diferenciação)",
    phases: [
      {
        n: "Fase 01",
        title: "Execução rápida · Quick Wins",
        goal: "Entregar valor imediato com baixo esforço e alto impacto.",
        items: [
          "Prompt em linguagem natural",
          "Consulta a crédito em bases corporativas",
          "Processamento de documentos",
          "Sugestão de planos de resposta",
          "Citações corroborando respostas",
          "Upload e comparação de PDFs",
          "Filtros e alertas automáticos",
          "Histórico de tratativas",
          "Interfaces por fonte de conhecimento",
          "Relatórios PDF e versionamento",
        ],
      },
      {
        n: "Fase 02",
        title: "Consolidação de jornada e retenção",
        goal: "Ampliar funcionalidade e integração da experiência entre torres.",
        items: [
          "Verificação por nível de projeto/ação/risco",
          "Acesso para revisores",
          "Listas iniciais de risco com severidade",
          "Busca de notícias e padrões",
          "Matriz empresarial e cenários",
          "Edição em transações corporativas",
          "Classificação Mapa / Valuation",
          "Exportação PPT + tornado charts",
        ],
      },
      {
        n: "Fase 03",
        title: "Diferenciação e personalização avançada",
        goal: "Experiência de alto valor, inteligente e personalizada.",
        items: [
          "Agente com deadlines e cronograma",
          "Risco similar entre bases diversas",
          "Alertas de maturidade e tempestividade",
          "Sugestões a partir de histórico de projetos",
          "Assistente de revisão anual autônomo",
        ],
      },
    ],
    closeLabel: "Fechando o ciclo",
    closeTool: "Síntese do ciclo Discovery → Validação → Roadmap",
    closeQuote:
      "A tecnologia só ajuda de verdade quando resolve a dor de quem está no dia a dia — seja o Humberto que só confia no que já é padrão, seja o Eduardo que só quer parar de brigar com PDFs.",
    closeBody:
      "Foi o percurso de uma consulta, da dúvida inicial à conferência da fonte, que me ajudou a ligar o trabalho de pesquisa às decisões sobre o assistente.",
  },
  en: {
    challengeLabel: "The challenge",
    challengeTitle: "five teams, five approaches to risk.",
    challengeTool: "Briefing + business-driver alignment",
    toolLabel: "Tool",
    challengeBody:
      "At Petrobras, an assessment could depend on a standard, an inspection or an insurer’s recommendation. Some decisions lived in the memories of specialists who had handled similar cases.",
    challengeInvite:
      "I started by tracing how each team found those references and where an AI assistant could help.",
    motivatorsLabel: "Drivers",
    motivators: [
      {
        t: "Agility",
        d: "Less time on manual searches; more time interpreting what actually matters.",
      },
      {
        t: "Standardization",
        d: "Unify methodologies and interpretations across towers that spoke slightly different languages.",
      },
      {
        t: "Experience",
        d: "Evolve teams’ day-to-day into something modern, intuitive and able to support complex decisions.",
      },
    ],
    discoveryLabel: "Discovery",
    discoveryTitle: "from analysts’ daily work to a first prototype.",
    discoveryTool: "Discovery roadmap (Immersion → Continuous improvement)",
    discoveryBody:
      "We organized discovery into five stages using the triple diamond. The Miro board brings together the interviews and maps we used to compare daily routines before setting the scope of RiskAI.",
    discoveryMilestones: [
      {
        label: "Brief",
        detail: "Align on project vision and scope with the towers.",
      },
      {
        label: "Hypoth",
        detail: "Document the value and measure of solving the pain.",
      },
      {
        label: "P.O.C.",
        detail: "Go / no-go / refactor decision from test results.",
      },
      {
        label: "Review",
        detail: "Go / no-go / refactor decision on the evolutionary roadmap.",
      },
    ] as const,
    discoveryPhases: [
      {
        title: "Problem",
        left: {
          label: "Immersion",
          detail:
            "Tower interviews, personas and AS-IS journeys plus individual micro-journeys.",
        },
        right: {
          label: "Definition",
          detail:
            "Lean Inception: pains, needs and opportunities per tower + MVP drivers.",
        },
      },
      {
        title: "Solution",
        left: {
          label: "Ideation",
          detail:
            "Co-creation of flows, hypotheses and navigable prototypes from the findings.",
        },
        right: {
          label: "Validation",
          detail:
            "Tests with real users — messaging, usability and decision-making.",
        },
      },
      {
        title: "Evolution",
        left: {
          label: "Improve",
          detail: "Impact × effort prioritization beyond the MVP.",
        },
        right: {
          label: "Roadmap",
          detail: "Evolutionary roadmap to deliver and iterate the product.",
        },
      },
    ] as const,
    discoveryImageAlt:
      "Miro discovery board: interviewed personas, cross-cutting observations and AS-IS journeys mapped with Petrobras risk towers.",
    discoveryImageCaption:
      "Petrobras Miro board — personas, cross-cutting observations and AS-IS journeys from discovery.",
    immersionLabel: "Immersion",
    immersionTitle: "one search could span several sources.",
    immersionTool: "In-depth interviews · AS-IS journeys · Micro-journeys",
    immersionBody:
      "In interviews, we traced the path from an initial question to the evidence behind a decision. Breaking each journey into smaller tasks revealed how much effort went into connecting existing information.",
    stats: [
      { v: "30+", l: "Initial insights" },
      { v: "39", l: "Journeys mapped" },
      { v: "100+", l: "Opportunities" },
    ],
    definitionTitle: "shared problems and local needs.",
    painsLabel: "Recurring pains",
    painsTool: "Pain synthesis from the AS-IS journeys",
    pains: [
      {
        t: "Fragmented search",
        d: "Digging through multiple internal and external bases for critical information",
      },
      {
        t: "History rework",
        d: "Consolidating recommendations and checking history at disproportionate cost",
      },
      {
        t: "Uneven interpretation",
        d: "Variable interpretation of audits and insurers, without a shared standard",
      },
      {
        t: "Lost rationale",
        d: "Past decisions without a clear trail of why",
      },
      {
        t: "Bureaucratic access",
        d: "Bureaucratic access to standards and documents with confidentiality levels",
      },
      {
        t: "Manual cross-check",
        d: "No automation crossing technical guides, regulatory bases and market analyses",
      },
      {
        t: "Opaque versioning",
        d: "Hard to compare document versions and see what changed",
      },
      {
        t: "Broken integration",
        d: "Gaps integrating credit, performance and sales data",
      },
    ],
    opportunitiesLabel: "Opportunities",
    opportunitiesTool: "Opportunity map from AS-IS journeys",
    opportunities: [
      {
        t: "Unified hub",
        d: "Inspections and technical bases in one place",
      },
      {
        t: "PDF reading",
        d: "Automatic interpretation and structured document ingestion",
      },
      {
        t: "Automated search",
        d: "Automated search and cross-referencing of critical content",
      },
      {
        t: "Business context",
        d: "Connect performance and sales from corporate bases to risk context",
      },
      {
        t: "Decision memory",
        d: "Decision history for similar recommendations",
      },
      {
        t: "Advanced filters",
        d: "By risk, tower, severity, source and asset",
      },
      {
        t: "Conversational flows",
        d: "Dialogue-guided investigation inside the analysis journey",
      },
      {
        t: "Centralized standards",
        d: "Technical standards access with confidentiality controls",
      },
      {
        t: "Automatic diff",
        d: "Version comparison across document sources",
      },
      {
        t: "Assisted decisions",
        d: "Automatic reports, cycle alerts and AI support",
      },
    ],
    personasLabel: "Definition",
    personasTitle: "fifteen profiles with a shared concern about trust.",
    personasTool: "Personas (extracted from real interviews)",
    personasBody:
      "We built 15 personas from interviews. Three themes kept coming up across profiles. People spent time searching, repeated earlier work and needed a way to trust the answer.",
    featuredPersonas: [
      {
        name: "Humberto",
        tower: "RO-BIR · Engineering",
        quote:
          "I’m a basic AI user and conservative: I don’t want fashion, I want a standard. If the platform reads the report and returns guided text based on norms and accepted cases… I save time.",
      },
      {
        name: "André",
        tower: "RO-BIR · Early adopter",
        quote:
          "AI needs to deliver a proven V0 — citations in technical standards, lessons learned and similar cases, separating fact from suggestion.",
      },
      {
        name: "Felipe",
        tower: "Operational",
        quote:
          "Find a recommendation, cross it with the standards and check history — similar assets already went through the same situation.",
      },
      {
        name: "Cassiano",
        tower: "Tools",
        quote:
          "Whatever we can automate so we spend less person-hours — because additional demands keep showing up.",
      },
      {
        name: "Renan",
        tower: "Projects · Data",
        quote:
          "I see success when a delivery happens — when work leaves my hands and moves forward in someone else’s.",
      },
      {
        name: "Eduardo",
        tower: "Credit",
        quote:
          "Our biggest problem is extracting data from PDFs and bibliographic research.",
      },
      {
        name: "Lucas",
        tower: "Credit",
        quote:
          "Ask on Teams for the credit analyst to run a model and already receive the finished PDF.",
      },
      {
        name: "Cláudia",
        tower: "F&A · Projects",
        quote:
          "The team’s product is the Risk Map, not the review itself — people arriving unprepared to discuss risk gets in the way.",
      },
    ],
    otherPersonasLabel: "Also interviewed",
    otherPersonas: [
      "Daniel · Projects",
      "Renan (coord.) · Investments",
      "Vanessa · F&A",
      "Alexandre · Stochastic",
      "Marcus · Stochastic",
      "Roberta · Credit",
      "Igor · Credit",
    ],
    visionLabel: "Lean Inception",
    visionTitle: "a shared direction for RiskAI.",
    visionTool: "Product Vision Canvas",
    visionBody:
      "During Lean Inception sessions we brought together findings from all five teams. The vision canvas helped us agree on who the assistant would serve and which task it should support first.",
    lean: [
      {
        k: "For",
        v: "Petrobras risk management teams",
      },
      {
        k: "Who",
        v: "need to access risk information with agility, precision and consistency",
      },
      {
        k: "It is",
        v: "an intelligent decision-support assistant that centralizes data, interprets recommendations and suggests actions",
      },
      {
        k: "Unlike",
        v: "today’s distributed, manual and fragmented processes",
      },
      {
        k: "Our solution",
        v: "offers a unified, conversational, evidence-oriented experience",
      },
    ],
    canvasLabel: "Product Canvas",
    canvasTitle: "the scope in twelve blocks.",
    canvasTool: "Product Canvas (12 blocks)",
    canvasName: "RiskAI · Product Canvas",
    canvas: [
      {
        label: "User segment",
        body: "Analysts from different risk teams at Petrobras.",
      },
      {
        label: "Value proposition",
        body: "An assistant that centralizes, interprets recommendations and suggests evidence-based actions.",
      },
      {
        label: "Channels",
        body: "RiskAI conversational UI integrated with corporate systems, standards, reports and RAG bases on the desktop.",
      },
      {
        label: "Engagement",
        body: "Smart chat, proactive suggestions and personalization by tower and profile.",
      },
      {
        label: "Risky assumptions",
        body: "Trust in AI suggestions; up-to-date bases for RAG; unified adoption despite process differences.",
      },
      {
        label: "Experiment format",
        body: "Navigable prototype with simulated conversational flows and qualitative usability tests.",
      },
      {
        label: "Metrics",
        body: "CES for language, clarity and effort; response time; perceived effort reduction; interpretation consistency.",
      },
      {
        label: "Success criteria",
        body: "CES ≥ 4.0 · tasks completed without support · assistant adoption in participating towers.",
      },
      {
        label: "Core problem",
        body: "Risk information fragmented across bases, standards and histories with no operational connection.",
      },
      {
        label: "MVP solution",
        body: "Conversational query across inspections, technical guides, regulatory bases and market analyses — with synthesis.",
      },
      {
        label: "Cost / effort",
        body: "RAG orchestration, document governance and process alignment across towers.",
      },
      {
        label: "Value return",
        body: "Fewer person-hours on manual search, faster decisions and standardized risk interpretation.",
      },
    ],
    ideationLabel: "Ideation",
    ideationTitle: "behind a query.",
    ideationTool: "Co-creation · MVP TO-BE Blueprint",
    ideationBody:
      "Business and engineering teams joined us to map the MVP in a service blueprint. For each analyst action, we described the visible response and the work the system would do behind the scenes.",
    journeyLane: "Moment",
    userActionLane: "User actions",
    systemLane: "Frontstage",
    backstageLane: "Backstage",
    blueprintTitle: "MVP service blueprint",
    blueprintStages: [
      {
        journey: "Login",
        userAction:
          "User opens the assistant URL and is redirected to corporate login.",
        frontstage:
          "The URL leads to the company SSO. An authenticated session identifies the user.",
        backstage:
          "The session stays valid during use. Inactivity requires a new login.",
        tone: "blue" as const,
      },
      {
        journey: "Request to consult technical reports",
        userAction:
          "Once authenticated, the user uses the dialog to ask about a recommendation.",
        frontstage:
          "The system identifies intent and confirms the area context.",
        backstage:
          "The orchestrator receives the request and triggers the right knowledge base.",
        tone: "blue" as const,
      },
      {
        journey: "Case 1) Consult inspection reports",
        userAction: "User consults inspection reports.",
        frontstage:
          "The interface shows the answer will arrive shortly. When responding, it suggests related actions and offers content confirmation.",
        frontstageSpan: 2,
        backstage:
          "The system queries the data lake and document bases for inspection reports.",
        tone: "mint" as const,
      },
      {
        journey: "Case 2) Consult technical guides and learning sheets",
        userAction:
          "User consults technical guides and reference learning sheets.",
        frontstage: null,
        backstage:
          "The system searches indexed technical guides and learning sheets.",
        tone: "mint" as const,
      },
      {
        journey: "Case 3) Consult regulatory reports",
        userAction: "User consults reports from regulatory bodies.",
        frontstage: null,
        backstage:
          "The system searches regulatory reports in the indexed bases.",
        tone: "mint" as const,
      },
      {
        journey: "Case 4) Consult market position papers",
        userAction: "User consults position papers and market analyses.",
        frontstage: null,
        backstage:
          "The system searches position papers in the reference bases.",
        tone: "mint" as const,
      },
      {
        journey: "Information search",
        userAction: "User waits for the results to return.",
        frontstage:
          "The system consults technical reports, action plans and treatment history.",
        backstage:
          "The search ranks references by relevance to the analyst’s question.",
        tone: "lavender" as const,
      },
      {
        journey: "Diagnosis review",
        userAction:
          "User reads the summary and asks for extra detail or a full view.",
        frontstage:
          "The system consolidates sources and presents a technical summary of the recommendation.",
        backstage:
          "The assistant summarizes the content and checks source information.",
        tone: "lavender" as const,
      },
    ],
    flowsLabel: "Conversational flows",
    flowsTitle: "four sources, one conversation.",
    flowsTool: "User ↔ System conversational scripts · Figma prototype",
    flowsBody:
      "We wrote four scripts for the Figma prototype. The source changed while analysts followed the same steps to ask a question and read the answer.",
    flows: [
      {
        source: "Inspections",
        q: "About the new inspection recommendation on change management, what actions were historically taken?",
      },
      {
        source: "Technical guides",
        q: "Same cadence, swapping the topic to a corrosion phenomenon — consulting reference guides and learning sheets.",
      },
      {
        source: "Regulatory",
        q: "Idle line equipment topic — regulatory reports behind the same interface logic and confirmation.",
      },
      {
        source: "Market",
        q: "Question about pre-startup safety review — market position papers behind the same conversational flow.",
      },
    ],
    validationLabel: "Validation",
    validationTitle: "the answer had to earn trust.",
    validationTool: "Qualitative usability tests · CES (Customer Effort Score)",
    validationBody:
      "In five qualitative interviews we observed how participants used the prototype. We also asked them to rate effort on a seven-point Customer Effort Score scale.",
    cesAverage: "6.2",
    cesAverageLabel: "Average navigation CES",
    cesNoteValue: "20+",
    cesNoteLabel: "spontaneously positive comments",
    cesResults: [
      {
        name: "Humberto",
        score: "6.3",
        quote:
          "It was very smooth — really nice navigation and I’m happy with the perceptions.",
        insight:
          "Adoption tied to trust and predictability — transparency and updated sources are a condition, not a nice-to-have.",
      },
      {
        name: "Cassiano",
        score: "6.7",
        quote:
          "Overall my perception is a lot like ChatGPT… and that’s good, because it’s what we already use.",
        insight:
          "Navigated naturally; the real challenge is initial contextualization, not usability itself.",
      },
      {
        name: "Lucas",
        score: "7.0",
        quote:
          "It’s a fast way to get information related to insurance inspections.",
        insight:
          "Exploratory stance validated the conversational model for digital profiles, with no major friction.",
      },
      {
        name: "Felipe",
        score: "6.8",
        quote:
          "It’s intuitive — you have a solution that’s really intuitive.",
        insight:
          "Read status and data relationships easily — only fine visual clarity tweaks left.",
      },
      {
        name: "Daniel",
        score: "4.0",
        quote: "I don’t see difficulties using the interface.",
        insight:
          "Without a quick grasp of “what it is / what it’s for”, navigation stalls — strengthen conceptual onboarding.",
      },
    ],
    validationInsight:
      "The effort score told part of the story. Participants also had questions about terminology, where to go next and where the information came from. Those concerns shaped our proposed refinements.",
    roadmapLabel: "MVP roadmap",
    roadmapTitle: "Seven waves to the future vision",
    roadmapTool: "Feature sequencer",
    roadmapBody:
      "80 planned features → 21 prioritized epics → continuous roadmap with 60+ epics. Sequencing across seven waves:",
    waves: [
      {
        n: "Wave 1",
        title: "Operational · Chat + RAG",
        items: [
          "Natural-language dialog box",
          "Inspection report queries",
          "Technical guides and learning sheets",
        ],
      },
      {
        n: "Wave 2",
        title: "Full MVP",
        items: [
          "Regulatory base queries",
          "Market position papers",
        ],
        milestone: "MVP",
      },
      {
        n: "Wave 3",
        title: "Projects & Credit",
        items: [
          "Project-phase analysis questions",
          "Credit and performance lookup",
          "Sales data queries",
        ],
      },
      {
        n: "Wave 4",
        title: "Risk-tower expansion",
        items: [
          "Review schedules",
          "Risk and enterprise-management products",
          "Governance system access",
        ],
        milestone: "INCREMENT",
      },
      {
        n: "Wave 5",
        title: "Foundations & Stochastic",
        items: [
          "Confidentiality controls",
          "Technical standards lookup",
          "PDF upload",
        ],
      },
      {
        n: "Wave 6",
        title: "Scalability",
        items: [
          "Database filters",
          "Analysis sharing",
          "Credit in corporate bases",
        ],
        milestone: "SCALE",
      },
      {
        n: "Wave 7",
        title: "Future vision",
        items: [
          "Pre-registered news",
          "Credit risk",
          "Citations to prove answers",
        ],
        milestone: "FUTURE",
      },
    ],
    phasesLabel: "Continuous improvement",
    phasesTitle: "the next releases in three phases.",
    phasesTool: "Product roadmap (Quick Wins → Consolidation → Differentiation)",
    phases: [
      {
        n: "Phase 01",
        title: "Quick wins",
        goal: "Deliver immediate value with low effort and high impact.",
        items: [
          "Natural-language prompt",
          "Credit query in corporate bases",
          "Document processing",
          "Response-plan suggestions",
          "Citations backing answers",
          "PDF upload and comparison",
          "Filters and automatic alerts",
          "Treatment history",
          "Interfaces by knowledge source",
          "PDF reports and versioning",
        ],
      },
      {
        n: "Phase 02",
        title: "Journey consolidation & retention",
        goal: "Expand functionality and experience integration across towers.",
        items: [
          "Checks by project/action/risk level",
          "Access for reviewers",
          "Initial risk lists with severity",
          "News search and patterns",
          "Enterprise matrix and scenarios",
          "Edits in corporate transactions",
          "Map / Valuation classification",
          "PPT export + tornado charts",
        ],
      },
      {
        n: "Phase 03",
        title: "Differentiation & advanced personalization",
        goal: "A high-value, intelligent and personalized experience.",
        items: [
          "Agent with deadlines and schedule",
          "Similar risk across diverse bases",
          "Maturity and timeliness alerts",
          "Suggestions from project history",
          "Autonomous annual-review assistant",
        ],
      },
    ],
    closeLabel: "Closing the loop",
    closeTool: "Synthesis of the Discovery → Validation → Roadmap cycle",
    closeQuote:
      "Technology only truly helps when it solves the pain of people in the day-to-day — whether Humberto, who only trusts what’s already standard, or Eduardo, who just wants to stop fighting PDFs.",
    closeBody:
      "Following a query from the first question to the source check helped me connect the research to specific decisions about the assistant.",
  },
} as const;

const HAND_TITLE_STYLE = {
  margin: 0,
  fontFamily: "var(--v2-font-hand), var(--v2-font-body)",
  fontWeight: 600,
  fontSize: "clamp(1.35rem, 3.5vw, 1.85rem)",
  lineHeight: 1.15,
  color: "var(--v2-ink)",
} as const;

function HandwritingTitle({ children }: { children: string }) {
  return <h3 style={HAND_TITLE_STYLE}>{children}</h3>;
}

function ToolCaption({ label, tool }: { label: string; tool: string }) {
  return (
    <p className="mb-4 text-sm text-neutral-600" style={{ marginTop: "0.35rem" }}>
      <span className="eyebrow mr-2 text-neutral-500">{label}</span>
      {tool}
    </p>
  );
}

// Group the AS-IS findings by activity across both translations.
const riskMoments = [
  {pt: "Busca e acesso",en: "Search and access",pains: [0,4],opportunities: [0,5,7]},
  {pt: "Interpretação",en: "Interpretation",pains: [2],opportunities: [1,6]},
  {pt: "Comparação",en: "Comparison",pains: [5,6],opportunities: [2,8]},
  {pt: "Integração",en: "Integration",pains: [7],opportunities: [3]},
  {pt: "Decisão",en: "Decision",pains: [1,3],opportunities: [4,9]},
] as const;

export function RiskaiPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const copy = pageCopy[locale];
  const config = resolveCaseStudyConfig(
    "gerenciador-de-riscos-com-ai",
    locale,
    content.projects,
  );

  return (
    <CaseStudyLayout config={config}>
      <CaseBlockSection
        number="01"
        label={copy.challengeLabel}
        title={copy.challengeTitle}
        tool={copy.challengeTool}
        toolLabel={copy.toolLabel}
      >
        <p className="max-w-3xl body-md">{copy.challengeBody}</p>
        <p className="mt-4 max-w-3xl body-md font-medium text-neutral-950">
          {copy.challengeInvite}
        </p>
        <p className="eyebrow mt-10">{copy.motivatorsLabel}</p>
        <div className="mt-4 grid gap-6 md:grid-cols-3 md:gap-8">
          {copy.motivators.map((item) => (
            <div key={item.t}>
              <HandwritingTitle>{item.t}</HandwritingTitle>
              <p className="body-md" style={{ margin: "0.75rem 0 0" }}>
                {item.d}
              </p>
            </div>
          ))}
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="02"
        label={copy.discoveryLabel}
        title={copy.discoveryTitle}
        tool={copy.discoveryTool}
        toolLabel={copy.toolLabel}
      >
        <p className="max-w-3xl body-md">{copy.discoveryBody}</p>
        <div className="mt-8">
          <TripleDiamond
            phases={copy.discoveryPhases}
            milestones={copy.discoveryMilestones}
          />
        </div>
        <figure className="mt-10">
          <div className="discovery-miro">
            <CaseImage
              src="/images/gerenciador-riscos-discovery-miro.png"
              alt={copy.discoveryImageAlt}
              priority
            />
            <div className="discovery-miro__presence" aria-hidden="true">
              {copy.featuredPersonas.map((persona, index) => (
                <MiroUserChip
                  key={persona.name}
                  name={persona.name}
                  index={index}
                  slots={MIRO_DISCOVERY_SLOTS}
                />
              ))}
            </div>
          </div>
          <figcaption className="mt-3 text-sm text-neutral-500 text-pretty">
            {copy.discoveryImageCaption}
          </figcaption>
        </figure>
      </CaseBlockSection>

      <CaseBlockSection
        number="03"
        label={copy.immersionLabel}
        title={copy.immersionTitle}
        tool={copy.immersionTool}
        toolLabel={copy.toolLabel}
      >
        <p className="max-w-3xl body-md">{copy.immersionBody}</p>
        <div
          className="mt-8 flex flex-wrap gap-6 md:gap-10"
          style={{
            paddingTop: "1.25rem",
            borderTop:
              "1px solid color-mix(in srgb, var(--v2-ink) 16%, transparent)",
          }}
        >
          {copy.stats.map((stat) => (
            <div key={stat.l} style={{ minWidth: "9rem" }}>
              <div
                style={{
                  ...HAND_TITLE_STYLE,
                  fontSize: "clamp(1.75rem, 4vw, 2.25rem)",
                  lineHeight: 1,
                }}
              >
                {stat.v}
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  opacity: 0.55,
                }}
              >
                {stat.l}
              </div>
            </div>
          ))}
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="04"
        label={copy.personasLabel}
        title={copy.definitionTitle}
        toolLabel={copy.toolLabel}
      >
        <BlueprintCarouselScroll className="risk-timeline">
          <div className="risk-track">
            {riskMoments.map((stage, i) => (
              <div className="risk-stage" key={stage.pt}>
                <div className="risk-pains">
                  <strong>{copy.painsLabel}</strong>
                  {stage.pains.map(k => (
                    <p key={k}><b>{copy.pains[k].t}</b>{copy.pains[k].d}</p>
                  ))}
                </div>
                <h3 className="risk-axis"><span>0{i + 1}</span>{stage[locale]}</h3>
                <div className="risk-gains">
                  <strong>{copy.opportunitiesLabel}</strong>
                  {stage.opportunities.map(k => (
                    <p key={k}><b>{copy.opportunities[k].t}</b>{copy.opportunities[k].d}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </BlueprintCarouselScroll>
        <ToolCaption label={copy.toolLabel} tool={copy.painsTool + " / " + copy.opportunitiesTool} />
      </CaseBlockSection>

      <CaseBlockSection
        number="05"
        label={copy.personasLabel}
        title={copy.personasTitle}
        tool={copy.personasTool}
        toolLabel={copy.toolLabel}
      >
        <p className="max-w-3xl body-md">{copy.personasBody}</p>
        <div className="mt-8">
          <PersonaScratchGrid personas={copy.featuredPersonas} />
        </div>
        <p className="v2-case-hand-title" style={{ marginTop: "2.5rem" }}>
          {copy.otherPersonasLabel}
        </p>
        <div className="v2-case-about__tags" style={{ marginTop: "0.85rem" }}>
          {copy.otherPersonas.map((name) => (
            <span key={name} className="v2-case-about__tag">
              {name}
            </span>
          ))}
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="06"
        label={copy.visionLabel}
        title={copy.visionTitle.replace("\n", " ")}
        tool={copy.visionTool}
        toolLabel={copy.toolLabel}
      >
        <p className="max-w-3xl body-md">{copy.visionBody}</p>
        <div className="v2-case-lean mt-8 flex flex-col gap-5 text-left">
          {copy.lean.map((row) => (
            <p key={row.k} className="v2-case-lean__row">
              <span className="v2-case-lean__key">{row.k}</span>{" "}
              <span className="v2-case-lean__value">{row.v}</span>
            </p>
          ))}
        </div>
        <hr className="v2-case-scratch-divider" aria-hidden="true" />
        <div>
          <h3 className="v2-case-hand-title">{copy.roadmapTitle}</h3>
          <ToolCaption label={copy.toolLabel} tool={copy.roadmapTool} />
          <p className="mb-8 max-w-3xl body-md">{copy.roadmapBody}</p>
          <FeatureSequencer waves={copy.waves} />
        </div>
        <hr className="v2-case-scratch-divider" aria-hidden="true" />
        <div>
          <h3 className="v2-case-hand-title">{copy.canvasTitle}</h3>
          <ToolCaption label={copy.toolLabel} tool={copy.canvasTool} />
          <ProductCanvas
            title={copy.canvasName}
            blocks={copy.canvas}
            navigators={copy.featuredPersonas.map((persona) => persona.name)}
          />
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="07"
        label={copy.ideationLabel}
        title={copy.ideationTitle}
        tool={copy.ideationTool}
        toolLabel={copy.toolLabel}
      >
        <p className="max-w-3xl body-md">{copy.ideationBody}</p>
        <div className="mt-10">
          <ServiceBlueprint
            title={copy.blueprintTitle}
            navigators={copy.featuredPersonas
              .slice(0, 5)
              .map((persona) => persona.name)}
            journeyLane={copy.journeyLane}
            userActionLane={copy.userActionLane}
            frontstageLane={copy.systemLane}
            backstageLane={copy.backstageLane}
            stages={copy.blueprintStages}
          />
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="08"
        label={copy.flowsLabel}
        title={copy.flowsTitle}
        tool={copy.flowsTool}
        toolLabel={copy.toolLabel}
      >
        <p className="max-w-3xl body-md">{copy.flowsBody}</p>
        <div className="mt-8">
          <ScratchColumns
            columns={4}
            items={copy.flows.map((flow) => ({
              t: flow.source,
              d: `“${flow.q}”`,
            }))}
          />
        </div>
      </CaseBlockSection>

      <CaseBlockSection
        number="09"
        label={copy.validationLabel}
        title={copy.validationTitle}
        tool={copy.validationTool}
        toolLabel={copy.toolLabel}
      >
        <p className="max-w-3xl body-md">{copy.validationBody}</p>
        <div className="validation-stats mt-8">
          <div className="validation-stats__item">
            <p className="validation-stats__value">{copy.cesAverage}</p>
            <p className="validation-stats__label">{copy.cesAverageLabel}</p>
          </div>
          <div className="validation-stats__item">
            <p className="validation-stats__value">{copy.cesNoteValue}</p>
            <p className="validation-stats__label">{copy.cesNoteLabel}</p>
          </div>
        </div>
        <div className="validation-persona-grid mt-8">
          {copy.cesResults.map((result) => (
            <ValidationPersonaCard
              key={result.name}
              name={result.name}
              score={result.score}
              quote={result.quote}
              insight={result.insight}
            />
          ))}
        </div>
        <p className="mt-10 max-w-3xl body-md font-medium text-neutral-950">
          {copy.validationInsight}
        </p>
      </CaseBlockSection>

      <CaseBlockSection
        number="10"
        label={copy.phasesLabel}
        title={copy.phasesTitle}
        tool={copy.phasesTool}
        toolLabel={copy.toolLabel}
      >
        <PhaseRoadmap phases={copy.phases} />
      </CaseBlockSection>

      <CaseQuote
        label={copy.closeLabel}
        quote={<RiskMark closing text={copy.closeQuote} phrase={locale === "en" ? "solves the pain of people in the day-to-day" : "resolve a dor de quem está no dia a dia"} />}
        maxWidth="max-w-3xl"
        showSticker
      >
        <p><RiskMark closing text={copy.closeBody} phrase={locale === "en" ? "from the first question to the source check" : "da dúvida inicial à conferência da fonte"} /></p>
      </CaseQuote>
    </CaseStudyLayout>
  );
}
