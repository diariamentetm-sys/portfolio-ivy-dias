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
    challengeTitle: "Cinco torres, um processo fragmentado",
    challengeTool: "Briefing + alinhamento de motivadores do negócio",
    toolLabel: "Ferramenta",
    challengeBody:
      "A Petrobras gerencia riscos em cinco frentes — GIR, Projetos, Estocásticos, Operacional e Crédito — e cada torre havia desenvolvido seu próprio jeito de lidar com normas, inspeções, recomendações de seguradoras e históricos de decisão. O trabalho era tecnicamente sólido, mas operacionalmente fragmentado: informação espalhada, retrabalho constante e decisões que dependiam demais da memória de especialistas.",
    challengeInvite:
      "O convite: transformar a gestão de riscos em um processo mais ágil, integrado e inteligente — com experiência unificada para decidir com velocidade e consistência.",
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
    discoveryTitle: "Triplo diamante, cinco movimentos",
    discoveryTool: "Roteiro de Discovery (Imersão → Melhoria Contínua)",
    discoveryBody:
      "Para chegar lá, estruturamos o discovery no modelo de triplo diamante — da escuta profunda ao roadmap evolutivo, com gates de decisão entre cada fase.",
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
    immersionTitle: "Ouvindo as cinco torres",
    immersionTool:
      "Entrevistas em profundidade · Jornadas AS-IS · Microjornadas",
    immersionBody:
      "Campo com GIR, Projetos, Estocásticos, Operacional e Crédito gerou um volume que confirmou a hipótese: o problema não era falta de dado — era falta de conexão entre eles.",
    stats: [
      { v: "30+", l: "Insights iniciais" },
      { v: "39", l: "Jornadas mapeadas" },
      { v: "100+", l: "Oportunidades" },
    ],
    definitionTitle: "Dores e oportunidades por torre",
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
    personasTitle: "Quinze pessoas, uma dor comum",
    personasTool: "Personas (extraídas das entrevistas reais)",
    personasBody:
      "Construímos 15 personas a partir de entrevistas reais. Em contextos diferentes, as frustrações convergem: confiança, tempo e retrabalho.",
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
    visionTitle: "O que estávamos construindo,\nem uma frase",
    visionTool: "Canvas Visão do produto",
    visionBody:
      "Realizamos rodadas de Lean Inception para equalizar as informações coletadas em todas as entrevistas, catalogadas nas jornadas AS-IS transversais e nas microjornadas de cada persona. A partir desse material, reunimos as torres para discutir a definição do possível MVP — calls que reuniram os profissionais de cada torre, com o objetivo de aproveitar melhor as ideias e levantar cenários. Nesse contexto, também participaram os profissionais responsáveis pela solução técnica, entre eles o cientista de dados especialista em soluções com IA.",
    lean: [
      {
        k: "Para",
        v: "as equipes de gestão de riscos da Petrobras — GIR, Projetos, Estocásticos, Operacional e Crédito",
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
    canvasTitle: "Doze blocos para dar corpo à visão",
    canvasTool: "Product Canvas (12 blocos)",
    canvasName: "RiskAI · Product Canvas",
    canvas: [
      {
        label: "Segmento de usuário",
        body: "Cinco torres de risco: GIR, Projetos, Estocásticos, Operacional e Crédito.",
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
    ideationTitle: "Dos refinamentos técnicos e de negócios ao Blueprint TO-BE",
    ideationTool: "Cocriação · Blueprint TO-BE do MVP",
    ideationBody:
      "Com o entendimento do MVP e de suas funcionalidades, realizamos refinamentos técnicos e de negócios para mapear, em detalhe, o blueprint da primeira onda do projeto.",
    journeyLane: "Momento",
    userActionLane: "Ações do usuário",
    systemLane: "Frontstage",
    backstageLane: "Backstage",
    blueprintTitle: "Blue print to be – fluxo do MVP",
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
          "Pipelines de ingestão acessam um repositório unificado. O motor RAG faz busca semântica e ranqueia por relevância.",
        tone: "lavender" as const,
      },
      {
        journey: "Revisão de diagnóstico",
        userAction:
          "Usuário lê o resumo e pede detalhes adicionais ou uma visão completa.",
        frontstage:
          "O sistema consolida as fontes e apresenta um resumo técnico da recomendação.",
        backstage:
          "NLP extrai e sumariza o conteúdo. Metadados são validados na base de governança.",
        tone: "lavender" as const,
      },
    ],
    flowsLabel: "Fluxos conversacionais",
    flowsTitle: "Mesma cadência, quatro fontes",
    flowsTool: "Roteiros conversacionais Usuário ↔ Sistema · Protótipo Figma",
    flowsBody:
      "Depois do blueprint do MVP, construímos um fluxo conversacional para guiar a experiência do protótipo. Quatro roteiros compartilham a mesma narrativa Usuário ↔ Sistema — só muda a base consultada. O produto não reinventa a interação a cada conhecimento.",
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
    validationTitle: "Testando com quem vive o problema",
    validationTool: "Testes de usabilidade qualitativos · CES (Customer Effort Score)",
    validationBody:
      "Validamos o protótipo funcional do MVP com as personas mapeadas no projeto — cinco entrevistas qualitativas em testes ágeis, no modelo de validação que busca descobrir pelo menos 85% dos problemas críticos. A leitura foi ratificada pela medição de CES (1 a 7).",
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
      "O RiskAI saiu validado em essência. As fricções não estavam no valor da solução, e sim na necessidade de reforçar clareza conceitual, orientação de navegação e transparência da informação para perfis mais conservadores.",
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
    phasesTitle: "Três fases de evolução",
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
      "Do desafio de unificar cinco torres fragmentadas até um roadmap de mais de 60 iniciativas futuras, o RiskAI nasceu da escuta. A validação confirmou a leitura; o roadmap garante que o produto continue evoluindo com a mesma disciplina.",
  },
  en: {
    challengeLabel: "The challenge",
    challengeTitle: "Five towers, one fragmented process",
    challengeTool: "Briefing + business-driver alignment",
    toolLabel: "Tool",
    challengeBody:
      "Petrobras manages risk across five fronts — GIR, Projects, Stochastic, Operational and Credit — and each tower had developed its own way of handling standards, inspections, insurer recommendations and decision history. The work was technically solid but operationally fragmented: scattered information, constant rework and decisions that relied too heavily on a few specialists’ memory.",
    challengeInvite:
      "The brief: turn risk management into a more agile, integrated and intelligent process — with a unified experience to decide faster and more consistently.",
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
    discoveryTitle: "Triple diamond, five moves",
    discoveryTool: "Discovery roadmap (Immersion → Continuous improvement)",
    discoveryBody:
      "We structured discovery on a triple-diamond model — from deep listening to an evolutionary roadmap, with decision gates between each phase.",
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
    immersionTitle: "Listening to the five towers",
    immersionTool: "In-depth interviews · AS-IS journeys · Micro-journeys",
    immersionBody:
      "Fieldwork with GIR, Projects, Stochastic, Operational and Credit produced a volume that confirmed the hypothesis: the problem wasn’t lack of data — it was lack of connection between them.",
    stats: [
      { v: "30+", l: "Initial insights" },
      { v: "39", l: "Journeys mapped" },
      { v: "100+", l: "Opportunities" },
    ],
    definitionTitle: "Pains and opportunities by tower",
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
    personasTitle: "Fifteen people, one shared pain",
    personasTool: "Personas (extracted from real interviews)",
    personasBody:
      "We built 15 personas from real interviews. Across different contexts, frustrations converge: trust, time and rework.",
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
    visionTitle: "What we were building,\nin one sentence",
    visionTool: "Product Vision Canvas",
    visionBody:
      "We ran Lean Inception rounds to equalize the information collected across all interviews, catalogued in the cross-cutting AS-IS journeys and in each persona’s micro-journeys. From that material, we brought the towers together to discuss a possible MVP — calls that gathered professionals from every tower, with the goal of making the most of ideas and surfacing scenarios. The professionals responsible for the technical solution also joined, including the data scientist specialized in AI solutions.",
    lean: [
      {
        k: "For",
        v: "Petrobras risk-management teams — GIR, Projects, Stochastic, Operational and Credit",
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
    canvasTitle: "Twelve blocks to embody the vision",
    canvasTool: "Product Canvas (12 blocks)",
    canvasName: "RiskAI · Product Canvas",
    canvas: [
      {
        label: "User segment",
        body: "Five risk towers: GIR, Projects, Stochastic, Operational and Credit.",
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
    ideationTitle: "From technical and business refinements to TO-BE Blueprint",
    ideationTool: "Co-creation · MVP TO-BE Blueprint",
    ideationBody:
      "With a clear understanding of the MVP and its features, we ran technical and business refinements to map the blueprint of the project’s first wave in detail.",
    journeyLane: "Moment",
    userActionLane: "User actions",
    systemLane: "Frontstage",
    backstageLane: "Backstage",
    blueprintTitle: "Blue print to be – MVP flow",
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
          "Ingestion pipelines access a unified repository. The RAG engine runs semantic search and ranks by relevance.",
        tone: "lavender" as const,
      },
      {
        journey: "Diagnosis review",
        userAction:
          "User reads the summary and asks for extra detail or a full view.",
        frontstage:
          "The system consolidates sources and presents a technical summary of the recommendation.",
        backstage:
          "NLP extracts and summarizes content. Metadata is validated in the governance base.",
        tone: "lavender" as const,
      },
    ],
    flowsLabel: "Conversational flows",
    flowsTitle: "Same cadence, four sources",
    flowsTool: "User ↔ System conversational scripts · Figma prototype",
    flowsBody:
      "After the MVP blueprint, we built a conversational flow to guide the prototype experience. Four scripts share the same User ↔ System narrative — only the consulted base changes. The product doesn’t reinvent interaction for every knowledge source.",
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
    validationTitle: "Testing with people who live the problem",
    validationTool: "Qualitative usability tests · CES (Customer Effort Score)",
    validationBody:
      "We validated the functional MVP prototype with the personas mapped in the project — five qualitative interviews in agile tests, using a validation model designed to surface at least 85% of critical issues. The reading was ratified by CES measurement (1 to 7).",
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
      "RiskAI left validated in essence. Friction wasn’t in the solution’s value, but in reinforcing conceptual clarity, navigation guidance and information transparency for more conservative profiles.",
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
    phasesTitle: "Three evolution phases",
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
      "From unifying five fragmented towers to a roadmap of 60+ future initiatives, RiskAI was born from listening. Validation confirmed the reading; the roadmap keeps the product evolving with the same discipline.",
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
        <div>
          <h3 className="v2-case-hand-title">{copy.painsLabel}</h3>
          <ToolCaption label={copy.toolLabel} tool={copy.painsTool} />
          <ScratchColumns items={copy.pains} />
        </div>
        <div className="mt-12">
          <h3 className="v2-case-hand-title">{copy.opportunitiesLabel}</h3>
          <ToolCaption label={copy.toolLabel} tool={copy.opportunitiesTool} />
          <ScratchColumns items={copy.opportunities} />
        </div>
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
        quote={copy.closeQuote}
        maxWidth="max-w-3xl"
        showSticker
      >
        <p>{copy.closeBody}</p>
      </CaseQuote>
    </CaseStudyLayout>
  );
}
