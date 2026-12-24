import {
  CaseBentoGallery,
  CaseBlockSection,
  CaseImage,
  CaseQuote,
} from "../../components/cases/CaseBlocks";
import { EmotionalCurveJourney } from "../../components/cases/EmotionalCurveJourney";
import { FeatureSequencer } from "../../components/cases/FeatureSequencer";
import { ProductCanvas } from "../../components/cases/ProductCanvas";
import {
  SprintAgendaBoard,
  type SprintAgendaDay,
  type SprintAgendaLegendItem,
} from "../../components/cases/SprintAgendaBoard";
import {
  TripleDiamond,
  type DiamondPhase,
} from "../../components/cases/TripleDiamond";
import { ToBeJourneyMap } from "../../components/cases/ToBeJourneyMap";
import {
  ScratchColumns,
  SCRATCH_STICKY_CYANS,
} from "../../components/cases/WorkshopCraft";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";
import type { StepItem } from "../../types/cases";

const VISAO_SRC = "/images/v2/unilever/visao-produto.jpg";
const JORNADA_SRC = "/images/v2/unilever/jornada-usuario.jpg";
const COCRIACAO_SRC = "/images/v2/unilever/cocriacao.jpg";
const STORYBOARD_SRC = "/images/v2/unilever/storyboard.png";
const PROTO_SRC = "/images/v2/unilever/prototipo.png";
const PROTO_MOSAIC_SRC = "/images/v2/unilever/prototipo-mosaico.jpg";

const pageCopy = {
  pt: {
    s01Label: "01 · Contexto e desafio",
    s01Title: "consultar o próprio pagamento ainda dependia de outra pessoa.",
    s01Body: [
      "Para parte da equipe da fábrica, acessar o holerite e entender os valores recebidos exigia a ajuda de um intermediário.",
      "Na Stefanini, estruturei e facilitei o discovery de um aplicativo de RH para a Unilever. Começamos pela consulta ao pagamento, uma tarefa pessoal que o funcionário precisava conseguir fazer sozinho.",
    ],
    s01ChallengeLabel: "O desafio",
    s01Challenge:
      "O desafio era dar acesso às informações de pagamento também a quem tinha pouca familiaridade com sistemas digitais.",

    s02Label: "02 · Arquitetura do discovery",
    s02Title: "um roteiro para decidir em conjunto.",
    s02Body: [
      "Combinei ferramentas de Design Sprint e Lean Inception na Sprint 0. Organizei a agenda em torno das decisões que precisávamos tomar sobre a jornada e o primeiro protótipo.",
    ],
    s02ApproachLabel: "Abordagem metodológica · Double Diamond",
    s02ApproachLead:
      "O duplo diamante deu ritmo à oficina. Primeiro exploramos as dificuldades e escolhemos o problema. Depois abrimos espaço para várias propostas e selecionamos as que iriam para o teste.",
    s02DiamondAria: "Double Diamond aplicado à Sprint 0 Unilever",
    s02DiamondPhases: [
      {
        title: "Problema",
        left: {
          label: "01 · Mergulhar",
          diagramLabel: "Mergulhar",
          detail:
            "Compreensão do negócio, dos usuários e da experiência existente — divergência do primeiro diamante.",
        },
        right: {
          label: "02 · Definir",
          diagramLabel: "Definir",
          detail:
            "Jornada futura, funcionalidades e definição do MVP — convergência que delimita o problema a resolver.",
        },
      },
      {
        title: "Solução",
        left: {
          label: "03 · Criar",
          diagramLabel: "Criar",
          detail:
            "Materialização das decisões em protótipo navegável — divergência do segundo diamante.",
        },
        right: {
          label: "04 · Experimentar",
          diagramLabel: "Experimentar",
          detail:
            "Validação com usuários reais e consolidação dos aprendizados — convergência da solução.",
        },
      },
    ] as const satisfies readonly [DiamondPhase, DiamondPhase],
    s02AgendaLabel: "Agenda da Sprint 0",
    s02AgendaTitle: "Agenda — Sprint 0 Unilever",
    s02AgendaMorning: "Manhã",
    s02AgendaAfternoon: "Tarde",
    s02AgendaDays: [
      {
        label: "Dia 0",
        phase: "mergulhar",
        morning: ["Pre-game"],
        afternoon: [],
      },
      {
        label: "Dia 1",
        phase: "mergulhar",
        morning: [
          "Apresentação / Kick Off",
          "Quebra Gelo",
          "Matriz CSD",
          "Mapa de stakeholders",
          "Mapa de empatia",
        ],
        afternoon: [
          "Mapa da jornada (as is)",
          { label: "Visão do produto", phase: "definir" },
          { label: "Definição do objetivo", phase: "definir" },
        ],
      },
      {
        label: "Dia 2",
        phase: "definir",
        morning: [
          "Mapa da jornada (to be)",
          "Esboçar features a partir das Personas e desafios",
        ],
        afternoon: ["Listagem de Features", "Valor X Complexidade"],
      },
      {
        label: "Dia 3",
        phase: "definir",
        morning: ["Canvas MVP"],
        afternoon: [
          { label: "Lightning demo", phase: "criar" },
          { label: "Ideação em 4 passos", phase: "criar" },
          { label: "Storyboard", phase: "criar" },
          { label: "Apresentação e Validação", phase: "criar" },
        ],
      },
      {
        label: "Dia 4",
        phase: "criar",
        morning: ["Prototipação"],
        afternoon: ["Prototipação"],
      },
      {
        label: "Dia 5",
        phase: "criar",
        morning: ["Prototipação"],
        afternoon: ["Prototipação"],
      },
      {
        label: "Dia 6",
        phase: "experimentar",
        morning: ["Testes de usabilidade"],
        afternoon: ["Testes de usabilidade"],
      },
      {
        label: "Dia 7",
        phase: "experimentar",
        morning: ["Testes de usabilidade"],
        afternoon: ["Testes de usabilidade"],
      },
      {
        label: "Dia 8",
        phase: "consolidar",
        morning: ["Download de resultados"],
        afternoon: ["Apresentação final"],
      },
    ] satisfies SprintAgendaDay[],
    s02AgendaLegend: [
      { id: "mergulhar", label: "Mergulhar" },
      { id: "definir", label: "Definir" },
      { id: "criar", label: "Criar" },
      { id: "experimentar", label: "Experimentar" },
    ] satisfies SprintAgendaLegendItem[],
    s02VisionAlt: "Painel de visão do produto — Folha de Pagamento Unilever",
    s02GalleryLabel: "Registros do projeto",

    s03Label: "03 · Facilitação e imersão",
    s03Title: "RH, departamento pessoal e tecnologia na mesma mesa.",
    s03Body: [
      "Cada área conhecia uma parte do atendimento. Para ouvir as três, usei práticas do Thinking Environment e atividades que davam aos participantes tempo para formular suas ideias antes da discussão em grupo.",
    ],
    s03WorkshopAlt: "Cocriação na mesa — participantes desenhando telas do app",

    s04Label: "04 · Jornadas AS-IS e TO-BE",
    s04Title: "os pontos em que o funcionário precisava de ajuda.",
    s04Body: [
      "No mapa da jornada atual, acompanhamos a consulta às informações de pagamento. Na jornada proposta, redesenhamos os trechos em que uma dificuldade de acesso ou navegação levava o funcionário a procurar outra pessoa.",
    ],
    s04AsIsAlt: "Regras de negócio e jornada do usuário mapeadas à mão",
    s04AsIsLabel: "Jornada AS-IS",
    s04AsIsHeadline: "O caminho entre a informação e a autonomia",
    s04AsIsLead:
      "Uma jornada marcada por barreiras de acesso, dificuldades de navegação e dependência de intermediários para a realização de tarefas individuais de RH.",
    s04AsIsTitle: "Curva emocional ilustrativa",
    s04AsIsPainLabel: "Ponto de dor",
    s04AsIsSteps: [
      {
        n: "01",
        emotion: "Expectativa",
        title: "Necessidade",
        body: "Precisa consultar o holerite ou esclarecer uma dúvida sobre seu pagamento.",
        pain: "Dificuldade de localizar as informações.",
        level: 0.92,
        emoji: "😐",
      },
      {
        n: "02",
        emotion: "Insegurança",
        title: "Tentativa de acesso",
        body: "Busca acessar o sistema disponível para consultar seus dados.",
        pain: "Pouca familiaridade com sistemas e ausência de e-mail corporativo.",
        level: 0.55,
        emoji: "😟",
      },
      {
        n: "03",
        emotion: "Frustração",
        title: "Barreira de acesso",
        body: "Tenta autenticar-se e navegar pelo sistema.",
        pain: "Senhas complexas, dificuldade de memorização e navegação.",
        level: 0.12,
        emoji: "😣",
      },
      {
        n: "04",
        emotion: "Dependência",
        title: "Busca por ajuda",
        body: "Recorre aos colegas ou superiores para conseguir acessar as informações.",
        pain: "Dependência de terceiros e perda de autonomia.",
        level: 0.38,
        emoji: "😔",
      },
      {
        n: "05",
        emotion: "Incerteza",
        title: "Consulta ao pagamento",
        body: "Busca obter e compreender as informações do holerite.",
        pain: "Necessidade de explicações mais simples sobre os campos do documento.",
        level: 0.58,
        emoji: "😐",
      },
    ],
    s04ToBeLabel: "Jornada TO-BE",
    s04ToBeHeadline: "A autonomia ao alcance das mãos",
    s04ToBeLead:
      "Uma nova jornada orientada à simplicidade, à inclusão digital e ao acesso independente às informações de RH, respeitando a realidade dos profissionais do chão de fábrica.",
    s04ToBeTitle: "Cinco momentos da experiência proposta",
    s04ToBeSteps: [
      {
        n: "01",
        t: "Instalação",
        d: "Aplicativo na loja corporativa da Unilever — fácil de localizar e com baixo consumo de armazenamento.",
      },
      {
        n: "02",
        t: "Primeiro acesso",
        d: "Confirmação de identidade com informações pessoais de fácil acesso para o funcionário.",
      },
      {
        n: "03",
        t: "Autenticação",
        d: "Login simplificado, regras claras de senha e possibilidade de biometria.",
      },
      {
        n: "04",
        t: "Recuperação de senha",
        d: "Autonomia para recuperar o acesso sem depender da intervenção de outras pessoas.",
      },
      {
        n: "05",
        t: "Consulta de pagamentos",
        d: "Visualização e download de holerites, histórico e explicação dos campos do documento.",
      },
    ] satisfies StepItem[],
    s04ToBePhases: [{ label: "Jornada futura", count: 5 }],

    s05Label: "05 · Product Discovery e priorização",
    s05Title: "das necessidades às funções do aplicativo.",
    s05Body: [
      "Em duplas, os participantes relacionaram perfis de funcionários às suas necessidades usando cartões. Depois, numa rodada de brainstorming silencioso, cada pessoa registrou as funções que poderiam atender a essas necessidades.",
      "O canvas de visão reuniu as escolhas do grupo e orientou a etapa de desenho.",
    ],
    s05VisionLabel: "Visão do Produto · Folha de Pagamento",
    s05VisionTitle: "Canvas de visão do produto",
    s05VisionBlocks: [
      {
        label: "Para…",
        body: "Colaboradores da Unilever — em especial operadores de fábrica, conferentes, promotores e vendedores de ICE — com pouca familiaridade com sistemas, devices diversificados, sem e-mail corporativo e baixa paciência com processos de RH; muitos desistem do acesso e recorrem a superiores, compartilhando “caminhos” com os pares.",
      },
      {
        label: "Cujo…",
        body: "Dificuldade de acessar o holerite e os dados de pagamento: senhas complexas, memorização frágil e navegação pouco clara nos sistemas existentes.",
      },
      {
        label: "O…",
        body: "UNA App — nome provisório da aplicação.",
      },
      {
        label: "É um…",
        body: "Hub de soluções de RH.",
      },
      {
        label: "Que…",
        body: "Oferece acesso amigável, intuitivo e prático aos holerites — sem necessidade de treinamento — para que os funcionários sejam autossuficientes nas necessidades de RH.",
      },
      {
        label: "Diferente do…",
        body: "Referências de mercado no canvas: Gen.te (LG) ✕ · ADP Global View ✓ · Workday ✓ · Mix Web ✓.",
      },
      {
        label: "Nosso produto…",
        body: "Balão de orientação de acesso · comparação de histórico de pagamentos · download ou visualização online · explicação simples dos campos do holerite · senha única · layout único · área de busca.",
      },
    ],
    s05VisionStatementLabel: "Declaração de visão",
    s05VisionStatement:
      "Para colaboradores da Unilever — especialmente profissionais operacionais com pouca familiaridade com sistemas e sem acesso ao e-mail corporativo — cujo problema é a dificuldade de acessar, compreender e gerir informações de pagamento, o UNA App é um hub de soluções de RH que proporciona autossuficiência por meio de uma experiência simples, intuitiva e que dispense treinamento; diferente de alternativas como Gen.te, ADP Global View, Workday e Mix Web, nosso produto prioriza orientação contextual, histórico comparativo, consulta e download de holerites, explicação dos campos, senha única, padronização de layout e busca.",

    s06Label: "06 · Cocriação e prototipação",
    s06Title: "uma ideia para o RH veio da Netflix.",
    s06Body: [
      "Nas Lightning Demos, o grupo buscou referências em outros setores. Uma proposta se inspirou na Netflix e no Ingresso.com para organizar os serviços em cards. A ideia permitia acrescentar serviços de RH à medida que o aplicativo crescesse.",
      "Com a Ideação em Quatro Passos, cada participante desenhou sua proposta antes da seleção coletiva.",
    ],
    s06IdeationLabel: "Ideação em Quatro Passos",
    s06Ideation: [
      { t: "Anotações", d: "15 minutos" },
      { t: "Ideação", d: "15 minutos" },
      { t: "Crazy Eights", d: "8 minutos" },
      { t: "Sketch da solução", d: "30 minutos" },
      { t: "Pitch", d: "20 minutos · complementar" },
      { t: "Votação", d: "5 minutos · complementar" },
    ],
    s06StoryLabel: "Storyboard e prototipação",
    s06StoryBody:
      "Montamos um storyboard com as propostas escolhidas. A equipe de design usou essa sequência de cenas para criar o protótipo navegável.",
    s06StoryAlt: "Storyboard da solução com cards de funcionalidades",
    s06Credits: "UI Designer: Jhony Gomes · Content Designer: Mariana Amorim",
    s06ProtoAlt: "Protótipo do UNA App — tela inicial no dispositivo",
    s06ProtoMosaicAlt: "Mosaico de telas do protótipo UNA App",

    s07Label: "07 · Experimentação e validação",
    s07Title: "nove funcionários testaram o protótipo em Valinhos.",
    s07Body: [
      "Na fábrica, acompanhamos a execução das tarefas e ouvimos como os funcionários interpretavam as telas. O protótipo teve uma taxa de sucesso ponderada de 86,6%.",
    ],
    s07ResultsTitle: "Resultados consolidados",
    s07ResultsMetrics: [
      {
        value: "86,6%",
        label: "Taxa de sucesso ponderada do protótipo",
        color: "#039BE5",
        featured: true,
      },
      {
        value: "83,84%",
        label: "Cumpriu o objetivo",
        color: "#00ACC1",
      },
      {
        value: "5,56%",
        label: "Cumpriu parcialmente",
        color: "#26C6DA",
      },
      {
        value: "10,61%",
        label: "Não cumpriu",
        color: "#4DD0E1",
      },
      {
        value: "9",
        label: "Participantes",
        color: "#45CDE2",
      },
      {
        value: "22",
        label: "Questões pontuadas",
        color: "#29B6F6",
      },
    ],
    s07DimsLabel: "Critérios para avaliação",
    s07Dims: [
      {
        t: "01 · Desempenho",
        d: "Esforço necessário para concluir as tarefas propostas.",
      },
      {
        t: "02 · Precisão",
        d: "Ocorrência de erros e capacidade de recuperação durante a navegação.",
      },
      {
        t: "03 · Memorização",
        d: "Facilidade de reconhecimento e lembrança dos caminhos de interação.",
      },
      {
        t: "04 · Resposta emocional",
        d: "Percepções e sentimentos associados à utilização da solução.",
      },
    ],
    s07Close:
      "Um pedido dos participantes foi poder acompanhar o andamento das solicitações. Essa demanda entrou no planejamento das próximas versões.",

    s08Label: "08 · Resultados e melhoria contínua",
    s08Title: "o acompanhamento dos pedidos entrou na terceira onda.",
    s08Body:
      "Organizamos as melhorias em três ondas. As consultas de pagamento e os serviços de RH vieram primeiro, seguidos pela autogestão e, depois, pela comunicação e pelo acompanhamento de solicitações.",
    s08RoadmapLabel: "Roadmap de melhorias",
    s08RoadmapTitle: "Três ondas até a visão futura",
    s08Waves: [
      {
        n: "Onda 1",
        title: "Pagamentos e acesso a RH",
        items: [
          "Informe de rendimentos no menu Pagamentos",
          "PPR como aviso (contexto de pagamentos)",
          "Experiência aprimorada de contato com o RH",
        ],
        milestone: "QUICK WINS",
      },
      {
        n: "Onda 2",
        title: "Autogestão cadastral e benefícios",
        items: [
          "Atualização de dados cadastrais (endereço e afins)",
          "Gerenciamento de benefícios (beneficiários e planos de saúde)",
          "Agendamento de férias",
          "Frequência de ponto e atrasos",
        ],
        milestone: "CONSOLIDAÇÃO",
      },
      {
        n: "Onda 3",
        title: "Comunicação e tracking",
        items: [
          "Canal de comunicação operacional (além do RH)",
          "Caixa de avisos / e-mail",
          "Tracking de solicitações",
        ],
        milestone: "DIFERENCIAÇÃO",
      },
    ],
    s08Note:
      "Itens consolidados a partir do feedback da validação (incluindo demanda explícita de tracking). Informe de rendimentos e gerenciamento de benefícios aparecem em ondas distintas conforme prioridade de entrega.",

    closingLabel: "EMPLOYEE EXPERIENCE · UNILEVER",
    closingQuote:
      "Quando montei a oficina, pensei no que cada atividade precisava deixar para a seguinte. Os cartões ajudaram a escolher funcionalidades, os desenhos viraram cenas e, em Valinhos, pudemos observar nove pessoas tentando usar o que o grupo havia imaginado.",
  },
  en: {
    s01Label: "01 · Context and challenge",
    s01Title: "checking a payslip still meant asking for help.",
    s01Body: [
      "Some factory employees needed another person’s help to find their payslip and understand the figures.",
      "At Stefanini, I planned and facilitated discovery for a Unilever HR app. We started with a personal task employees needed to handle independently.",
    ],
    s01ChallengeLabel: "The challenge",
    s01Challenge:
      "The service had to work for people with little experience using digital systems.",

    s02Label: "02 · Discovery architecture",
    s02Title: "a plan for making decisions together.",
    s02Body: [
      "I combined Design Sprint and Lean Inception tools in Sprint 0. I built the agenda around the decisions we needed to make about the journey and the first prototype.",
    ],
    s02ApproachLabel: "Methodological approach · Double Diamond",
    s02ApproachLead:
      "The double diamond shaped the workshop. We explored the difficulties and chose a problem, then generated several ideas and selected what to test.",
    s02DiamondAria: "Double Diamond applied to Unilever Sprint 0",
    s02DiamondPhases: [
      {
        title: "Problem",
        left: {
          label: "01 · Dive",
          diagramLabel: "Dive",
          detail:
            "Understanding the business, users and existing experience — divergence of the first diamond.",
        },
        right: {
          label: "02 · Define",
          diagramLabel: "Define",
          detail:
            "Future journey, features and MVP definition — convergence that frames the problem to solve.",
        },
      },
      {
        title: "Solution",
        left: {
          label: "03 · Create",
          diagramLabel: "Create",
          detail:
            "Turning decisions into a navigable prototype — divergence of the second diamond.",
        },
        right: {
          label: "04 · Experiment",
          diagramLabel: "Experiment",
          detail:
            "Validation with real users and consolidating learnings — convergence of the solution.",
        },
      },
    ] as const satisfies readonly [DiamondPhase, DiamondPhase],
    s02AgendaLabel: "Sprint 0 agenda",
    s02AgendaTitle: "Agenda — Sprint 0 Unilever",
    s02AgendaMorning: "Morning",
    s02AgendaAfternoon: "Afternoon",
    s02AgendaDays: [
      {
        label: "Day 0",
        phase: "mergulhar",
        morning: ["Pre-game"],
        afternoon: [],
      },
      {
        label: "Day 1",
        phase: "mergulhar",
        morning: [
          "Kick-off presentation",
          "Icebreaker",
          "CSD Matrix",
          "Stakeholder map",
          "Empathy map",
        ],
        afternoon: [
          "Journey map (as is)",
          { label: "Product vision", phase: "definir" },
          { label: "Objective definition", phase: "definir" },
        ],
      },
      {
        label: "Day 2",
        phase: "definir",
        morning: [
          "Journey map (to be)",
          "Sketch features from Personas and challenges",
        ],
        afternoon: ["Feature listing", "Value × Complexity"],
      },
      {
        label: "Day 3",
        phase: "definir",
        morning: ["MVP Canvas"],
        afternoon: [
          { label: "Lightning demo", phase: "criar" },
          { label: "Four-step ideation", phase: "criar" },
          { label: "Storyboard", phase: "criar" },
          { label: "Presentation and validation", phase: "criar" },
        ],
      },
      {
        label: "Day 4",
        phase: "criar",
        morning: ["Prototyping"],
        afternoon: ["Prototyping"],
      },
      {
        label: "Day 5",
        phase: "criar",
        morning: ["Prototyping"],
        afternoon: ["Prototyping"],
      },
      {
        label: "Day 6",
        phase: "experimentar",
        morning: ["Usability tests"],
        afternoon: ["Usability tests"],
      },
      {
        label: "Day 7",
        phase: "experimentar",
        morning: ["Usability tests"],
        afternoon: ["Usability tests"],
      },
      {
        label: "Day 8",
        phase: "consolidar",
        morning: ["Results download"],
        afternoon: ["Final presentation"],
      },
    ] satisfies SprintAgendaDay[],
    s02AgendaLegend: [
      { id: "mergulhar", label: "Dive" },
      { id: "definir", label: "Define" },
      { id: "criar", label: "Create" },
      { id: "experimentar", label: "Experiment" },
    ] satisfies SprintAgendaLegendItem[],
    s02VisionAlt: "Product vision board — Unilever Payroll",
    s02GalleryLabel: "Project records",

    s03Label: "03 · Facilitation and immersion",
    s03Title: "bringing HR, payroll and technology into the room.",
    s03Body: [
      "Each team knew part of the service. I used Thinking Environment practices to give participants time to form their own ideas before the group discussion.",
    ],
    s03WorkshopAlt: "Co-creation at the table — participants sketching app screens",

    s04Label: "04 · AS-IS and TO-BE journeys",
    s04Title: "where employees needed help.",
    s04Body: [
      "We mapped how employees checked their pay. In the proposed journey, we redesigned the steps where access or navigation issues led people to seek help.",
    ],
    s04AsIsAlt: "Handwritten business rules and user journey",
    s04AsIsLabel: "AS-IS journey",
    s04AsIsHeadline: "The path between information and autonomy",
    s04AsIsLead:
      "A journey marked by access barriers, navigation difficulties and dependence on intermediaries to complete individual HR tasks.",
    s04AsIsTitle: "Illustrative emotional curve",
    s04AsIsPainLabel: "Pain point",
    s04AsIsSteps: [
      {
        n: "01",
        emotion: "Expectation",
        title: "Need",
        body: "Needs to check the payslip or clarify a question about payment.",
        pain: "Difficulty locating the information.",
        level: 0.92,
        emoji: "😐",
      },
      {
        n: "02",
        emotion: "Insecurity",
        title: "Access attempt",
        body: "Tries to access the available system to check their data.",
        pain: "Little familiarity with systems and no corporate email.",
        level: 0.55,
        emoji: "😟",
      },
      {
        n: "03",
        emotion: "Frustration",
        title: "Access barrier",
        body: "Tries to authenticate and navigate the system.",
        pain: "Complex passwords, hard to memorize, and difficult navigation.",
        level: 0.12,
        emoji: "😣",
      },
      {
        n: "04",
        emotion: "Dependence",
        title: "Asking for help",
        body: "Turns to colleagues or superiors to access the information.",
        pain: "Dependence on others and loss of autonomy.",
        level: 0.38,
        emoji: "😔",
      },
      {
        n: "05",
        emotion: "Uncertainty",
        title: "Payment check",
        body: "Tries to get and understand payslip information.",
        pain: "Needs simpler explanations of the document fields.",
        level: 0.58,
        emoji: "😐",
      },
    ],
    s04ToBeLabel: "TO-BE journey",
    s04ToBeHeadline: "Autonomy within reach",
    s04ToBeLead:
      "A new journey oriented toward simplicity, digital inclusion and independent access to HR information, respecting the reality of factory-floor professionals.",
    s04ToBeTitle: "Five moments of the proposed experience",
    s04ToBeSteps: [
      {
        n: "01",
        t: "Install",
        d: "App on Unilever’s corporate store — easy to find and light on storage.",
      },
      {
        n: "02",
        t: "First access",
        d: "Identity confirmation with personal information the employee can easily access.",
      },
      {
        n: "03",
        t: "Authentication",
        d: "Simplified login, clear password rules and optional biometrics.",
      },
      {
        n: "04",
        t: "Password recovery",
        d: "Autonomy to regain access without depending on other people.",
      },
      {
        n: "05",
        t: "Payment lookup",
        d: "View and download payslips, payment history and field explanations.",
      },
    ] satisfies StepItem[],
    s04ToBePhases: [{ label: "Future journey", count: 5 }],

    s05Label: "05 · Product Discovery and prioritization",
    s05Title: "from employee needs to app features.",
    s05Body: [
      "In pairs, participants used cards to match employee profiles with needs. In a silent brainstorming round, each person suggested features to meet those needs.",
      "The vision canvas captured the group’s choices and guided the design work.",
    ],
    s05VisionLabel: "Product Vision · Payroll",
    s05VisionTitle: "Product vision canvas",
    s05VisionBlocks: [
      {
        label: "For…",
        body: "Unilever employees — especially factory operators, checkers, promoters and ICE sellers — with little systems familiarity, diverse devices, no corporate email and low patience for HR processes; many give up access and escalate to superiors, sharing “paths” with peers.",
      },
      {
        label: "Whose…",
        body: "Difficulty accessing payslips and payment data: complex passwords, fragile memorization and unclear navigation in existing systems.",
      },
      {
        label: "The…",
        body: "UNA App — provisional application name.",
      },
      {
        label: "Is a…",
        body: "HR solutions hub.",
      },
      {
        label: "That…",
        body: "Offers friendly, intuitive and practical access to payslips — with no training required — so employees become self-sufficient for HR needs.",
      },
      {
        label: "Unlike…",
        body: "Market references on the canvas: Gen.te (LG) ✕ · ADP Global View ✓ · Workday ✓ · Mix Web ✓.",
      },
      {
        label: "Our product…",
        body: "Access guidance bubble · payment history comparison · download or online view · simple payslip field explanations · single password · single layout · search area.",
      },
    ],
    s05VisionStatementLabel: "Vision statement",
    s05VisionStatement:
      "For Unilever employees — especially operational professionals with little systems familiarity and no corporate email — whose problem is difficulty accessing, understanding and managing payment information, UNA App is an HR solutions hub that enables self-sufficiency through a simple, intuitive experience that needs no training; unlike alternatives such as Gen.te, ADP Global View, Workday and Mix Web, our product prioritizes contextual guidance, comparative history, payslip view and download, field explanations, a single password, layout standardization and search.",

    s06Label: "06 · Co-creation and prototyping",
    s06Title: "an idea for HR came from Netflix.",
    s06Body: [
      "During Lightning Demos, participants looked outside HR for ideas. One proposal borrowed the card layout of Netflix and Ingresso.com so new services could be added as the app grew.",
      "Each participant then used the four-step sketch process to develop an idea before the group made its selection.",
    ],
    s06IdeationLabel: "Four-step ideation",
    s06Ideation: [
      { t: "Notes", d: "15 minutes" },
      { t: "Ideation", d: "15 minutes" },
      { t: "Crazy Eights", d: "8 minutes" },
      { t: "Solution sketch", d: "30 minutes" },
      { t: "Pitch", d: "20 minutes · complementary" },
      { t: "Voting", d: "5 minutes · complementary" },
    ],
    s06StoryLabel: "Storyboard and prototyping",
    s06StoryBody:
      "We assembled the selected ideas into a storyboard. The design team used those scenes to build the interactive prototype.",
    s06StoryAlt: "Solution storyboard with feature cards",
    s06Credits: "UI Designer: Jhony Gomes · Content Designer: Mariana Amorim",
    s06ProtoAlt: "UNA App prototype — home screen on device",
    s06ProtoMosaicAlt: "UNA App prototype screen mosaic",

    s07Label: "07 · Experimentation and validation",
    s07Title: "nine employees tested the prototype in Valinhos.",
    s07Body: [
      "At the factory, we observed employees completing tasks and listened to how they interpreted the screens. The prototype reached a weighted task success rate of 86.6%.",
    ],
    s07ResultsTitle: "Consolidated results",
    s07ResultsMetrics: [
      {
        value: "86.6%",
        label: "Weighted prototype success rate",
        color: "#039BE5",
        featured: true,
      },
      {
        value: "83.84%",
        label: "Met the objective",
        color: "#00ACC1",
      },
      {
        value: "5.56%",
        label: "Partially met",
        color: "#26C6DA",
      },
      {
        value: "10.61%",
        label: "Did not meet",
        color: "#4DD0E1",
      },
      {
        value: "9",
        label: "Participants",
        color: "#45CDE2",
      },
      {
        value: "22",
        label: "Scored questions",
        color: "#29B6F6",
      },
    ],
    s07DimsLabel: "Evaluation criteria",
    s07Dims: [
      {
        t: "01 · Performance",
        d: "Effort required to complete the proposed tasks.",
      },
      {
        t: "02 · Accuracy",
        d: "Errors and recovery ability during navigation.",
      },
      {
        t: "03 · Memorability",
        d: "Ease of recognizing and recalling interaction paths.",
      },
      {
        t: "04 · Emotional response",
        d: "Perceptions and feelings associated with using the solution.",
      },
    ],
    s07Close:
      "Participants wanted to track their requests. That need became part of the release plan.",

    s08Label: "08 · Results and continuous improvement",
    s08Title: "request tracking went into the third wave.",
    s08Body:
      "We planned three waves of improvements. Payroll and HR access came first, followed by self-service, then communication and request tracking.",
    s08RoadmapLabel: "Improvement roadmap",
    s08RoadmapTitle: "Three waves to the future vision",
    s08Waves: [
      {
        n: "Wave 1",
        title: "Payroll and HR access",
        items: [
          "Income statement in the Payments menu",
          "PPR as a notice (payments context)",
          "Improved HR contact experience",
        ],
        milestone: "QUICK WINS",
      },
      {
        n: "Wave 2",
        title: "Self-service records and benefits",
        items: [
          "Personal data updates (address and related fields)",
          "Benefits management (dependents and health plans)",
          "Vacation scheduling",
          "Attendance frequency and lateness",
        ],
        milestone: "CONSOLIDATION",
      },
      {
        n: "Wave 3",
        title: "Communication and tracking",
        items: [
          "Operational communication channel (beyond HR)",
          "Notices / email inbox",
          "Request tracking",
        ],
        milestone: "DIFFERENTIATION",
      },
    ],
    s08Note:
      "Items consolidated from validation feedback (including an explicit ask for tracking). Income statement and benefits management sit in different waves by delivery priority.",

    closingLabel: "EMPLOYEE EXPERIENCE · UNILEVER",
    closingQuote:
      "When I planned the workshop, I thought about what each activity needed to leave behind for the next. The cards helped us choose features, the sketches became scenes, and in Valinhos we watched nine people try out what the group had imagined.",
  },
} as const;

/**
 * @description Case study — Unilever Employee Experience discovery (Stefanini, 2018).
 * @uses CaseBlockSection | CaseBentoGallery | CaseImage | CaseQuote | EmotionalCurveJourney | FeatureSequencer | ProductCanvas | SprintAgendaBoard | TripleDiamond | ToBeJourneyMap | ScratchColumns
 * @tokens SCRATCH_STICKY_CYANS · stage #45CDE2
 */
export function UnileverPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const copy = pageCopy[locale];
  const config = resolveCaseStudyConfig("unilever", locale, content.projects);

  return (
    <CaseStudyLayout config={config} ogImage={COCRIACAO_SRC}>
      <CaseBlockSection number="01" label={copy.s01Label} title={copy.s01Title}>
        <div className="max-w-3xl flex flex-col gap-4">
          {copy.s01Body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>
        <p className="eyebrow mt-10 mb-3">{copy.s01ChallengeLabel}</p>
        <p className="v2-case-hand-title max-w-3xl text-pretty" style={{ margin: 0 }}>
          {copy.s01Challenge}
        </p>
      </CaseBlockSection>

      <CaseBlockSection number="02" label={copy.s02Label} title={copy.s02Title}>
        <div className="max-w-3xl flex flex-col gap-4">
          {copy.s02Body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>

        <p className="eyebrow mt-10 mb-3">{copy.s02ApproachLabel}</p>
        <p className="max-w-3xl body-md mb-6">{copy.s02ApproachLead}</p>
        <TripleDiamond
          phases={copy.s02DiamondPhases}
          ariaLabel={copy.s02DiamondAria}
        />

        <p className="eyebrow mt-12 mb-3">{copy.s02AgendaLabel}</p>
        <SprintAgendaBoard
          title={copy.s02AgendaTitle}
          days={copy.s02AgendaDays}
          legend={copy.s02AgendaLegend}
          morningLabel={copy.s02AgendaMorning}
          afternoonLabel={copy.s02AgendaAfternoon}
          palette={SCRATCH_STICKY_CYANS}
        />
      </CaseBlockSection>

      <CaseBlockSection number="03" label={copy.s03Label} title={copy.s03Title}>
        <div className="max-w-3xl flex flex-col gap-4">
          {copy.s03Body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>
      </CaseBlockSection>

      <CaseBlockSection number="04" label={copy.s04Label} title={copy.s04Title}>
        <div className="max-w-3xl flex flex-col gap-4">
          {copy.s04Body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>

        <p className="eyebrow mt-10 mb-3">{copy.s04AsIsLabel}</p>
        <h3 className="v2-case-hand-title max-w-3xl text-pretty" style={{ margin: "0 0 0.75rem" }}>
          {copy.s04AsIsHeadline}
        </h3>
        <p className="max-w-3xl body-md mb-8">{copy.s04AsIsLead}</p>
        <EmotionalCurveJourney
          title={copy.s04AsIsTitle}
          painLabel={copy.s04AsIsPainLabel}
          steps={copy.s04AsIsSteps}
          stickyColors={SCRATCH_STICKY_CYANS}
        />

        <p className="eyebrow mt-12 mb-3">{copy.s04ToBeLabel}</p>
        <h3 className="v2-case-hand-title max-w-3xl text-pretty" style={{ margin: "0 0 0.75rem" }}>
          {copy.s04ToBeHeadline}
        </h3>
        <p className="max-w-3xl body-md mb-8">{copy.s04ToBeLead}</p>
        <ToBeJourneyMap
          title={copy.s04ToBeTitle}
          steps={copy.s04ToBeSteps}
          phases={copy.s04ToBePhases}
          stickyColors={SCRATCH_STICKY_CYANS}
        />
      </CaseBlockSection>

      <CaseBlockSection number="05" label={copy.s05Label} title={copy.s05Title}>
        <div className="max-w-3xl flex flex-col gap-4">
          {copy.s05Body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-10">
          <CaseBentoGallery
            label={copy.s02GalleryLabel}
            images={[
              {
                src: VISAO_SRC,
                alt: copy.s02VisionAlt,
                span: "hero",
                priority: true,
              },
              {
                src: COCRIACAO_SRC,
                alt: copy.s03WorkshopAlt,
                span: "default",
              },
              {
                src: JORNADA_SRC,
                alt: copy.s04AsIsAlt,
                span: "tall",
              },
              {
                src: STORYBOARD_SRC,
                alt: copy.s06StoryAlt,
                span: "default",
              },
            ]}
          />
        </div>

        <p className="eyebrow mt-12 mb-3">{copy.s05VisionLabel}</p>
        <h3 className="v2-case-hand-title" style={{ margin: "0 0 0.75rem" }}>
          {copy.s05VisionTitle}
        </h3>
        <ProductCanvas
          blocks={copy.s05VisionBlocks}
          stickyColors={SCRATCH_STICKY_CYANS}
        />
        <p className="eyebrow mt-10 mb-3">{copy.s05VisionStatementLabel}</p>
        <p className="max-w-3xl text-lg leading-relaxed font-medium text-neutral-950 text-pretty">
          {copy.s05VisionStatement}
        </p>
      </CaseBlockSection>

      <CaseBlockSection number="06" label={copy.s06Label} title={copy.s06Title}>
        <div className="max-w-3xl flex flex-col gap-4">
          {copy.s06Body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>

        <p className="eyebrow mt-10 mb-4">{copy.s06IdeationLabel}</p>
        <ScratchColumns
          columns={3}
          sticky
          stickyColors={SCRATCH_STICKY_CYANS}
          items={copy.s06Ideation}
        />

        <p className="eyebrow mt-12 mb-3">{copy.s06StoryLabel}</p>
        <p className="max-w-3xl body-md">{copy.s06StoryBody}</p>
        <p className="mt-3 mb-8 text-sm leading-relaxed text-neutral-600">
          {copy.s06Credits}
        </p>
        <div className="proto-stage">
          <div
            className="proto-stage__bg"
            aria-hidden
            style={{ backgroundImage: `url("${PROTO_MOSAIC_SRC}")` }}
          />
          <div className="proto-stage__fade" aria-hidden />
          <div className="proto-stage__float">
            <CaseImage
              src={PROTO_SRC}
              alt={copy.s06ProtoAlt}
              zoomable
              priority
              className="proto-stage__device"
            />
          </div>
          <span className="sr-only">{copy.s06ProtoMosaicAlt}</span>
        </div>
      </CaseBlockSection>

      <CaseBlockSection number="07" label={copy.s07Label} title={copy.s07Title}>
        <div className="max-w-3xl flex flex-col gap-4">
          {copy.s07Body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="body-md m-0">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-10">
          <p className="eyebrow mb-4">{copy.s07ResultsTitle}</p>
          <div
            className="prototype-results"
            style={{
              paddingTop: "1rem",
              borderTop:
                "1px solid color-mix(in srgb, var(--v2-ink) 14%, transparent)",
            }}
          >
            {copy.s07ResultsMetrics.map((metric) => (
              <div
                key={metric.label}
                className={
                  "featured" in metric && metric.featured
                    ? "prototype-results__item prototype-results__item--featured"
                    : "prototype-results__item"
                }
              >
                <p
                  className="prototype-results__value"
                  style={{ color: metric.color }}
                >
                  {metric.value}
                </p>
                <p className="prototype-results__label">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="eyebrow mt-12 mb-4">{copy.s07DimsLabel}</p>
        <ScratchColumns
          columns={2}
          sticky
          stickyColors={SCRATCH_STICKY_CYANS}
          items={copy.s07Dims}
        />
        <p className="mt-8 max-w-3xl body-md font-medium text-neutral-950">
          {copy.s07Close}
        </p>
      </CaseBlockSection>

      <CaseBlockSection number="08" label={copy.s08Label} title={copy.s08Title}>
        <p className="max-w-3xl body-md mb-8">{copy.s08Body}</p>
        <p className="eyebrow mb-3">{copy.s08RoadmapLabel}</p>
        <h3 className="v2-case-hand-title" style={{ margin: "0 0 1.25rem" }}>
          {copy.s08RoadmapTitle}
        </h3>
        <FeatureSequencer
          waves={copy.s08Waves}
          stickyColors={SCRATCH_STICKY_CYANS}
        />
        <p className="mt-6 text-sm leading-relaxed text-neutral-600 max-w-3xl">
          {copy.s08Note}
        </p>
      </CaseBlockSection>

      <CaseQuote
        label={copy.closingLabel}
        quote={copy.closingQuote}
        maxWidth="max-w-3xl"
        showSticker
      />
    </CaseStudyLayout>
  );
}
