import { RiskMark } from "../../components/cases/RiskMark";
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
      "Sem e-mail corporativo e com dificuldade para lembrar senhas, alguns funcionários da fábrica recorriam a colegas ou supervisores para consultar o próprio holerite.",
      "Em 2018, na Stefanini, conduzi o discovery de um aplicativo de RH para a Unilever. Reuni RH, Departamento Pessoal e Tecnologia para entender onde a consulta travava e desenhar uma alternativa para o celular."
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
      { id: "consolidar", label: "Consolidar" },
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
    s04ToBeHeadline: "Por que recebi um valor diferente este mês?",

    s04ToBeLead: "Neste exemplo, o funcionário quer saber se os descontos mudaram de um mês para o outro. Como ele faria essa consulta no protótipo?",
    s04ToBeTitle: "Cinco momentos da experiência proposta",
    s04ToBeSteps: [
      { n: "01", t: "Acessar o aplicativo", d: "Na tela de boas-vindas, escolhe entre Entrar e Criar conta." },
      { n: "02", t: "Criar uma conta", d: "No primeiro acesso, informa seus dados, cria uma senha e confirma o cadastro." },
      { n: "03", t: "Abrir Meus pagamentos", d: "Na tela inicial, toca em Meus pagamentos para consultar os demonstrativos." },
      { n: "04", t: "Escolher o período", d: "Seleciona o ano e o mês. Em seguida, toca em Mensal para abrir o holerite." },
      { n: "05", t: "Comparar holerites", d: "Baixa o documento e volta ao filtro para consultar o mês anterior e comparar os descontos." },
    ] satisfies StepItem[],
    s04ToBePhases: [
      {
        label: "Primeiro acesso",
        count: 2
      },
      {
        label: "Consulta ao pagamento",
        count: 3
      }
    ],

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
        body: "Profissionais da fábrica usavam aparelhos diferentes para consultar o holerite. Sem acesso ao e-mail corporativo, alguns precisavam pedir ajuda a colegas ou supervisores.",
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
        body: "Comparamos soluções de RH para entender como cada uma apresentava os dados de pagamento.",
      },
      {
        label: "Nosso produto…",
        body: "Balão de orientação de acesso · comparação de histórico de pagamentos · download ou visualização online · explicação simples dos campos do holerite · senha única · layout único · área de busca.",
      },
    ],
    s05VisionStatementLabel: "Declaração de visão",
    s05VisionStatement:
      "A proposta do UNA App era permitir que cada funcionário consultasse o próprio holerite com privacidade. No aplicativo, seria possível entender cada campo, comparar valores com os meses anteriores e baixar o documento.",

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
      "Na fábrica, observamos nove participantes usando o protótipo e ouvimos como interpretavam as telas. A avaliação reuniu 22 questões pontuadas e registrou uma taxa de sucesso ponderada de 86,6%.",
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
    s07Close: "As sugestões para as próximas versões também nos ajudaram a entender em que outras situações os funcionários dependiam de alguém do RH.",

    s08Label: "08 · Resultados e melhoria contínua",
    s08Title: "o que acontece depois de pedir ajuda ao RH?",

    s08Body: "Em Valinhos, os participantes pediram uma forma de acompanhar as solicitações. A autonomia que buscávamos na consulta ao holerite fazia sentido também no atendimento. Quem abriu um pedido queria saber como ele estava andando.",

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
      "Organizamos as sugestões dos participantes por prioridade. A consulta ao informe de rendimentos e a gestão de benefícios ficaram previstas para etapas diferentes.",

    closingLabel: "EMPLOYEE EXPERIENCE · UNILEVER",
    closingQuote:
      "Quando montei a oficina, pensei no que cada atividade precisava deixar para a seguinte. Os cartões ajudaram a escolher funcionalidades, os desenhos viraram cenas e, em Valinhos, pudemos observar nove pessoas tentando usar o que o grupo havia imaginado.",
  },
  en: {
    s01Label: "01 · Context and challenge",
    s01Title: "checking a payslip still meant asking for help.",
    s01Body: [
      "Without corporate email and struggling to remember passwords, some factory employees relied on colleagues or supervisors to check their payslips.",
      "In 2018, at Stefanini, I led discovery for a Unilever HR app. I brought HR, Payroll and Technology together to identify where employees got stuck and design a mobile alternative."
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
      { id: "consolidar", label: "Consolidate" },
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
    s04ToBeHeadline: "Why did my pay change this month?",

    s04ToBeLead: "An employee wants to check whether deductions have changed since last month. Here is how they could do that in the prototype.",
    s04ToBeTitle: "Five moments of the proposed experience",
    s04ToBeSteps: [
      { n: "01", t: "Access the app", d: "Choose Sign in or Create account on the welcome screen." },
      { n: "02", t: "Set up an account", d: "First-time users enter their details and confirm a password." },
      { n: "03", t: "Open My payments", d: "On the home screen, tap My payments to see the available records." },
      { n: "04", t: "Choose a period", d: "Select a year and month, then open the monthly payslip." },
      { n: "05", t: "Compare payslips", d: "Save the payslip and select the previous month to compare deductions." },
    ] satisfies StepItem[],
    s04ToBePhases: [
      {
        label: "Getting started",
        count: 2
      },
      {
        label: "Checking pay",
        count: 3
      }
    ],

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
        body: "Factory employees used different devices to check their payslips. Without company email access, some needed help from colleagues or supervisors.",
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
        body: "We compared HR products to see how each presented pay information.",
      },
      {
        label: "Our product…",
        body: "Access guidance bubble · payment history comparison · download or online view · simple payslip field explanations · single password · single layout · search area.",
      },
    ],
    s05VisionStatementLabel: "Vision statement",
    s05VisionStatement:
      "We designed UNA App to let employees check their payslips privately. They could look up what each field meant, compare previous months and download the document.",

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
      "At the factory, we observed nine participants using the prototype and listened to how they interpreted the screens. Across 22 scored questions, the weighted success rate was 86.6%.",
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
    s07Close: "Suggestions for future versions also revealed other situations where employees relied on HR staff.",

    s08Label: "08 · Results and continuous improvement",
    s08Title: "what happens after contacting HR?",

    s08Body: "In Valinhos, participants asked to track their requests. The independence we wanted for payslip access mattered in HR support too. People wanted to check the progress of a request themselves.",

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
      "We prioritized participant feedback and planned separate releases for annual income statements and benefits management.",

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
        <div className="una-screens">
          {[
            ["acesso", "Entrar ou criar uma conta", "Sign in or create an account"],
            ["periodo", "Selecionar o mês", "Select a month"],
            ["pagamentos", "Escolher o tipo de pagamento", "Choose a payment type"],
          ].map(([file, pt, en]) => (
            <figure key={file}>
              <img src={`/images/v2/unilever/${file}.webp`} width={480} height={852}
                alt="" loading="lazy" decoding="async" />
              <figcaption>{locale === "pt" ? pt : en}</figcaption>
            </figure>
          ))}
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

        <div className="mt-10 unilever-results">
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
        quote={<RiskMark closing text={copy.closingQuote} phrase={locale === "en" ? ["what each activity needed to leave behind for the next","watched nine people"] : ["o que cada atividade precisava deixar para a seguinte","observar nove pessoas"]} />}
        maxWidth="max-w-3xl"
        showSticker
      />
    </CaseStudyLayout>
  );
}
