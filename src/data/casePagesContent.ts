import type { Locale } from "../i18n/types";
import type {
  AbTestBlock,
  Fase,
  FunilItem,
  Impacto,
  Oportunidade,
  Pain,
  Persona,
  RuleBar,
  StepItem,
} from "../types/cases";
import type { CaseStudyConfig, MetaItem, ProfileItem, Step } from "../types/portfolio";

export type CaseStudyId =
  | "cashlog"
  | "claro"
  | "eskgo"
  | "unilever"
  | "etitulo"
  | "bbnk"
  | "gopan"
  | "trusthub"
  | "policia-federal"
  | "gerenciador-de-riscos-com-ai";

// ---------------------------------------------------------------------------
// Case study layout configs (header, meta, about, next)
// ---------------------------------------------------------------------------

export const caseStudyConfigs: Record<
  Locale,
  Record<CaseStudyId, CaseStudyConfig>
> = {
  pt: {
    cashlog: {
      id: "cashlog",
      path: "/cases/cashlog",
      accent: "#EC2A86",
      breadcrumb: "Cashlog · Raízen · 2018",
      kicker: "Estudo de caso · UX/UI Design",
      title: "Cashlog",
      titleAccent: " — Raízen",
      subtitle:
        "Pesquisa e design de interface para o Cashlog, plataforma da Raízen que usa machine learning para apoiar a aprovação de investimentos.",
      tags: ["UX Research", "UI Design", "Machine Learning", "MJV"],
      meta: [
        { k: "Papel", v: "UX / UI Designer" },
        { k: "Empresa", v: "MJV · Consultoria" },
        { k: "Cliente", v: "Raízen" },
        { k: "Período", v: "2018" },
        { k: "Entrevistas", v: "15 profissionais" },
        { k: "Perfis", v: "8 tipos de usuários" },
      ],
      about: [
        "Atuei como consultora de inovação, UX e UI na MJV para o projeto Cashlog da Raízen, uma das maiores empresas do setor energético do Brasil.",
        "O objetivo era projetar uma plataforma que usasse machine learning para otimizar a aprovação de demandas de linhas de investimento, atendendo a 8 perfis distintos de usuários — do colaborador operacional ao diretor — além de um painel administrativo para configuração do sistema.",
      ],
      next: { label: "Próximo: Cards Claro AMX →", path: "/cases/claro" },
    },
    claro: {
      id: "claro",
      path: "/cases/claro",
      accent: "#EC2A86",
      breadcrumb: "Cards AMX Claro · 2023–2024",
      kicker: "Estudo de caso · Service Design",
      title: "Cards ",
      titleAccent: "Claro AMX",
      subtitle:
        "Service Design para mapear os requisitos dos novos cards de venda do claro.com.br e facilitar a comparação de ofertas.",
      tags: [],
      meta: [
        { k: "Papel", v: "Service Designer" },
        { k: "Time", v: "DesignOps · Claro" },
        { k: "Período", v: "2023 – 2024" },
        { k: "Sessões", v: "8 reuniões" },
        { k: "Participantes", v: "12 a 45 pessoas" },
        { k: "Entregável", v: "Redesign dos Cards" },
      ],
      about: [
        "Como service designer no time de DesignOps da Claro, conduzi o discovery dos cards de venda do portal Claro.com.br.",
        "Minha tarefa era reunir as regras de negócio que cada área conhecia e ajudar o time a decidir o que o cliente precisava ver primeiro.",
      ],
      next: { label: "Próximo: eskgo. →", path: "/cases/eskgo" },
    },
    eskgo: {
      id: "eskgo",
      path: "/cases/eskgo",
      accent: "#EC2A86",
      breadcrumb: "eskgo. · AI Creative Builders · 2026",
      kicker: "Estudo de caso · Product Builder",
      title: "eskgo.",
      titleAccent: "",
      subtitle:
        "Direção criativa e desenvolvimento com IA de um app de finanças pessoais, da análise de requisitos à publicação na Vercel.",
      tags: ["Direção criativa", "Desenvolvimento com IA", "Banco de dados", "Vercel"],
      meta: [
        { k: "Papel", v: "Product Builder" },
        { k: "Workshop", v: "Do Design ao Deploy" },
        { k: "Escola", v: "AI Creative Builders" },
        { k: "Período", v: "Novembro 2026" },
        { k: "Duração", v: "2 dias" },
        {
          k: "Professor",
          v: "Lucas Marte",
        },
      ],
      about: [
        "No workshop Do Design ao Deploy, da AI Creative Builders, tive dois dias para transformar um briefing em um aplicativo de finanças pessoais.",
        "Como Product Builder, analisei os requisitos, pesquisei aplicativos de referência, defini a solução e a identidade visual, desenvolvi o aplicativo com apoio de IA, integrei o banco de dados e publiquei a aplicação na Vercel.",
      ],
      next: { label: "Próximo: e-Título (TSE) →", path: "/cases/etitulo" },
    },
    unilever: {
      id: "unilever",
      path: "/cases/unilever",
      accent: "#EC2A86",
      breadcrumb: "Unilever · Folha de pagamento · 2018",
      kicker: "Estudo de caso · Service Design",
      title: "Unilever",
      titleAccent: "",
      subtitle:
        "Facilitação do Product Discovery de uma plataforma de autosserviço para que funcionários das fábricas da Unilever consultem seus holerites.",
      tags: [
        "Service Design",
        "Product Discovery",
        "Design Sprint",
        "Lean Inception",
        "Employee Experience",
      ],
      meta: [
        { k: "Papel", v: "Service Designer · Facilitação" },
        { k: "Empresa", v: "Stefanini" },
        { k: "Cliente", v: "Unilever" },
        { k: "Período", v: "2018" },
        {
          k: "Entregáveis",
          v: "Design Sprint · Jornada TO-BE · Relatório do projeto",
        },
      ],
      headerStats: [
        { value: "14", label: "Dinâmicas metodológicas" },
        { value: "4", label: "Etapas de discovery" },
        { value: "9", label: "Participantes nos testes" },
      ],
      about: [
        "A concepção de uma plataforma digital de autosserviço voltada à autonomia dos funcionários operacionais da Unilever na consulta às suas informações de pagamento.",
        "Durante minha atuação no Studio Digital da Stefanini, fui responsável por estruturar e facilitar um processo de discovery que permitisse investigar essas necessidades, alinhar expectativas das áreas de negócio e validar hipóteses para a construção da plataforma.",
      ],
      next: { label: "Próximo: e-Título (TSE) →", path: "/cases/etitulo" },
    },
    etitulo: {
      id: "etitulo",
      path: "/cases/etitulo",
      accent: "#EC2A86",
      breadcrumb: "Tribunal Superior Eleitoral · 2026",
      kicker: "Estudo de caso · CX",
      title: "e-Título",
      titleAccent: "",
      subtitle:
        "Liderança da squad de CX e coordenação do Product Discovery para simplificar o primeiro acesso ao e-Título, app do título de eleitor digital.",
      tags: [
        "Service Design",
        "Discovery",
        "Acessibilidade",
        "As-Is / To-Be",
        "UX Research",
      ],
      meta: [
        { k: "Papel", v: "CX Lead" },
        { k: "Empresa", v: "Hitss / Claro Brasil" },
        { k: "Cliente", v: "Tribunal Superior Eleitoral" },
        { k: "Período", v: "2026" },
        {
          k: "Entregáveis",
          v: "Onboarding To-Be · personas · oportunidades",
        },
      ],
      about: [
        "Coordenei o cronograma das atividades de Product Discovery e liderei a squad de CX, formada por profissionais de UX Research e UX/UI.",
        "Outros profissionais da equipe ficaram responsáveis pela experiência visual e pelo design system do aplicativo.",
      ],
      headerStats: [
        { value: "11", label: "Problemas heurísticos" },
        { value: "12", label: "Benchmarkings" },
        { value: "8", label: "Jornadas as is analisadas" },
        { value: "37", label: "Questões de comunicação" },
        { value: "11", label: "Fricções na jornada de onboarding" },
        { value: "+57", label: "Oportunidades iniciais em todas jornadas" },
      ],
      next: { label: "Ver: Cashlog (Raízen) →", path: "/cases/cashlog" },
    },
    bbnk: {
      id: "bbnk",
      path: "/cases/bbnk",
      accent: "#EC2A86",
      breadcrumb: "BBNK · 2018 — 2019",
      kicker: "Estudo de caso · UX / UI",
      title: "Banco ",
      titleAccent: "BBNK",
      subtitle:
        "Consultoria de UX e UI para a plataforma bancária do BBNK, que permite a empresas oferecer serviços financeiros com marca própria.",
      tags: ["UX", "UI", "Inovação", "Fintech", "BaaS"],
      meta: [
        { k: "Papel", v: "Consultora de inovação, UX, UI" },
        { k: "Cliente", v: "BBNK" },
        { k: "Período", v: "2018 — 2019" },
        { k: "Entregável", v: "Produto digital / white label" },
      ],
      about: [
        "BBNK — O BANK, plataforma digital integrada de banking as a service e white label com entregas rápidas de produtos bancários.",
        "Atuei como consultora de inovação, UX e UI no desenho de uma experiência bancária minimalista, com navegação dinâmica e foco em operações rápidas e seguras.",
      ],
      next: { label: "Próximo: go!PAN →", path: "/cases/gopan" },
    },
    gopan: {
      id: "gopan",
      path: "/cases/gopan",
      accent: "#00AEEF",
      breadcrumb: "go!PAN · Banco Pan · Veículos",
      kicker: "Estudo de caso · Product Design",
      title: "go!",
      titleAccent: "PAN",
      subtitle:
        "Product Design para a simulação e o acompanhamento de propostas de financiamento de veículos no go!PAN, plataforma do Banco PAN.",
      tags: [
        "Product Design",
        "UX/UI",
        "Service Design",
        "Fintech",
        "Banco Pan",
      ],
      meta: [
        { k: "Papel", v: "Product Designer" },
        { k: "Cliente", v: "Banco Pan" },
        { k: "Produto", v: "go!PAN Veículos" },
        { k: "Contexto", v: "Tribo de Veículos · Parceiros e cliente final" },
      ],
      about: [
        "Fui Product Designer no pilar de veículos do Banco PAN, responsável pelas definições de design da stream de parceiros e clientes finais — transitando entre estratégia de produto, design de serviços e interfaces digitais.",
        "Principalmente no go!PAN, atuei em uma squad ágil com entregas priorizadas por sprint, alinhadas a Product Owners e ao GPM da tribo — do Discovery ao Delivery, com visão transversal das jornadas e interdependências do financiamento de veículos.",
      ],
      next: { label: "Próximo: TrustHub →", path: "/cases/trusthub" },
    },
    trusthub: {
      id: "trusthub",
      path: "/cases/trusthub",
      accent: "#EC2A86",
      breadcrumb: "TrustHub · Tritone · 2017 — 2018",
      kicker: "Estudo de caso · UX / UI",
      title: "Trust",
      titleAccent: "Hub",
      subtitle:
        "UX e UI para o histórico de movimentações e a gestão de favorecidos na conta digital da TrustHub para pequenas empresas.",
      tags: ["UX", "UI", "Fintech", "Arquitetura da Informação", "Tritone"],
      meta: [
        { k: "Papel", v: "UX/UI Designer" },
        { k: "Cliente", v: "TrustHub" },
        { k: "Empresa", v: "Tritone" },
        { k: "Período", v: "2017 — 2018" },
        {
          k: "Entregáveis",
          v: "Arquitetura da Informação · Design de Interface Web",
        },
      ],
      about: [
        "Na Tritone, atuei como UX/UI Designer, conduzindo a arquitetura da informação e o design da interface do site institucional e dos fluxos histórico de movimentações e gestão de favorecidos.",
        "A TrustHub é uma plataforma de conta 100% digital desenvolvida para simplificar a gestão financeira de pequenas empresas.",
      ],
      next: {
        label: "Próximo: Polícia Federal →",
        path: "/cases/policia-federal",
      },
    },
    "policia-federal": {
      id: "policia-federal",
      path: "/cases/policia-federal",
      accent: "#EC2A86",
      breadcrumb: "Polícia Federal · 2019",
      kicker: "Estudo de caso · Design de Serviço",
      title: "Polícia ",
      titleAccent: "Federal",
      subtitle:
        "Planejamento e facilitação de um workshop de Service Design para padronizar a distribuição e a renovação de computadores na Polícia Federal.",
      tags: [
        "Design de Serviço",
        "Facilitação",
        "Workshop",
        "Jornada AS IS / TO BE",
        "Polícia Federal",
      ],
      meta: [
        { k: "Papel", v: "Roteirização · Facilitação · Design de Serviço" },
        { k: "Cliente", v: "Polícia Federal" },
        { k: "Período", v: "2019" },
        {
          k: "Entregáveis",
          v: "Jornada AS IS · How Might We · Jornada TO BE · Backlog",
        },
      ],
      about: [
        "Atuei na roteirização e facilitação do Workshop de Padronização de Computadores da Polícia Federal, conduzindo o Design de Serviço para alinhar especialistas de diversas regiões em torno de um modelo nacional de disponibilização de equipamentos.",
        "O workshop reuniu representantes da instituição para revisar o processo atual, identificar oportunidades e construir, de forma colaborativa, a jornada futura de recebimento, distribuição e renovação de computadores.",
      ],
      next: {
        label: "Próximo: RiskAI →",
        path: "/cases/gerenciador-de-riscos-com-ai",
      },
    },
    "gerenciador-de-riscos-com-ai": {
      id: "gerenciador-de-riscos-com-ai",
      path: "/cases/gerenciador-de-riscos-com-ai",
      accent: "#EC2A86",
      breadcrumb: "RiskAI · Petrobras · HITSS / Claro Empresas · 2025",
      kicker: "Estudo de caso · Service Design",
      title: "RiskAI",
      titleAccent: " — Petrobras",
      subtitle:
        "Service Design para mapear como a Petrobras avalia riscos e definir onde um assistente de IA poderia apoiar os analistas.",
      tags: [
        "Service Design",
        "Lean Inception",
        "Product Canvas",
        "IA / RAG",
        "Petrobras",
        "HITSS / Claro Empresas",
      ],
      meta: [
        { k: "Papel", v: "CX Lead · Service Design" },
        { k: "Empresa", v: "Claro Empresas" },
        { k: "Cliente", v: "Petrobras" },
        { k: "Período", v: "2025" },
      ],
      headerStats: [
        { value: "5", label: "Torres de risco" },
        { value: "15", label: "Personas" },
        { value: "6,2", label: "CES médio" },
      ],
      about: [
        "O RiskAI nasceu para unificar a gestão de riscos da Petrobras: discovery com as cinco torres, Product Canvas, blueprint TO-BE conversacional e validação com CES 6,2 — seguido de um roadmap evolutivo de 60+ épicos.",
      ],
      next: { label: "Ver: Cashlog (Raízen) →", path: "/cases/cashlog" },
    },
  },
  en: {
    cashlog: {
      id: "cashlog",
      path: "/cases/cashlog",
      accent: "#EC2A86",
      breadcrumb: "Cashlog · Raízen · 2018",
      kicker: "Case study · UX/UI Design",
      title: "Cashlog",
      titleAccent: " — Raízen",
      subtitle:
        "UX research and interface design for Cashlog, a Raízen platform that uses machine learning to support investment approvals.",
      tags: ["UX Research", "UI Design", "Machine Learning", "MJV"],
      meta: [
        { k: "Role", v: "UX / UI Designer" },
        { k: "Company", v: "MJV · Consulting" },
        { k: "Client", v: "Raízen" },
        { k: "Period", v: "2018" },
        { k: "Interviews", v: "15 professionals" },
        { k: "Profiles", v: "8 user types" },
      ],
      about: [
        "I worked as an innovation, UX, and UI consultant at MJV on the Cashlog project for Raízen, one of Brazil's largest energy companies.",
        "The goal was to design a platform that uses machine learning to optimize investment line demand approval, serving 8 distinct user profiles — from operational staff to directors — plus an admin panel for system configuration.",
      ],
      next: { label: "Next: Claro AMX Cards →", path: "/cases/claro" },
    },
    claro: {
      id: "claro",
      path: "/cases/claro",
      accent: "#EC2A86",
      breadcrumb: "Claro AMX Cards · 2023–2024",
      kicker: "Case study · Service Design",
      title: "Claro AMX ",
      titleAccent: "Cards",
      subtitle:
        "Service design to map requirements for new sales cards on claro.com.br and define how customers compare offers.",
      tags: [],
      meta: [
        { k: "Role", v: "Service Designer" },
        { k: "Team", v: "DesignOps · Claro" },
        { k: "Period", v: "2023 – 2024" },
        { k: "Sessions", v: "8 meetings" },
        { k: "Participants", v: "12 to 45 people" },
        { k: "Deliverable", v: "Card redesign" },
      ],
      about: [
        "As a service designer on Claro’s DesignOps team, I led discovery for the sales cards on Claro.com.br.",
        "I brought together business rules from across the company and helped the team decide what customers should see first.",
      ],
      next: { label: "Next: eskgo. →", path: "/cases/eskgo" },
    },
    eskgo: {
      id: "eskgo",
      path: "/cases/eskgo",
      accent: "#EC2A86",
      breadcrumb: "eskgo. · AI Creative Builders · 2026",
      kicker: "Case study · Product Builder",
      title: "eskgo.",
      titleAccent: "",
      subtitle:
        "Creative direction and AI-assisted development of a personal finance app, from requirements analysis to deployment on Vercel.",
      tags: ["Creative direction", "AI-assisted development", "Database integration", "Vercel"],
      meta: [
        { k: "Role", v: "Product Builder" },
        { k: "Workshop", v: "Do Design ao Deploy" },
        { k: "School", v: "AI Creative Builders" },
        { k: "Period", v: "November 2026" },
        { k: "Duration", v: "2 days" },
        {
          k: "Instructor",
          v: "Lucas Marte",
        },
      ],
      about: [
        "At AI Creative Builders’ Do Design ao Deploy workshop, I had two days to turn a brief into a personal finance app.",
        "As Product Builder, I analyzed requirements, benchmarked finance apps, defined the solution and its visual identity, developed the app with AI tools, connected it to a database and deployed it to Vercel.",
      ],
      next: { label: "Next: e-Título (TSE) →", path: "/cases/etitulo" },
    },
    unilever: {
      id: "unilever",
      path: "/cases/unilever",
      accent: "#EC2A86",
      breadcrumb: "Unilever · Payroll · 2018",
      kicker: "Case study · Service Design",
      title: "Unilever",
      titleAccent: "",
      subtitle: "Facilitation of product discovery for a self-service platform where Unilever factory workers can check their payslips.",
      tags: [
        "Service Design",
        "Product Discovery",
        "Design Sprint",
        "Lean Inception",
        "Employee Experience",
      ],
      meta: [
        { k: "Role", v: "Service Designer · Facilitation" },
        { k: "Company", v: "Stefanini" },
        { k: "Client", v: "Unilever" },
        { k: "Period", v: "2018" },
        {
          k: "Deliverables",
          v: "Design Sprint · TO-BE journey · Project report",
        },
      ],
      headerStats: [
        { value: "14", label: "Methodological dynamics" },
        { value: "4", label: "Discovery stages" },
        { value: "9", label: "Usability participants" },
      ],
      about: [
        "The conception of a digital self-service platform aimed at giving Unilever factory workers autonomy when checking their payment information.",
        "During my time at Stefanini’s Digital Studio, I structured and facilitated a discovery process to investigate those needs, align business expectations and validate hypotheses for building the platform.",
      ],
      next: { label: "Next: e-Título (TSE) →", path: "/cases/etitulo" },
    },
    etitulo: {
      id: "etitulo",
      path: "/cases/etitulo",
      accent: "#EC2A86",
      breadcrumb: "Superior Electoral Court · 2026",
      kicker: "Case study · CX",
      title: "e-Título",
      titleAccent: "",
      subtitle:
        "CX squad leadership and product discovery coordination to simplify registration and first-time access to Brazil’s e-Título digital voter ID app.",
      tags: [
        "Service Design",
        "Discovery",
        "Accessibility",
        "As-Is / To-Be",
        "UX Research",
      ],
      meta: [
        { k: "Role", v: "CX Lead" },
        { k: "Company", v: "Hitss / Claro Brasil" },
        { k: "Client", v: "Superior Electoral Court (TSE)" },
        { k: "Period", v: "2026" },
        {
          k: "Deliverables",
          v: "To-Be onboarding · personas · opportunities",
        },
      ],
      about: [
        "I coordinated the product discovery schedule and led a CX squad of UX researchers and UX/UI designers.",
        "Other team members were responsible for the app’s visual experience and design system.",
      ],
      headerStats: [
        { value: "11", label: "Heuristic problems" },
        { value: "12", label: "Benchmarks" },
        { value: "8", label: "As-is journeys analyzed" },
        { value: "37", label: "Communication issues" },
        { value: "11", label: "Onboarding journey frictions" },
        { value: "+57", label: "Initial opportunities across all journeys" },
      ],
      next: { label: "View: Cashlog (Raízen) →", path: "/cases/cashlog" },
    },
    bbnk: {
      id: "bbnk",
      path: "/cases/bbnk",
      accent: "#EC2A86",
      breadcrumb: "BBNK · 2018 — 2019",
      kicker: "Case study · UX / UI",
      title: "BBNK ",
      titleAccent: "Bank",
      subtitle:
        "UX and UI consulting for BBNK’s banking platform, which lets companies offer financial services under their own brand.",
      tags: ["UX", "UI", "Innovation", "Fintech", "BaaS"],
      meta: [
        { k: "Role", v: "Innovation, UX & UI consultant" },
        { k: "Client", v: "BBNK" },
        { k: "Period", v: "2018 — 2019" },
        { k: "Deliverable", v: "Digital product / white label" },
      ],
      about: [
        "BBNK — THE BANK, an integrated digital banking-as-a-service and white-label platform with fast delivery of banking products.",
        "I worked as an innovation, UX, and UI consultant designing a minimal banking experience with dynamic navigation and a focus on fast, secure operations.",
      ],
      next: { label: "Next: go!PAN →", path: "/cases/gopan" },
    },
    gopan: {
      id: "gopan",
      path: "/cases/gopan",
      accent: "#00AEEF",
      breadcrumb: "go!PAN · Banco Pan · Vehicles",
      kicker: "Case study · Product Design",
      title: "go!",
      titleAccent: "PAN",
      subtitle:
        "Product design for vehicle financing simulations and application tracking on Banco PAN’s go!PAN platform.",
      tags: [
        "Product Design",
        "UX/UI",
        "Service Design",
        "Fintech",
        "Banco Pan",
      ],
      meta: [
        { k: "Role", v: "Product Designer" },
        { k: "Client", v: "Banco Pan" },
        { k: "Product", v: "go!PAN Veículos" },
        { k: "Context", v: "Vehicles tribe · Partners and end customers" },
      ],
      about: [
        "I was Product Designer on Banco PAN’s vehicles pillar, owning design decisions for the partner and end-customer stream — moving between product strategy, service design and digital interfaces.",
        "Primarily on go!PAN, I worked in an agile squad with sprint-prioritized deliveries, aligned with Product Owners and the tribe’s GPM — from Discovery to Delivery, with a transversal view of journeys and interdependencies in vehicle financing.",
      ],
      next: { label: "Next: TrustHub →", path: "/cases/trusthub" },
    },
    trusthub: {
      id: "trusthub",
      path: "/cases/trusthub",
      accent: "#EC2A86",
      breadcrumb: "TrustHub · Tritone · 2017 — 2018",
      kicker: "Case study · UX / UI",
      title: "Trust",
      titleAccent: "Hub",
      subtitle:
        "Information architecture and UI design for transaction history and payee management in TrustHub’s small business banking account.",
      tags: ["UX", "UI", "Fintech", "Information Architecture", "Tritone"],
      meta: [
        { k: "Role", v: "UX/UI Designer" },
        { k: "Client", v: "TrustHub" },
        { k: "Company", v: "Tritone" },
        { k: "Period", v: "2017 — 2018" },
        {
          k: "Deliverables",
          v: "Information Architecture · Web Interface Design",
        },
      ],
      about: [
        "At Tritone, I worked as UX/UI Designer, leading information architecture and interface design for the institutional site and the transaction history and recipient-management flows.",
        "TrustHub is a fully digital account platform designed to simplify financial management for small businesses.",
      ],
      next: {
        label: "Next: Federal Police →",
        path: "/cases/policia-federal",
      },
    },
    "policia-federal": {
      id: "policia-federal",
      path: "/cases/policia-federal",
      accent: "#EC2A86",
      breadcrumb: "Federal Police · 2019",
      kicker: "Case study · Service Design",
      title: "Federal ",
      titleAccent: "Police",
      subtitle:
        "Planning and facilitation of a service design workshop to standardize computer distribution and replacement across Brazil’s Federal Police.",
      tags: [
        "Service Design",
        "Facilitation",
        "Workshop",
        "AS-IS / TO-BE Journey",
        "Federal Police",
      ],
      meta: [
        { k: "Role", v: "Scripting · Facilitation · Service Design" },
        { k: "Client", v: "Federal Police" },
        { k: "Period", v: "2019" },
        {
          k: "Deliverables",
          v: "AS-IS Journey · How Might We · TO-BE Journey · Backlog",
        },
      ],
      about: [
        "I led scripting and facilitation for the Federal Police Computer Standardization Workshop, using Service Design to align specialists from many regions around a national model for making equipment available.",
        "The workshop brought institutional representatives together to review the current process, identify opportunities, and collaboratively build the future journey for receiving, distributing, and renewing computers.",
      ],
      next: {
        label: "Next: RiskAI →",
        path: "/cases/gerenciador-de-riscos-com-ai",
      },
    },
    "gerenciador-de-riscos-com-ai": {
      id: "gerenciador-de-riscos-com-ai",
      path: "/cases/gerenciador-de-riscos-com-ai",
      accent: "#EC2A86",
      breadcrumb: "RiskAI · Petrobras · HITSS / Claro Empresas · 2025",
      kicker: "Case study · Service Design",
      title: "RiskAI",
      titleAccent: " — Petrobras",
      subtitle:
        "Service design to map how Petrobras assesses risk and identify where an AI assistant could support analysts.",
      tags: [
        "Service Design",
        "Lean Inception",
        "Product Canvas",
        "AI / RAG",
        "Petrobras",
        "HITSS / Claro Empresas",
      ],
      meta: [
        { k: "Role", v: "CX Lead · Service Design" },
        { k: "Company", v: "Claro Empresas" },
        { k: "Client", v: "Petrobras" },
        { k: "Period", v: "2025" },
      ],
      headerStats: [
        { value: "5", label: "Risk towers" },
        { value: "15", label: "Personas" },
        { value: "6.2", label: "Avg. CES" },
      ],
      about: [
        "RiskAI was built to unify Petrobras risk management: discovery across five towers, Product Canvas, conversational TO-BE blueprint and CES 6.2 validation — followed by an evolutionary roadmap of 60+ epics.",
      ],
      next: { label: "View: Cashlog (Raízen) →", path: "/cases/cashlog" },
    },
  },
};

// ---------------------------------------------------------------------------
// Sidebar step labels (portfolio.ts)
// ---------------------------------------------------------------------------

export const cashlogStepsContent: Record<Locale, Step[]> = {
  pt: [
    { n: "01", label: "Desafio Raízen" },
    { n: "02", label: "Pesquisa e imersão" },
    { n: "03", label: "Definição e síntese" },
    { n: "04", label: "Ideação e co-criação" },
    { n: "05", label: "Prototipação alta fidelidade" },
  ],
  en: [
    { n: "01", label: "The Raízen challenge" },
    { n: "02", label: "Research and immersion" },
    { n: "03", label: "Definition and synthesis" },
    { n: "04", label: "Ideation and co-creation" },
    { n: "05", label: "High-fidelity prototyping" },
  ],
};

export const claroStepsContent: Record<Locale, Step[]> = {
  pt: [
    { n: "01", label: "Contexto e alinhamento" },
    { n: "02", label: "Objetivos e cenários de uso" },
    { n: "03", label: "Premissas, restrições e riscos" },
    { n: "04", label: "Diagrama de alvo" },
    { n: "05", label: "MVP Canvas" },
    { n: "06", label: "Co-criação com o e-commerce" },
  ],
  en: [
    { n: "01", label: "Context and initial alignment" },
    { n: "02", label: "Goals and use scenarios" },
    { n: "03", label: "Assumptions, constraints, and risks" },
    { n: "04", label: "Target diagram" },
    { n: "05", label: "MVP Canvas" },
    { n: "06", label: "Co-creation with e-commerce" },
  ],
};

// ---------------------------------------------------------------------------
// caseStudies.ts display strings — Cashlog
// ---------------------------------------------------------------------------

export type CashlogCaseDataContent = {
  perfis: ProfileItem[];
  descobertas: string[];
  diretrizes: { n: string; d: string }[];
  quote: string;
  researchImgAlt: string;
  wireframeAlts: string[];
  uiScreenAlts: string[];
};

export const cashlogCaseDataContent: Record<Locale, CashlogCaseDataContent> = {
  pt: {
    perfis: [
      { t: "Gestor de Finanças", d: "Aprovação financeira" },
      { t: "Gerente de Área", d: "Aprovação técnica" },
      { t: "Gestor de Negócios", d: "Prospecção e alocação" },
      { t: "Analista", d: "Validação de dados" },
      { t: "Priorizador", d: "Fila de demandas" },
      { t: "Colaborador", d: "Entrada de dados" },
      { t: "Administrador", d: "Gestão do sistema" },
      { t: "Coordenador de Área", d: "Planejamento geral" },
    ],
    descobertas: [
      "Processo manual e desconectado entre as áreas",
      "Ausência de critérios unificados de priorização",
      "Falta de visibilidade do status das aprovações",
      "Duplicidade de inputs e retrabalho frequente",
    ],
    diretrizes: [
      {
        n: "01",
        d: "Facilitar o input de dados, tornando mais otimizado o processo de envio de novas demandas.",
      },
      {
        n: "02",
        d: "Otimizar novas solicitações a partir da predição de dados baseados no histórico de pedidos.",
      },
      {
        n: "03",
        d: "Fornecer dados mais analíticos e feedbacks dinâmicos dos status das solicitações.",
      },
    ],
    quote:
      "O projeto Cashlog foi uma oportunidade de aplicar UX em uma complexidade operacional, onde a interface precisava ser ao mesmo tempo intuitiva para colaboradores operacionais e poderosa o suficiente para suportar as decisões estratégicas de diretores em múltiplas áreas de negócio.",
    researchImgAlt:
      "Imersão com stakeholders Raízen durante o discovery do Cashlog",
    wireframeAlts: [
      "UI — dashboard de gestão financeira Cashlog",
      "UI — criação de demanda (tancagem) no Cashlog",
      "UI — acompanhamento da demanda enviada no Cashlog",
      "UI — priorização de propostas no Cashlog",
    ],
    uiScreenAlts: [
      "UI em alta fidelidade — dashboard de gestão financeira Cashlog",
      "UI em alta fidelidade — tela do priorizador Cashlog",
      "UI em alta fidelidade — criação de demanda Cashlog",
    ],
  },
  en: {
    perfis: [
      { t: "Finance Manager", d: "Financial approval" },
      { t: "Area Manager", d: "Technical approval" },
      { t: "Business Manager", d: "Prospecting and allocation" },
      { t: "Analyst", d: "Data validation" },
      { t: "Prioritizer", d: "Demand queue" },
      { t: "Collaborator", d: "Data entry" },
      { t: "Administrator", d: "System management" },
      { t: "Area Coordinator", d: "Overall planning" },
    ],
    descobertas: [
      "Manual, disconnected process across business areas",
      "No unified prioritization criteria",
      "Lack of visibility into approval status",
      "Duplicate inputs and frequent rework",
    ],
    diretrizes: [
      {
        n: "01",
        d: "Streamline data input to make submitting new demands more efficient.",
      },
      {
        n: "02",
        d: "Optimize new requests through data prediction based on order history.",
      },
      {
        n: "03",
        d: "Provide more analytical data and dynamic feedback on request status.",
      },
    ],
    quote:
      "The Cashlog project was an opportunity to apply UX to operational complexity, where the interface needed to be intuitive for operational staff and powerful enough to support strategic decisions by directors across multiple business areas.",
    researchImgAlt:
      "Immersion with Raízen stakeholders during Cashlog discovery",
    wireframeAlts: [
      "UI — Cashlog financial management dashboard",
      "UI — demand creation (tankage) in Cashlog",
      "UI — demand tracking confirmation in Cashlog",
      "UI — proposal prioritization in Cashlog",
    ],
    uiScreenAlts: [
      "High-fidelity UI — Cashlog financial management dashboard",
      "High-fidelity UI — Cashlog prioritizer screen",
      "High-fidelity UI — Cashlog demand creation",
    ],
  },
};

// ---------------------------------------------------------------------------
// caseStudies.ts display strings — Claro
// ---------------------------------------------------------------------------

export type ClaroCaseDataContent = {
  perfis: string[];
  funil: FunilItem[];
  macro: string[];
  comp: string[];
  premissas: string[];
  restricoes: string[];
  riscos: string[];
  regrasP: RuleBar[];
  regrasS: RuleBar[];
  regrasT: RuleBar[];
  resultados: string[];
  metricas: string[];
  quote: string;
  reqImgAlt: string;
  cardAlts: string[];
};

export const claroCaseDataContent: Record<Locale, ClaroCaseDataContent> = {
  pt: {
    perfis: [
      "Gerentes de Produto",
      "Squad Leads",
      "Product Managers",
      "Product Owners",
      "Tech Leads",
      "Lead de CX",
      "Product Designers",
    ],
    funil: [
      { s: "Kick Off", n: 42, d: "Abertura e contexto", w: "100%" },
      { s: "Sessão 1", n: 45, d: "Objetivos e premissas", w: "100%" },
      { s: "Sessão 2", n: 29, d: "Diagrama de Alvo + Zen Voting", w: "64%" },
      { s: "Reunião Final", n: 12, d: "Fechamento do ranking", w: "27%" },
    ],
    macro: [
      "Aparelho",
      "Combo PF",
      "Combo PME",
      "Celular",
      "Fixo",
      "Internet",
      "TV / OTT",
      "Acessórios",
    ],
    comp: ["Vitrine / Carrinho", "Preço", "Regras gerais"],
    premissas: [
      "Distinção visual entre os segmentos PME e PF",
      "Acessibilidade e modularidade para todos os cenários de card",
      "Padronização de taxonomia para CTAs, títulos e subtítulos",
      "No e-commerce, o book de marketing determina todos os atributos do produto",
    ],
    restricoes: [
      "Abordagem mobile first",
      "Máximo de um CTA primário por card",
      "Safe área vertical — card não ultrapassa um scroll",
    ],
    riscos: [
      "Falta de padronização na taxonomia de nomes de planos",
      "Limitação dos sistemas SAP e MIND para contemplar todas as informações",
      "Processo ainda manual; ideal seria automatizado para todos os canais",
      "Necessidade de manter engajamento dos times do discovery até o handoff",
    ],
    regrasP: [
      { t: "Preço", v: 16, pct: "100%" },
      { t: "Características e nome do plano", v: 13, pct: "81%" },
      { t: "CTA assinar / comprar / agendar visita", v: 12, pct: "75%" },
      { t: "CTA ver detalhes", v: 8, pct: "50%" },
      { t: "Apps inclusos no plano", v: 6, pct: "38%" },
      { t: "Cupom de desconto", v: 4, pct: "25%" },
    ],
    regrasS: [
      { t: "Detalhes do plano", v: 7, pct: "44%" },
      { t: "Bônus adicional + serviços adicionais", v: 5, pct: "31%" },
    ],
    regrasT: [
      { t: "Serviços adicionais ao plano", v: 5, pct: "31%" },
      { t: "CTA compra em débito automático / boleto", v: 4, pct: "25%" },
      { t: "Informativo de desconto de/por", v: 4, pct: "25%" },
    ],
    resultados: [
      "Jornadas unificadas nos sites e e-commerce",
      "Aderência aos padrões de marca Claro",
      "Engajamento dos times de negócio e design no uso dos componentes",
      "Adoção por parceiros da Claro em suas comunicações online",
    ],
    metricas: [
      "CSAT",
      "CES",
      "TNPS",
      "Taxa de conversão",
      "Taxa de abandono",
      "Produtividade das equipes",
    ],
    quote:
      "Esse projeto ilustra bem o tipo de trabalho que faço como service designer dentro de um time multidisciplinar: conduzir dinâmicas com grupos numerosos e transformar conhecimento disperso sobre regras de negócio em artefatos de decisão que orientam com clareza as etapas seguintes do processo de design.",
    reqImgAlt:
      "Diagrama de requisitos do card por ordem de disposição, com prioridades primárias, secundárias e terciárias",
    cardAlts: [
      "Card Combo PF — 500 Mega com Globoplay e Pós 50 Giga",
      "Card Combo PF — 500 Mega, R$ 189,90/mês",
      "Card Combo PME — 400 Mega para empresas, R$ 119,90/mês",
      "Card Plano celular — 15GB + 5GB de bônus, plano controle",
      "Card Telefone fixo — Ilimitado Brasil total, R$ 30,90/mês",
      "Card TV — 4K Claro tv+ com Paramount+ e Globoplay",
      "Card Aparelho — Samsung Galaxy A54 5G 256GB",
      "Card Acessório — Apple AirPod, R$ 1.529,90",
    ],
  },
  en: {
    perfis: [
      "Product Leads",
      "Squad Leads",
      "Product Managers",
      "Product Owners",
      "Tech Leads",
      "CX Lead",
      "Product Designers",
    ],
    funil: [
      { s: "Kick Off", n: 42, d: "Opening and context", w: "100%" },
      { s: "Session 1", n: 45, d: "Goals and assumptions", w: "100%" },
      { s: "Session 2", n: 29, d: "Target Diagram + Zen Voting", w: "64%" },
      { s: "Final Meeting", n: 12, d: "Ranking closure", w: "27%" },
    ],
    macro: [
      "Device",
      "Consumer Combo",
      "SMB Combo",
      "Mobile",
      "Landline",
      "Internet",
      "TV / OTT",
      "Accessories",
    ],
    comp: ["Showcase / Cart", "Price", "General rules"],
    premissas: [
      "Visual distinction between SMB and consumer segments",
      "Accessibility and modularity for all card scenarios",
      "Standardized taxonomy for CTAs, titles, and subtitles",
      "In e-commerce, the marketing book defines all product attributes",
    ],
    restricoes: [
      "Mobile-first approach",
      "Maximum of one primary CTA per card",
      "Vertical safe area — card must not exceed one scroll",
    ],
    riscos: [
      "Lack of standardization in plan naming taxonomy",
      "SAP and MIND system limitations for displaying all information",
      "Process still manual; ideally automated across all channels",
      "Need to maintain discovery team engagement through handoff",
    ],
    regrasP: [
      { t: "Price", v: 16, pct: "100%" },
      { t: "Plan features and name", v: 13, pct: "81%" },
      { t: "Subscribe / buy / schedule visit CTA", v: 12, pct: "75%" },
      { t: "View details CTA", v: 8, pct: "50%" },
      { t: "Apps included in plan", v: 6, pct: "38%" },
      { t: "Discount coupon", v: 4, pct: "25%" },
    ],
    regrasS: [
      { t: "Plan details", v: 7, pct: "44%" },
      { t: "Additional bonus + add-on services", v: 5, pct: "31%" },
    ],
    regrasT: [
      { t: "Plan add-on services", v: 5, pct: "31%" },
      { t: "Auto-debit / boleto purchase CTA", v: 4, pct: "25%" },
      { t: "From/to discount label", v: 4, pct: "25%" },
    ],
    resultados: [
      "Unified journeys across websites and e-commerce",
      "Adherence to Claro brand standards",
      "Business and design team engagement with components",
      "Adoption by Claro partners in their online communications",
    ],
    metricas: [
      "CSAT",
      "CES",
      "TNPS",
      "Conversion rate",
      "Abandonment rate",
      "Team productivity",
    ],
    quote:
      "This project illustrates the kind of work I do as a service designer within a multidisciplinary team: facilitating sessions with large groups and turning scattered business rule knowledge into decision artifacts that clearly guide the next stages of the design process.",
    reqImgAlt:
      "Card requirements diagram by display order, with primary, secondary, and tertiary priorities",
    cardAlts: [
      "Consumer Combo card — 500 Mbps with Globoplay and 50 GB postpaid",
      "Consumer Combo card — 500 Mbps, R$ 189.90/month",
      "SMB Combo card — 400 Mbps for businesses, R$ 119.90/month",
      "Mobile plan card — 15GB + 5GB bonus, control plan",
      "Landline card — Unlimited Brazil total, R$ 30.90/month",
      "TV card — 4K Claro tv+ with Paramount+ and Globoplay",
      "Device card — Samsung Galaxy A54 5G 256GB",
      "Accessory card — Apple AirPod, R$ 1,529.90",
    ],
  },
};

// ---------------------------------------------------------------------------
// caseStudies.ts display strings — A/B tests
// ---------------------------------------------------------------------------

export type AbtestCaseDataContent = {
  closingQuote: string;
  tests: Omit<AbTestBlock, "image" | "imageFirst">[];
};

export const abtestCaseDataContent: Record<Locale, AbtestCaseDataContent> = {
  pt: {
    closingQuote:
      "Design que se prova no número: cada decisão de interface amarrada a uma hipótese e a uma métrica de negócio.",
    tests: [
      {
        label: "Teste 01 · Hub Claro TV+",
        title:
          "Hipótese: um novo Hub de Claro TV+ gera mais conversão de pedido e engajamento.",
        duration: "30 dias",
        device: "Desktop e mobile",
        metric: "Conclusão de pedido com TV",
        result: "+19%",
        resultLabel: "no número de pedidos com TV",
        imageAlt:
          "Split test do Hub Claro TV+ — original x variante, resultado +19% em pedidos com TV",
      },
      {
        label: "Teste 02 · Página de Atendimento",
        title:
          "Hipótese: uma nova página de Atendimento, criada com base em CSAT e testes A/B, gera mais engajamento.",
        duration: "42 dias",
        device: "Desktop e mobile",
        metric: "Interação com a página",
        result: "+38%",
        resultLabel: "de interação com cards e shortcuts",
        imageAlt:
          "Split test da página de Atendimento da Claro — resultado +38% de interação com cards e shortcuts",
      },
    ],
  },
  en: {
    closingQuote:
      "Design proven by the numbers: every interface decision tied to a hypothesis and a business metric.",
    tests: [
      {
        label: "Test 01 · Claro TV+ Hub",
        title:
          "Hypothesis: a new Claro TV+ Hub drives more order conversion and engagement.",
        duration: "30 days",
        device: "Desktop and mobile",
        metric: "TV order completion",
        result: "+19%",
        resultLabel: "in TV order volume",
        imageAlt:
          "Claro TV+ Hub split test — original vs. variant, +19% result in TV orders",
      },
      {
        label: "Test 02 · Support Page",
        title:
          "Hypothesis: a new Support page, built on CSAT insights and A/B tests, drives more engagement.",
        duration: "42 days",
        device: "Desktop and mobile",
        metric: "Page interaction",
        result: "+38%",
        resultLabel: "interaction with cards and shortcuts",
        imageAlt:
          "Claro Support page split test — +38% interaction with cards and shortcuts",
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// caseStudies.ts display strings — e-Título
// ---------------------------------------------------------------------------

export type EtituloAsIsStage = {
  title: string;
  action: string;
  pain: string | null;
  emotion: string;
};

export type EtituloAsIsPhase = {
  label: string;
  stages: EtituloAsIsStage[];
};

export type EtituloVerbatim = {
  quote: string;
  source: string;
  emotion: string;
};

export type EtituloImmersionLens = {
  t: string;
  d: string;
};

export type EtituloCaseDataContent = {
  overviewImgAlt: string;
  impacto: Impacto[];
  fases: Fase[];
  personas: Persona[];
  pains: Pain[];
  steps: StepItem[];
  oportunidades: Oportunidade[];
  asIsJourney: EtituloAsIsPhase[];
  verbatims: EtituloVerbatim[];
  heuristicIssues: EtituloImmersionLens[];
  communicationLenses: EtituloImmersionLens[];
  marketPractices: EtituloImmersionLens[];
};

export const etituloCaseDataContent: Record<Locale, EtituloCaseDataContent> = {
  pt: {
    overviewImgAlt:
      "Capa do case e-Título — TSE · Service Design e redesenho da jornada de onboarding",
    impacto: [
      {
        n: "01",
        t: "Decisões de roadmap mais orientadas à experiência do cidadão",
      },
      {
        n: "02",
        t: "Redução de erros, retrabalho e pressão sobre canais de suporte",
      },
      {
        n: "03",
        t: "Aumento da confiança institucional no serviço digital",
      },
      {
        n: "04",
        t: "Evolução do e-Título como plataforma central da cidadania digital",
      },
    ],
    fases: [
      {
        n: "01",
        t: "Discovery",
        d: "Entender o problema de forma sistêmica, a partir de dados, pessoas e concorrência.",
        m: [
          "Análise competitiva",
          "Pesquisa",
          "Análise Heurística",
          "Comunicação comparada",
        ],
      },
      {
        n: "02",
        t: "Definição",
        d: "Transformar achados dispersos em insights acionáveis para tomada de decisão.",
        m: ["Jornada As-Is", "Personas", "Insights-chave"],
      },
      {
        n: "03",
        t: "Ideação",
        d: "Co-criar a nova jornada com o time multidisciplinar e a Justiça Eleitoral.",
        m: ["Workshops", "Jornada To-Be", "UI Design"],
      },
      {
        n: "04",
        t: "Validação",
        d: "Confrontar as hipóteses com eleitores reais e priorizar melhorias contínuas.",
        m: ["Testes de usabilidade", "Árvores de Oportunidades"],
      },
    ],
    personas: [
      {
        nome: "Eleitor Jovem (Digitalmente Conectado)",
        meta: "Nativo digital · busca objetividade",
        tags: ["Mobile-first", "Eficiência"],
        quote:
          "Acho que tem muita informação nesse app, podia ser mais direto.",
        mot: "Quer resolver rápido, sem ruído de interface.",
        obj: "Cumprir tarefas eleitorais com o mínimo de fricção.",
        img: "/images/v2/etitulo/personas/jovem.png",
        imgAlt: "Persona Eleitor Jovem — digitalmente conectado",
      },
      {
        nome: "Eleitor Eventual (ou Obrigatório)",
        meta: "Uso pontual · justificativa",
        tags: ["Justificativa", "Urgência"],
        quote:
          "Esqueci completamente da eleição, agora preciso justificar.",
        mot: "Precisa regularizar a situação eleitoral sob pressão de prazo.",
        obj: "Justificar ausência sem atrito ou recomeço de fluxo.",
        img: "/images/v2/etitulo/personas/eventual.png",
        imgAlt: "Persona Eleitor Eventual — uso obrigatório pontual",
      },
      {
        nome: "Eleitor Idoso (ou com Baixa Familiaridade Digital)",
        meta: "Baixa afinidade digital · autonomia",
        tags: ["Simplicidade", "Autonomia"],
        quote:
          "Esse aplicativo tem que ser simples, porque não entendo de tecnologia.",
        mot: "Busca praticidade sem depender de outras pessoas.",
        obj: "Concluir tarefas eleitorais com orientação clara e previsível.",
        img: "/images/v2/etitulo/personas/idoso.png",
        imgAlt:
          "Persona Eleitor Idoso — baixa familiaridade digital",
      },
      {
        nome: "Eleitor PcD (Pessoa com Deficiência)",
        meta: "Acessibilidade · navegação assistida",
        tags: ["A11y", "Voz", "Leitor de tela"],
        quote:
          "Preciso de uma opção de voz para me ajudar a navegar no app",
        mot: "Precisa de canais e modos de interação acessíveis por padrão.",
        obj: "Navegar e concluir tarefas com autonomia assistida.",
        img: "/images/v2/etitulo/personas/pcd.png",
        imgAlt: "Persona Eleitor PcD — pessoa com deficiência",
      },
      {
        nome: "Eleitor Desinformado",
        meta: "Primeiro contato · precisa de ajuda",
        tags: ["Onboarding", "Educação"],
        quote:
          "Não entendi o que é esse e-Título, preciso de ajuda.",
        mot: "Não conhece o serviço e precisa de contexto imediato.",
        obj: "Entender o valor do app e o próximo passo sem sair da jornada.",
        img: "/images/v2/etitulo/personas/desinformado.png",
        imgAlt: "Persona Eleitor Desinformado",
      },
      {
        nome: "Eleitor sem tempo",
        meta: "Agenda cheia · zero paciência para atrito",
        tags: ["Velocidade", "Objetividade"],
        quote:
          "Já tenho tantas coisas para fazer, não posso perder tempo com isso.",
        mot: "Precisa de caminhos curtos e feedback imediato.",
        obj: "Resolver o essencial em poucos toques, sem reinícios.",
        img: "/images/v2/etitulo/personas/sem-tempo.png",
        imgAlt: "Persona Eleitor sem tempo",
      },
    ],
    pains: [
      {
        n: "01",
        t: "Descoberta",
        d: "Dúvidas sobre segurança, confiabilidade e facilidade de uso já na primeira abertura.",
      },
      {
        n: "02",
        t: "Aceite de termos",
        d: "Falta de explicação sobre a necessidade dos aceites regulatórios e de notificações.",
      },
      {
        n: "03",
        t: "Permissões",
        d: "Pedidos de permissão sem contexto geram desconfiança no eleitor.",
      },
      {
        n: "04",
        t: "Cadastro",
        d: "Erros ao digitar os dados e falta de clareza sobre a obrigatoriedade dos campos.",
      },
      {
        n: "05",
        t: "Validação facial",
        d: "Dificuldade na validação biométrica, sobretudo para idosos e menos familiarizados com tecnologia.",
      },
      {
        n: "06",
        t: "Home logada",
        d: "A home não dá prévia das funções; dificuldade de encontrar recursos como a justificativa de ausência.",
      },
    ],
    steps: [
      {
        n: "01",
        t: "Home splash",
        d: "Carrossel explicativo com CTAs de acesso e modal de permissão para notificações.",
      },
      {
        n: "02",
        t: "Personalização",
        d: "Ajusta acessibilidade — contraste e leitor de tela — e configura navegação assistida.",
      },
      {
        n: "03",
        t: "Aceite de termos",
        d: "Lê sobre as funcionalidades e acessa os termos via hiperlinks antes de aceitar.",
      },
      {
        n: "04",
        t: "Dados pessoais",
        d: "Orientações sobre o preenchimento obrigatório e inserção dos dados do cadastro eleitoral.",
      },
      {
        n: "05",
        t: "Validação do dispositivo",
        d: "Explicações sobre a confirmação de identidade enquanto o dispositivo é validado.",
      },
      {
        n: "06",
        t: "Questionário",
        d: "Responde três perguntas pessoais para confirmação de identidade, sem reiniciar o fluxo se errar.",
      },
      {
        n: "07",
        t: "Dicas para selfie",
        d: "Explicações sobre a prova de vida via selfie em vídeo, com acesso à câmera.",
      },
      {
        n: "08",
        t: "Ativação biométrica",
        d: "Validação biométrica por reconhecimento facial; após confirmada, avança.",
      },
      {
        n: "09",
        t: "Cadastro de senha",
        d: "Define e confirma a senha, escolhe permitir ou não a autenticação biométrica.",
      },
      {
        n: "10",
        t: "Preferências",
        d: "Escolhe notificações e preferências de uso e informativos da Justiça Eleitoral.",
      },
      {
        n: "11",
        t: "Conclusão",
        d: "Mensagem de cadastro concluído; escolhe entre tour guiado ou acessar a home.",
      },
      {
        n: "12",
        t: "Home logada",
        d: "Visualização do título, biometria, onde votar, justificativa, perfil e menu de serviços.",
      },
    ],
    oportunidades: [
      {
        n: "01",
        tag: "Impacto rápido",
        t: "Aceites com contexto",
        d: "Explicações claras e contextuais sobre a necessidade e a utilidade dos aceites regulatórios e de notificações.",
      },
      {
        n: "02",
        tag: "Impacto rápido",
        t: "Transparência de limitações",
        d: "Deixar claro quais limitações o eleitor sem biometria cadastrada enfrentará, antes que a ação ocorra.",
      },
      {
        n: "03",
        tag: "Estrutural",
        t: "Acessibilidade por padrão",
        d: "Incorporar configurações de acessibilidade desde o primeiro toque, com múltiplos métodos de validação.",
      },
      {
        n: "04",
        tag: "Governança",
        t: "Árvores de Oportunidades",
        d: "Estruturar uma prática de melhoria contínua, conectando dores mapeadas a oportunidades priorizadas.",
      },
    ],
    asIsJourney: [
      {
        label: "Descoberta app",
        stages: [
          {
            title: "Busca e download",
            action:
              "Busca e download nas lojas de aplicativos (Google Play / App Store), avaliando comentários e avaliações antes de instalar.",
            pain: "Dúvidas sobre segurança, confiabilidade e facilidade de uso.",
            emotion: "🤔",
          },
        ],
      },
      {
        label: "Cadastro e validação (onboarding)",
        stages: [
          {
            title: "01 · Home splash",
            action:
              "Abre o app pela primeira vez e tem a opção de clicar no CTA “Começar no E-título”.",
            pain: null,
            emotion: "🤩",
          },
          {
            title: "02 · Aceite de termos",
            action: "Aceita os termos de uso e a política de privacidade.",
            pain: "Falta de explicação sobre a necessidade do aceite dos termos.",
            emotion: "🤔",
          },
          {
            title: "03 · Permissão de notificações",
            action: "Concede permissão para habilitar as notificações do app.",
            pain: "Pedidos de permissão sem contexto de uso podem gerar desconfiança.",
            emotion: "🤔",
          },
          {
            title: "04 · Cadastro de dados pessoais",
            action:
              "Insere dados pessoais como CPF/Título, Nome, Data de nascimento, Nome da mãe e Nome do pai.",
            pain: "Erro / atrito ao digitar os dados (falta de clareza sobre campos obrigatórios no formulário).",
            emotion: "😰",
          },
          {
            title: "05 · Validação do dispositivo",
            action: "Aguarda a validação do dispositivo.",
            pain: "Falta de explicação sobre o próximo passo, que segue via questionário. O aviso de “validação do dispositivo” em vez de “validação dos dados” pode confundir o eleitor.",
            emotion: "🤔",
          },
          {
            title: "06 · Questionário",
            action:
              "Passa por primeira validação ao responder questionário que busca confirmar informações pessoais.",
            pain: "Aplicar desafios de perguntas no cadastro pode ser efetivo para segurança, mas se não for bem implementado, pode se tornar um ponto de frustração para o usuário.",
            emotion: "😰",
          },
          {
            title: "07 · Cadastro da senha",
            action:
              "Cadastra senha seguindo parâmetros estipulados e repete preenchimento.",
            pain: null,
            emotion: "🤩",
          },
          {
            title: "08 · Termo de ciência",
            action:
              "Visualiza tela com termos de ciência para prosseguir no onboarding.",
            pain: "Mais um novo aceite é apresentado na jornada após o usuário passar pela ação de aceite aos termos.",
            emotion: "😟",
          },
          {
            title: "09 · Aviso identificação biométrica",
            action: "É informado sobre validação via biometria facial.",
            pain: "Falta de explicação sobre a necessidade dessas validações.",
            emotion: "🤔",
          },
          {
            title: "10 · Dicas para video selfie",
            action:
              "É informado sobre como deve realizar o vídeo selfie e pode optar entre fazer esse processo ou não.",
            pain: "Dificuldade na validação facial (especialmente para idosos ou pessoas com dificuldades tecnológicas).",
            emotion: "😟",
          },
          {
            title: "11 · Vídeo selfie",
            action: "Realiza vídeo selfie.",
            pain: "Se o device não estiver habilitado para câmera e o usuário precisar minimizar a tela para a ação, o onboarding é reiniciado.",
            emotion: "😢",
          },
          {
            title: "12 · Ativação biométrica",
            action:
              "Pode habilitar ou não novos acessos com biometria do device.",
            pain: "A mensageria sobre não ter a biometria coletada via TSE é mostrada como feedback na devolutiva da biometria para facilitar o acesso ao app.",
            emotion: "🤔",
          },
        ],
      },
      {
        label: "Uso principal",
        stages: [
          {
            title: "Home logada",
            action:
              "O eleitor acessa seu título digital e outras funções.",
            pain: "Como a home não oferece uma prévia sobre as funções do app, usuário pode enfrentar dificuldade de encontrar funções específicas, como justificativa de ausência.",
            emotion: "😓",
          },
          {
            title: "Menu",
            action:
              "Visualiza todas as funcionalidades disponíveis no app conforme biometria coletada.",
            pain: "Eleitor não tem ciência de quais acessos ficam indisponíveis se sua biometria não foi coletada via TSE. Falta de hierarquia impacta na encontrabilidade das informações mais importantes.",
            emotion: "😨",
          },
        ],
      },
      {
        label: "Suporte",
        stages: [
          {
            title: "Identificação do problema e busca por solução",
            action:
              "O eleitor percebe que algo não está funcionando no app e tenta resolver o problema sozinho dentro do aplicativo.",
            pain: "Possíveis problemas como tentativas repetidas de login ou envio de justificativa.",
            emotion: "😓",
          },
          {
            title: "Tentativa de contato com o suporte",
            action:
              "Se não consegue resolver sozinho, o eleitor busca atendimento oficial.",
            pain: "Após não encontrar tratativa dentro da FAQ ou local com tutoriais explicativos, eleitor busca atendimento telefônico nos TREs.",
            emotion: "😨",
          },
        ],
      },
      {
        label: "Advocacia",
        stages: [
          {
            title: "Feedback e melhoria contínua",
            action:
              "Avaliação do app nas lojas (Google Play e App Store).",
            pain: "Usuários relatam erros no preenchimento de dados, falhas na validação de documentos e impossibilidade de finalizar o cadastro, tornando o app inacessível.",
            emotion: "😓",
          },
        ],
      },
    ],
    verbatims: [
      {
        quote:
          "Como as informações que constam na base do sistema são muito antigas, poderia ter no app um lugar pra editar isso.",
        source: "Pesquisa de campo",
        emotion: "😓",
      },
      {
        quote:
          "Digitei meus dados mil vezes e não consigo passar dessas perguntas",
        source: "Pesquisa de campo",
        emotion: "😓",
      },
      {
        quote:
          "Fui apenas uma vez no cartório eleitoral, ainda nova, como vou lembrar dos dados?",
        source: "Pesquisa de campo",
        emotion: "😓",
      },
      {
        quote:
          "O questionário precisa atualizar para dados mais coerentes, novos, porque ele me pergunta, por exemplo, sobre dados de CNPJ de empresas que eu nem me lembro mais, do começo da minha carreira.",
        source: "Pesquisa de campo",
        emotion: "😓",
      },
      {
        quote:
          "Quero pagar meu débito eleitoral mas o site do TSE e o e-título só dá erro",
        source: "App Store",
        emotion: "😓",
      },
      {
        quote:
          "Alteração de nome e gênero e o meu título de eleitor não mudou o nome e gênero e continuo com o nome/gênero antigo",
        source: "Play Store",
        emotion: "😓",
      },
    ],
    heuristicIssues: [
      {
        t: "Controle e liberdade do usuário",
        d: "Fluxos rígidos e pouco espaço para o eleitor corrigir o caminho sem recomeçar.",
      },
      {
        t: "Prevenção de erros",
        d: "Campos e validações pouco claros aumentam o risco de falha no cadastro.",
      },
      {
        t: "Flexibilidade e eficiência de uso",
        d: "Caminhos pouco acelerados para quem já conhece o serviço — e pouco guiados para quem não conhece.",
      },
      {
        t: "Recuperação diante de erros",
        d: "Mensagens e estados de falha não ajudam o eleitor a entender o que fazer em seguida.",
      },
      {
        t: "Consistência e padrões",
        d: "Padrões de interface e linguagem variam entre etapas, elevando a carga cognitiva.",
      },
      {
        t: "Reconhecimento em vez de memorização",
        d: "O fluxo depende demais da memória de dados pessoais e de passos anteriores.",
      },
      {
        t: "Design estético e minimalista",
        d: "Excesso de ruído e falta de hierarquia dificultam o foco no que importa.",
      },
      {
        t: "Ajuda e documentação",
        d: "Suporte contextual insuficiente — o eleitor precisa sair do app para se orientar.",
      },
    ],
    communicationLenses: [
      {
        t: "Linguagem inclusiva para flexão de gênero",
        d: "Ao optar por formas neutras, abrangentes e representativas de tratamento, a escrita inclusiva respeita a identidade e expressão de gênero de todas as pessoas, sem exclusões.",
      },
      {
        t: "Simplificação de termos",
        d: "A troca de termos, frases e a simplificação de nomenclaturas facilitam a leitura e o entendimento concreto e fluido de qualquer pessoa que use o e-Título.",
      },
    ],
    marketPractices: [
      {
        t: "Aadhaar · Índia",
        d: "Maior sistema de identidade digital do mundo — unificação de identidade, autenticação biométrica segura e adesão melhorada.",
      },
      {
        t: "i-Voting · Estônia",
        d: "Votação remota com identidade digital — login seguro via SSO, autenticação simplificada e potencial de modelo híbrido.",
      },
      {
        t: "DNIe · Espanha",
        d: "Documento eletrônico para serviços públicos — implementação progressiva, autenticação forte e padronização nacional.",
      },
      {
        t: "Conecte SUS",
        d: "Centraliza informação do cidadão — integração fluida de dados e onboarding simplificado.",
      },
      {
        t: "Moovit",
        d: "Mobilidade urbana — mapas e guias interativos com experiência simplificada dentro do app.",
      },
      {
        t: "Meu INSS",
        d: "Login único (SSO) e SMS, vínculo automático com o histórico e guia interativo dos serviços.",
      },
      {
        t: "Caixa Tem",
        d: "Inclusão bancária — interface acessível para baixa familiaridade digital e mensagens claras sobre pendências.",
      },
      {
        t: "Assistentes de voz",
        d: "Google Assistant / Siri — consultas por comando de voz, abrindo acesso para pessoas com deficiência visual.",
      },
      {
        t: "Nubank",
        d: "Onboarding guiado e didático, com revisão de dados em tempo real para evitar rejeições.",
      },
      {
        t: "DNE",
        d: "Carteirinha digital do estudante — acesso flexível, sem senha obrigatória, validação facial e sessão contínua.",
      },
    ],
  },
  en: {
    overviewImgAlt:
      "e-Título case cover — TSE · Service Design and onboarding journey redesign",
    impacto: [
      {
        n: "01",
        t: "Roadmap decisions more aligned with citizen experience",
      },
      {
        n: "02",
        t: "Reduced errors, rework, and pressure on support channels",
      },
      {
        n: "03",
        t: "Increased institutional trust in the digital service",
      },
      {
        n: "04",
        t: "Evolution of e-Título as a central platform for digital citizenship",
      },
    ],
    fases: [
      {
        n: "01",
        t: "Discovery",
        d: "Understand the problem systemically through data, people, and competition.",
        m: [
          "Competitive analysis",
          "Research",
          "Heuristic evaluation",
          "Comparative communication review",
        ],
      },
      {
        n: "02",
        t: "Definition",
        d: "Turn scattered findings into actionable insights for decision-making.",
        m: ["As-Is Journey", "Personas", "Key insights"],
      },
      {
        n: "03",
        t: "Ideation",
        d: "Co-create the new journey with the multidisciplinary team and the Electoral Justice.",
        m: ["Workshops", "To-Be Journey", "UI Design"],
      },
      {
        n: "04",
        t: "Validation",
        d: "Test hypotheses with real voters and prioritize continuous improvements.",
        m: ["Usability testing", "Opportunity Trees"],
      },
    ],
    personas: [
      {
        nome: "Young voter (digitally connected)",
        meta: "Digital native · wants clarity",
        tags: ["Mobile-first", "Efficiency"],
        quote:
          "I think there's too much information in this app — it could be more direct.",
        mot: "Wants to finish fast, without interface noise.",
        obj: "Complete electoral tasks with minimal friction.",
        img: "/images/v2/etitulo/personas/jovem.png",
        imgAlt: "Persona — digitally connected young voter",
      },
      {
        nome: "Occasional (or mandatory) voter",
        meta: "Sporadic use · absence justification",
        tags: ["Justification", "Urgency"],
        quote:
          "I completely forgot about the election — now I need to justify my absence.",
        mot: "Needs to regularize their electoral status under deadline pressure.",
        obj: "Justify absence without friction or restarting the flow.",
        img: "/images/v2/etitulo/personas/eventual.png",
        imgAlt: "Persona — occasional / mandatory voter",
      },
      {
        nome: "Older voter (or low digital familiarity)",
        meta: "Low digital affinity · autonomy",
        tags: ["Simplicity", "Autonomy"],
        quote:
          "This app has to be simple, because I don't understand technology.",
        mot: "Wants convenience without depending on other people.",
        obj: "Complete electoral tasks with clear, predictable guidance.",
        img: "/images/v2/etitulo/personas/idoso.png",
        imgAlt: "Persona — older voter with low digital familiarity",
      },
      {
        nome: "Voter with disability (PcD)",
        meta: "Accessibility · assisted navigation",
        tags: ["A11y", "Voice", "Screen reader"],
        quote: "I need a voice option to help me navigate the app",
        mot: "Needs accessible interaction modes by default.",
        obj: "Browse and complete tasks with assisted autonomy.",
        img: "/images/v2/etitulo/personas/pcd.png",
        imgAlt: "Persona — voter with disability",
      },
      {
        nome: "Uninformed voter",
        meta: "First contact · needs help",
        tags: ["Onboarding", "Education"],
        quote: "I didn't understand what this e-Título is — I need help.",
        mot: "Doesn't know the service and needs immediate context.",
        obj: "Understand the app's value and next step without leaving the journey.",
        img: "/images/v2/etitulo/personas/desinformado.png",
        imgAlt: "Persona — uninformed voter",
      },
      {
        nome: "Busy voter",
        meta: "Full calendar · zero patience for friction",
        tags: ["Speed", "Clarity"],
        quote:
          "I already have so many things to do — I can't waste time on this.",
        mot: "Needs short paths and immediate feedback.",
        obj: "Resolve the essentials in a few taps, without restarts.",
        img: "/images/v2/etitulo/personas/sem-tempo.png",
        imgAlt: "Persona — busy voter",
      },
    ],
    pains: [
      {
        n: "01",
        t: "Discovery",
        d: "Questions about security, reliability, and ease of use from the very first launch.",
      },
      {
        n: "02",
        t: "Terms acceptance",
        d: "No explanation of why regulatory and notification consents are required.",
      },
      {
        n: "03",
        t: "Permissions",
        d: "Permission requests without context erode voter trust.",
      },
      {
        n: "04",
        t: "Registration",
        d: "Data entry errors and unclear guidance on which fields are mandatory.",
      },
      {
        n: "05",
        t: "Facial validation",
        d: "Difficulty with biometric validation, especially for older voters and those less familiar with technology.",
      },
      {
        n: "06",
        t: "Logged-in home",
        d: "The home screen doesn't preview available features; hard to find resources like absence justification.",
      },
    ],
    steps: [
      {
        n: "01",
        t: "Splash home",
        d: "Explanatory carousel with access CTAs and a notification permission modal.",
      },
      {
        n: "02",
        t: "Personalization",
        d: "Adjust accessibility — contrast and screen reader — and configure assisted navigation.",
      },
      {
        n: "03",
        t: "Terms acceptance",
        d: "Read about features and access terms via hyperlinks before accepting.",
      },
      {
        n: "04",
        t: "Personal data",
        d: "Guidance on required fields and entry of voter registration data.",
      },
      {
        n: "05",
        t: "Device validation",
        d: "Explanations about identity confirmation while the device is being validated.",
      },
      {
        n: "06",
        t: "Questionnaire",
        d: "Answer three personal questions for identity confirmation without restarting the flow on error.",
      },
      {
        n: "07",
        t: "Selfie tips",
        d: "Guidance on video selfie liveness proof, with camera access.",
      },
      {
        n: "08",
        t: "Biometric activation",
        d: "Biometric validation via facial recognition; proceeds once confirmed.",
      },
      {
        n: "09",
        t: "Password setup",
        d: "Set and confirm password; choose whether to allow biometric authentication.",
      },
      {
        n: "10",
        t: "Preferences",
        d: "Choose notifications, usage preferences, and Electoral Justice updates.",
      },
      {
        n: "11",
        t: "Completion",
        d: "Registration complete message; choose between a guided tour or accessing the home screen.",
      },
      {
        n: "12",
        t: "Logged-in home",
        d: "View voter ID, biometrics, polling place, absence justification, profile, and services menu.",
      },
    ],
    oportunidades: [
      {
        n: "01",
        tag: "Quick impact",
        t: "Consents with context",
        d: "Clear, contextual explanations of why regulatory and notification consents are needed and how they help.",
      },
      {
        n: "02",
        tag: "Quick impact",
        t: "Limitation transparency",
        d: "Make clear what limitations voters without registered biometrics will face before they take action.",
      },
      {
        n: "03",
        tag: "Structural",
        t: "Accessibility by default",
        d: "Build accessibility settings in from the first touch, with multiple identity validation methods.",
      },
      {
        n: "04",
        tag: "Governance",
        t: "Opportunity Trees",
        d: "Establish a continuous improvement practice, connecting mapped pain points to prioritized opportunities.",
      },
    ],
    asIsJourney: [
      {
        label: "App discovery",
        stages: [
          {
            title: "Search and download",
            action:
              "Searches and downloads from the app stores (Google Play / App Store), reviewing comments and ratings before installing.",
            pain: "Doubts about security, reliability, and ease of use.",
            emotion: "🤔",
          },
        ],
      },
      {
        label: "Registration and validation (onboarding)",
        stages: [
          {
            title: "01 · Home splash",
            action:
              "Opens the app for the first time and can tap the CTA “Start in E-título”.",
            pain: null,
            emotion: "🤩",
          },
          {
            title: "02 · Accept terms",
            action: "Accepts the terms of use and privacy policy.",
            pain: "Lack of explanation about why accepting the terms is required.",
            emotion: "🤔",
          },
          {
            title: "03 · Notification permission",
            action: "Grants permission to enable app notifications.",
            pain: "Permission requests without usage context can create distrust.",
            emotion: "🤔",
          },
          {
            title: "04 · Personal data registration",
            action:
              "Enters personal data such as CPF/Voter ID, Name, Date of birth, Mother’s name, and Father’s name.",
            pain: "Friction / errors when typing data (unclear which form fields are required).",
            emotion: "😰",
          },
          {
            title: "05 · Device validation",
            action: "Waits for device validation.",
            pain: "Lack of explanation about the next step, which continues via questionnaire. A “device validation” warning instead of “data validation” can confuse the voter.",
            emotion: "🤔",
          },
          {
            title: "06 · Questionnaire",
            action:
              "Goes through a first validation by answering a questionnaire that confirms personal information.",
            pain: "Security question challenges can work, but if poorly implemented they become a frustration point for the user.",
            emotion: "😰",
          },
          {
            title: "07 · Password setup",
            action:
              "Creates a password following the required parameters and repeats the entry.",
            pain: null,
            emotion: "🤩",
          },
          {
            title: "08 · Acknowledgement terms",
            action:
              "Views a screen with acknowledgement terms to continue onboarding.",
            pain: "Yet another acceptance step appears after the user already accepted the terms.",
            emotion: "😟",
          },
          {
            title: "09 · Biometric ID notice",
            action: "Is informed about facial biometric validation.",
            pain: "Lack of explanation about why these validations are needed.",
            emotion: "🤔",
          },
          {
            title: "10 · Video selfie tips",
            action:
              "Is informed how to record the video selfie and can choose whether to do it or not.",
            pain: "Difficulty with facial validation — especially for older adults or people less familiar with technology.",
            emotion: "😟",
          },
          {
            title: "11 · Video selfie",
            action: "Records the video selfie.",
            pain: "If the device camera is not enabled and the user minimizes the screen to fix it, onboarding restarts.",
            emotion: "😢",
          },
          {
            title: "12 · Biometric activation",
            action:
              "Can enable or decline new access with the device biometrics.",
            pain: "Messaging about not having biometrics collected via TSE is shown as feedback in the biometric return to ease app access.",
            emotion: "🤔",
          },
        ],
      },
      {
        label: "Primary use",
        stages: [
          {
            title: "Logged-in home",
            action: "The voter accesses their digital voter ID and other features.",
            pain: "Because home offers no preview of app features, users may struggle to find specific functions such as absence justification.",
            emotion: "😓",
          },
          {
            title: "Menu",
            action:
              "Views all available app features according to collected biometrics.",
            pain: "Voters do not know which access paths become unavailable if biometrics were not collected via TSE. Weak hierarchy hurts findability of the most important information.",
            emotion: "😨",
          },
        ],
      },
      {
        label: "Support",
        stages: [
          {
            title: "Problem identification and self-help",
            action:
              "The voter notices something is broken in the app and tries to solve it alone inside the product.",
            pain: "Possible issues such as repeated login attempts or failed absence justification submissions.",
            emotion: "😓",
          },
          {
            title: "Attempt to contact support",
            action:
              "If self-help fails, the voter seeks official assistance.",
            pain: "After finding no resolution in FAQ or tutorial spaces, the voter turns to phone support at the TREs.",
            emotion: "😨",
          },
        ],
      },
      {
        label: "Advocacy",
        stages: [
          {
            title: "Feedback and continuous improvement",
            action: "App reviews in the stores (Google Play and App Store).",
            pain: "Users report data-entry errors, document validation failures, and inability to finish registration — making the app inaccessible.",
            emotion: "😓",
          },
        ],
      },
    ],
    verbatims: [
      {
        quote:
          "Since the information in the system base is so outdated, the app could have a place to edit it.",
        source: "Field research",
        emotion: "😓",
      },
      {
        quote:
          "I typed my data a thousand times and I still can’t get past these questions",
        source: "Field research",
        emotion: "😓",
      },
      {
        quote:
          "I only went to the electoral office once, when I was young — how am I supposed to remember the data?",
        source: "Field research",
        emotion: "😓",
      },
      {
        quote:
          "The questionnaire needs updating with more coherent, newer data — for example, it asks about CNPJ details from companies I barely remember from early in my career.",
        source: "Field research",
        emotion: "😓",
      },
      {
        quote:
          "I want to pay my electoral debt but the TSE website and e-Título just throw errors",
        source: "App Store",
        emotion: "😓",
      },
      {
        quote:
          "I changed my name and gender and my voter ID didn’t update — I’m still stuck with the old name/gender",
        source: "Play Store",
        emotion: "😓",
      },
    ],
    heuristicIssues: [
      {
        t: "User control and freedom",
        d: "Rigid flows leave little room for voters to correct course without restarting.",
      },
      {
        t: "Error prevention",
        d: "Unclear fields and validations raise the risk of registration failure.",
      },
      {
        t: "Flexibility and efficiency of use",
        d: "Paths are neither accelerated for experts nor guided enough for first-timers.",
      },
      {
        t: "Help users recover from errors",
        d: "Failure states and messages do not help voters understand what to do next.",
      },
      {
        t: "Consistency and standards",
        d: "Interface and language patterns shift across steps, raising cognitive load.",
      },
      {
        t: "Recognition rather than recall",
        d: "The flow depends too heavily on memory of personal data and prior steps.",
      },
      {
        t: "Aesthetic and minimalist design",
        d: "Visual noise and weak hierarchy make it harder to focus on what matters.",
      },
      {
        t: "Help and documentation",
        d: "Contextual help is insufficient — voters leave the app to get oriented.",
      },
    ],
    communicationLenses: [
      {
        t: "Inclusive language for gender inflection",
        d: "By choosing neutral, broad, and representative forms of address, inclusive writing respects every person’s gender identity and expression — without exclusions.",
      },
      {
        t: "Simplification of terms",
        d: "Swapping terms and simplifying nomenclature makes reading easier — and the understanding of anyone using e-Título more concrete and fluid.",
      },
    ],
    marketPractices: [
      {
        t: "Aadhaar · India",
        d: "The world’s largest digital-identity system — unified identity, secure biometrics, and improved enrollment.",
      },
      {
        t: "i-Voting · Estonia",
        d: "Remote voting with digital identity — secure SSO login, simpler authentication, and hybrid-model potential.",
      },
      {
        t: "DNIe · Spain",
        d: "Electronic ID for public services — progressive rollout, strong authentication, and national standardization.",
      },
      {
        t: "Conecte SUS",
        d: "Centralizes citizen health data — fluid data integration and simplified onboarding.",
      },
      {
        t: "Moovit",
        d: "Urban mobility — interactive maps and in-app guides with a simplified experience.",
      },
      {
        t: "Meu INSS",
        d: "SSO + SMS login, automatic history linking, and an interactive guide to available services.",
      },
      {
        t: "Caixa Tem",
        d: "Banking inclusion — accessible interface for low digital familiarity and clear pending-status messaging.",
      },
      {
        t: "Voice assistants",
        d: "Google Assistant / Siri — voice queries that open access for people with visual impairments.",
      },
      {
        t: "Nubank",
        d: "Guided, didactic onboarding with real-time data review to prevent rejection errors.",
      },
      {
        t: "DNE",
        d: "Digital student ID — flexible access, passwordless options, facial validation, and continuous sessions.",
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Page body content — CashlogPage.tsx
// ---------------------------------------------------------------------------

export type CashlogPageContent = {
  sections: {
    s01: {
      kicker: string;
      title: string;
      body: string;
      stats: { label: string; value: string }[];
    };
    s02: {
      kicker: string;
      title: string;
      body: string;
      profilesLabel: string;
    };
    s03: {
      kicker: string;
      title: string;
      body: string;
      discoveriesLabel: string;
    };
    s04: {
      kicker: string;
      title: string;
      body: string;
      wireframesLabel: string;
    };
    s05: {
      kicker: string;
      title: string;
      body: string;
      paletteLabel: string;
      uiScreensLabel: string;
      protoLabel: string;
      protoBody: string;
    };
  };
};

export const cashlogPageContent: Record<Locale, CashlogPageContent> = {
  pt: {
    sections: {
      s01: {
        kicker: "Contexto · Kick off",
        title: "quatro áreas precisavam decidir onde investir.",
        body: "No Cashlog, uma solicitação de investimento passava por pessoas com responsabilidades diferentes, de operadores a diretores. Meu desafio na Raízen era desenhar uma plataforma que apoiasse essas decisões com machine learning e desse visibilidade ao andamento de cada pedido.",
        stats: [
          { label: "Áreas", value: "Varejo · Aviação · LD&T · B2B" },
          { label: "Perfis", value: "8 tipos de usuários" },
          { label: "Diferencial", value: "Machine learning integrado" },
        ],
      },
      s02: {
        kicker: "Discovery · 15 entrevistas",
        title: "o mesmo pedido visto por oito perfis.",
        body: "Entrevistei e observei 15 profissionais. Acompanhar o trabalho de quem abria um pedido e de quem o aprovava me ajudou a identificar quais informações cada perfil precisava receber para seguir em frente.",
        profilesLabel: "8 perfis de usuários identificados",
      },
      s03: {
        kicker: "Discovery · Definição",
        title: "a prioridade precisava de um critério comum.",
        body: "Ao mapear os fluxos, encontramos falhas de comunicação entre Varejo e Aviação. Isso mudou o escopo do projeto. Antes de avançar com as telas, unificamos os critérios que o algoritmo usaria para priorizar as solicitações.",
        discoveriesLabel: "Principais descobertas",
      },
      s04: {
        kicker: "Delivery · Ideação",
        title: "do login à aprovação do investimento.",
        body: "No Design Sprint, reuni as equipes de produto e tecnologia para explorar alternativas. Das sessões de brainstorming saíram três diretrizes de design. Usamos os wireframes para percorrer o fluxo até a aprovação da demanda PEP.",
        wireframesLabel: "Wireframes",
      },
      s05: {
        kicker: "Delivery · Prototipação",
        title: "as pendências ganharam espaço no painel.",
        body: "No protótipo de alta fidelidade, o painel separa pedidos em análise, em espera e aprovados. Quem acompanha os investimentos também pode comparar o gasto com o planejado. O sistema de design documentou os componentes para a entrega ao desenvolvimento.",
        paletteLabel: "Paleta do produto",
        uiScreensLabel: "Telas em alta fidelidade",
        protoLabel: "Protótipo navegável",
        protoBody:
          "Interaja com o protótipo abaixo — interface desktop em qualquer largura (Demand Gen).",
      },
    },
  },
  en: {
    sections: {
      s01: {
        kicker: "Context · Kick off",
        title: "four business units needed to prioritize investments.",
        body: "At Raízen, investment requests passed through several hands, from operators to directors. My task was to design Cashlog so people could follow each request and use machine learning to support decisions.",
        stats: [
          { label: "Areas", value: "Retail · Aviation · LD&T · B2B" },
          { label: "Profiles", value: "8 user types" },
          { label: "Differentiator", value: "Integrated machine learning" },
        ],
      },
      s02: {
        kicker: "Discovery · 15 interviews",
        title: "eight perspectives on one request.",
        body: "I interviewed and observed 15 people. Following both the people submitting requests and those approving them helped me identify what information each person needed to move forward.",
        profilesLabel: "8 user profiles identified",
      },
      s03: {
        kicker: "Discovery · Definition",
        title: "priorities needed a common basis.",
        body: "Mapping the flows revealed communication gaps between Retail and Aviation. That changed the scope. Before moving ahead with the screens, we agreed on common criteria for the algorithm to prioritize requests.",
        discoveriesLabel: "Key findings",
      },
      s04: {
        kicker: "Delivery · Ideation",
        title: "from sign-in to investment approval.",
        body: "During the design sprint, product and engineering explored alternatives together. Brainstorming gave us three design principles. We used wireframes to walk through the flow up to PEP approval.",
        wireframesLabel: "Wireframes",
      },
      s05: {
        kicker: "Delivery · Prototyping",
        title: "pending requests in plain sight.",
        body: "The high-fidelity dashboard separates requests under review, on hold and approved. Teams can also compare actual spending with the plan. The design system documented the components for engineering handoff.",
        paletteLabel: "Product palette",
        uiScreensLabel: "High-fidelity screens",
        protoLabel: "Navigable prototype",
        protoBody:
          "Interact with the prototype below — desktop interface at any width (Demand Gen).",
      },
    },
  },
};

// ---------------------------------------------------------------------------
// Page body content — ClaroPage.tsx
// ---------------------------------------------------------------------------

export type ClaroPageContent = {
  sections: {
    s01: {
      kicker: string;
      title: string;
      body: string[];
      funilLabel: string;
    };
    s02: {
      kicker: string;
      title: string;
      body: string;
      macroLabel: string;
      compLabel: string;
    };
    s03: {
      kicker: string;
      title: string;
      body: string;
      groupTitles: { premissas: string; restricoes: string; riscos: string };
    };
    s04: {
      kicker: string;
      title: string;
      body: string;
      voteLegend: string;
      diagram: string;
      diagramLabel: string;
      finding: string;
      findingLabel: string;
      voteUnit: string;
      ringLabels: { primary: string; secondary: string; tertiary: string };
      regrasLabels: { primary: string; secondary: string; tertiary: string };
    };
    s05: {
      kicker: string;
      title: string;
      productGoalLabel: string;
      intro: string;
      productGoal: string;
      expectedResultsLabel: string;
      validationMetricsLabel: string;
    };
    s06: {
      kicker: string;
      title: string;
      body: string;
      jointWorkTitle: string;
      jointWorkBody: string;
      cardsReadyBody: string;
      cardArchLabel: string;
      finalSetLabel: string;
    };
  };
};

export const claroPageContent: Record<Locale, ClaroPageContent> = {
  pt: {
    sections: {
      s01: {
        kicker: "Kick Off · 42 pessoas",
        title: "muita informação para uma tela de celular.",
        body: [
          "Franquia de internet, bônus, preço promocional, condições de contratação. Ao comparar dois planos no celular, o cliente precisava identificar rapidamente o que mudava de uma oferta para outra.",
          "A Claro precisava adequar os cards à identidade visual da América Móvil (AMX). Aproveitei a mudança para investigar com as equipes de produto, tecnologia e design se o excesso de informação poderia dificultar a comparação. No primeiro encontro, revisitamos testes, provas de conceito e hipóteses que as equipes já tinham levantado.",
        ],
        funilLabel: "Funil de participação",
      },
      s02: {
        kicker: "Cenários · 45 participantes",
        title: "um componente, onze cenários de uso.",
        body: "Um plano de celular e uma assinatura de TV precisavam compartilhar a mesma estrutura de card. Mapeamos as informações de cada oferta e as variações de apresentação na vitrine e no carrinho.",
        macroLabel: "8 macro cenários",
        compLabel: "3 cenários complementares",
      },
      s03: {
        kicker: "Restrições · 29 participantes",
        title: "o que precisávamos respeitar.",
        body:
          "No celular, o card precisava caber em uma tela e ter uma única ação principal. A equipe também identificou o risco de os sistemas da Claro não fornecerem todos os dados da oferta.",
        groupTitles: {
          premissas: "Premissas",
          restricoes: "Restrições",
          riscos: "Riscos",
        },
      },
      s04: {
        kicker: "Priorização · 29 participantes",
        title: "se tudo é prioridade, o que vem primeiro?",
        body: "Contratar e ver detalhes disputavam o mesmo espaço. Para decidir qual ação destacar, combinei duas ferramentas.",
        voteLegend:
          "Cada participante votou nas regras que considerava mais importantes. O número em cada post-it mostra quantos votos aquela regra recebeu.",
        diagramLabel: "Diagrama de alvo",
        diagram: "Cada regra de negócio virou um post-it. O grupo posicionou as notas em três faixas. Quanto mais perto do centro, maior a prioridade.",
        findingLabel: "o que a equipe priorizou",
        finding: "O botão para contratar, comprar ou agendar uma visita recebeu 12 votos. Ver detalhes recebeu 8. Com o limite de uma ação principal, a votação nos deu um critério para destacar a contratação e manter os detalhes em segundo plano.",
        voteUnit: "votos",
        ringLabels: {
          primary: "Primeiro",
          secondary: "Segundo",
          tertiary: "Terceiro",
        },
        regrasLabels: {
          primary: "Regras primárias",
          secondary: "Regras secundárias",
          tertiary: "Regras terciárias",
        },
      },
      s05: {
        kicker: "MVP Canvas · 12 participantes",
        title: "os critérios para avaliar os novos cards.",
        intro: "No encontro final, usamos o MVP Canvas para planejar a avaliação. A taxa de conversão indicaria a proporção de compras concluídas. O CES registraria o esforço percebido pelo cliente.",
        productGoalLabel: "Objetivo do produto",
        productGoal:
          "Padronizar a apresentação das ofertas no site e no e-commerce da Claro, começando pela experiência no celular.",
        expectedResultsLabel: "Resultados esperados",
        validationMetricsLabel: "Métricas de validação",
      },
      s06: {
        kicker: "Depois do discovery",
        title: "das regras de negócio aos oito cards.",
        body: "Nas sessões de cocriação, trabalhei com designers e profissionais de conteúdo do e-commerce para traduzir a ordem de prioridade em decisões de layout. O desafio era manter o preço e a ação de compra fáceis de localizar, mesmo quando mudava o produto.",
        jointWorkTitle: "O que comparar",
        jointWorkBody:
          "Compare o plano de celular com a oferta de um aparelho. Repare onde o preço aparece e como cada card apresenta os itens incluídos.",
        cardsReadyBody:
          "modelos de card prontos para desenvolvimento.",
        cardArchLabel:
          "Arquitetura do card · requisitos por ordem de disposição",
        finalSetLabel:
          "Conjunto final · 8 cards, do desenho ao desenvolvimento",
      },
    },
  },
  en: {
    sections: {
      s01: {
        kicker: "Kick Off · 42 people",
        title: "a lot of information for a small screen.",
        body: [
          "Data allowances, bonuses, promotional prices, contract terms. Customers comparing two plans on a phone needed to spot the differences at a glance.",
          "Claro needed to align its cards with América Móvil’s brand guidelines. I used the redesign to explore whether too much information might make plans harder to compare. At kickoff, the product, engineering and design teams revisited earlier tests, proofs of concept and open questions.",
        ],
        funilLabel: "Participation funnel",
      },
      s02: {
        kicker: "Use cases · 45 participants",
        title: "one component, eleven use cases.",
        body: "Mobile plans and TV subscriptions needed to share a card structure. We mapped the information each offer required and how it would appear in the storefront and cart.",
        macroLabel: "8 macro scenarios",
        compLabel: "3 complementary scenarios",
      },
      s03: {
        kicker: "Constraints · 29 participants",
        title: "what shaped our decisions.",
        body:
          "On mobile, each card had to fit on one screen with a single primary action. The team also flagged a risk that Claro’s systems might not supply every offer detail.",
        groupTitles: {
          premissas: "Assumptions",
          restricoes: "Constraints",
          riscos: "Risks",
        },
      },
      s04: {
        kicker: "Prioritization · 29 participants",
        title: "if everything is a priority, what comes first?",
        body: "Signing up and viewing details competed for the same space. I combined two tools to help the team decide which action to emphasize.",
        voteLegend:
          "Participants voted for the rules they considered most important. Each note shows how many votes that rule received.",
        diagramLabel: "Target diagram",
        diagram: "We put each business rule on a sticky note. The team placed the notes in three rings, with the highest priorities closest to the center.",
        findingLabel: "what the team prioritized",
        finding: "The action to subscribe, buy or book a visit received 12 votes. View details received 8. With room for a single primary action, the vote gave us a reason to emphasize the purchase and keep details secondary.",
        voteUnit: "votes",
        ringLabels: {
          primary: "First",
          secondary: "Second",
          tertiary: "Third",
        },
        regrasLabels: {
          primary: "Primary rules",
          secondary: "Secondary rules",
          tertiary: "Tertiary rules",
        },
      },
      s05: {
        kicker: "MVP Canvas · 12 participants",
        title: "how we would assess the new cards.",
        intro: "At our final meeting we used the MVP Canvas to plan the evaluation. Conversion rate would track completed purchases, while CES would capture how much effort customers felt the task required.",
        productGoalLabel: "Product goal",
        productGoal:
          "Standardize how offers appear across Claro’s website and online store, starting with mobile.",
        expectedResultsLabel: "Expected outcomes",
        validationMetricsLabel: "Validation metrics",
      },
      s06: {
        kicker: "After discovery",
        title: "from business rules to eight cards.",
        body: "In co-design sessions, I worked with e-commerce designers and content specialists to translate priorities into layout decisions. Our challenge was to keep the price and purchase action easy to find across different products.",
        jointWorkTitle: "What to compare",
        jointWorkBody:
          "Compare the mobile plan and device offer. Notice where the price appears and how each card presents what’s included.",
        cardsReadyBody:
          "card designs ready for development.",
        cardArchLabel: "Card architecture · requirements by display order",
        finalSetLabel: "Final set · 8 cards, from design to development",
      },
    },
  },
};

// ---------------------------------------------------------------------------
// Page body content — AbtestPage.tsx
// ---------------------------------------------------------------------------

export type AbtestPageContent = {
  testDetailLabels: { duration: string; device: string; metric: string };
};

export const abtestPageContent: Record<Locale, AbtestPageContent> = {
  pt: {
    testDetailLabels: { duration: "Duração", device: "Dispositivo", metric: "Métrica" },
  },
  en: {
    testDetailLabels: { duration: "Duration", device: "Device", metric: "Metric" },
  },
};

// ---------------------------------------------------------------------------
// Page body content — EtituloPage.tsx
// ---------------------------------------------------------------------------

export type EtituloPageContent = {
  sections: {
    challenge: {
      label: string;
      title: string;
      tool: string;
      toolLabel: string;
      body: string;
      invite: string;
    };
    motivators: {
      label: string;
      items: Array<{ t: string; d: string }>;
    };
    s01: {
      label: string;
      title: string;
      body: string;
      metaLabels: MetaItem[];
      impactLabel: string;
    };
    s02: {
      label: string;
      title: string;
      tool: string;
      toolLabel: string;
      body: string;
      mapTitle: string;
      momentLane: string;
      painLane: string;
      emotionLane: string;
      verbatimsTitle: string;
      verbatimsSourceLabel: string;
      lensesTitle: string;
      lensesBody: string;
      heuristicLabel: string;
      heuristicTitle: string;
      heuristicBody: string;
      communicationLabel: string;
      communicationTitle: string;
      communicationBody: string;
      communicationRef: string;
      marketLabel: string;
      marketTitle: string;
      marketBody: string;
      lensesClose: string;
    };
    s03: {
      label: string;
      title: string;
      body?: string;
      phases: readonly [
        {
          title?: string;
          left: { label: string; detail: string };
          right: { label: string; detail: string };
        },
        {
          title?: string;
          left: { label: string; detail: string };
          right: { label: string; detail: string };
        },
        {
          title?: string;
          left: { label: string; detail: string };
          right: { label: string; detail: string };
        },
      ];
    };
    s04: {
      label: string;
      title: string;
      intro: string;
      insightsLabel: string;
      insights: Array<{ value: string; label: string }>;
      quoteLabel: string;
      motivationLabel: string;
      objectiveLabel: string;
    };
    s05: {
      label: string;
      quote: string;
      quoteAccent: string;
      quoteEnd: string;
      body: string;
    };
    s06: {
      label: string;
      title: string;
    };
    s07: {
      label: string;
      title: string;
      intro: string;
      mapTitle: string;
      phases: Array<{ label: string; count: number }>;
    };
    s08: {
      label: string;
      title: string;
      intro: string;
    };
    closing: {
      kicker: string;
      titleBefore: string;
      titleAccent: string;
    };
  };
};

export const etituloPageContent: Record<Locale, EtituloPageContent> = {
  pt: {
    sections: {
      challenge: {
        label: "O desafio",
        title: "o primeiro acesso já era parte do serviço.",
        tool: "Kick off + alinhamento de motivadores do negócio",
        toolLabel: "Ferramenta",
        body: "Para usar o e-Título, o eleitor precisava passar pelo cadastro e confirmar a identidade. Uma instrução difícil de entender nessa etapa podia impedir o acesso a todo o restante do aplicativo.",
        invite:
          "Coordenei o cronograma do Product Discovery e liderei a squad de CX, formada por profissionais de UX Research e UX/UI. A experiência visual e o design system do aplicativo ficaram a cargo de outros profissionais da equipe.",
      },
      motivators: {
        label: "Motivadores",
        items: [
          {
            t: "Acessibilidade limitada",
            d: "Falta de ajustes automáticos para suporte a diferentes necessidades de usuários PCDs.",
          },
          {
            t: "Falta de identidade visual",
            d: "A falta de uma identidade visual compromete a experiência e percepção do usuário. Sem cores, tipografia e elementos gráficos alinhados o app pode parecer desorganizado, confuso e pouco profissional.",
          },
          {
            t: "Necessidade de ter uma solução com olhar estratégico de mercado",
            d: "Ter uma proposta consultiva focada nas necessidades reais do eleitor, com base na metodologia Design Thinking.",
          },
        ],
      },
      s01: {
        label: "01 / 08 · Visão geral",
        title: "a organização do trabalho da squad de CX.",
        body: "Minha responsabilidade era coordenar o calendário das atividades de pesquisa, síntese e validação e acompanhar o trabalho da squad.",
        metaLabels: [
          { k: "Papel", v: "CX Lead" },
          { k: "Empresa", v: "Hitss / Claro Brasil" },
          { k: "Cliente", v: "Tribunal Superior Eleitoral" },
          { k: "Período", v: "2026" },
          {
            k: "Entregáveis",
            v: "Onboarding To-Be · personas · oportunidades",
          },
        ],
        impactLabel: "Impacto estratégico",
      },
      s02: {
        label: "Imersão",
        title: "o que os eleitores diziam enquanto tentavam entrar.",
        tool: "Investigações contextuais · protocolo Think aloud",
        toolLabel: "Ferramenta",
        body: "Usamos o protocolo Think Aloud durante o primeiro acesso. Enquanto os eleitores diziam em voz alta o que esperavam de cada passo, registramos ações, dúvidas e emoções no mapa da jornada atual.",
        mapTitle: "Mapeamento da jornada As-Is",
        momentLane: "Momento e ações",
        painLane: "Dores",
        emotionLane: "Emoções",
        verbatimsTitle: "O que os eleitores falam sobre o app atual",
        verbatimsSourceLabel: "Fonte",
        lensesTitle: "a mesma jornada sob três perspectivas.",
        lensesBody:
          "Para entender as dificuldades observadas no primeiro acesso, revisamos a interface, os textos e as soluções adotadas por outros serviços de identidade digital.",
        heuristicLabel: "Usabilidade",
        heuristicTitle: "Análise heurística",
        heuristicBody:
          "Aplicamos as dez heurísticas de Nielsen para identificar barreiras de uso e comparar nossa avaliação com os relatos dos eleitores.",
        communicationLabel: "Comunicação",
        communicationTitle: "Comunicação",
        communicationBody:
          "Revisamos termos e instruções com apoio do guia de linguagem inclusiva do TSE.",
        communicationRef:
          "Referência: Guia de linguagem inclusiva do TSE (tse.jus.br).",
        marketLabel: "Mercado",
        marketTitle: "referências de identidade digital.",
        marketBody:
          "No benchmarking de negócios, olhamos referências nacionais e internacionais de identidade digital, serviços públicos e apps de inclusão — buscando padrões que pudessem elevar autenticação, onboarding, acessibilidade e confiança no e-Título.",
        lensesClose:
          "Os achados se encontravam em três pontos. O eleitor precisava lembrar informações, interpretar termos pouco familiares e descobrir como corrigir erros.",
      },
      s03: {
        label: "Metodologia",
        title: "da observação ao teste do novo acesso.",
        phases: [
          {
            left: {
              label: "Imersão",
              detail:
                "Análise da jornada as is, avaliação heurística, análise de avaliações nas apps stores, análise de dores e necessidades, benchmarks de mercado e levantamento de requisitos técnicos.",
            },
            right: {
              label: "Definição",
              detail:
                "Definição de personas, estruturação de jornada to be com participação de especialistas em UX, acessibilidade, service design e tecnologia.",
            },
          },
          {
            left: {
              label: "Ideação",
              detail:
                "Sessões de cocriação com o time para desenvolver soluções que atendam às necessidades mapeadas.",
            },
            right: {
              label: "Prototipação",
              detail:
                "A equipe trabalhou no guia de estilos, nos textos, nas mensagens e nos protótipos interativos para os testes iniciais.",
            },
          },
          {
            left: {
              label: "Validação",
              detail:
                "Testes de usabilidade com usuários reais, garantindo que as soluções propostas sejam eficazes.",
            },
            right: {
              label: "Melhoria Contínua",
              detail:
                "Uso da metodologia de Árvore de Oportunidades para mapear evoluções futuras do app.",
            },
          },
        ] as const,
      },
      s04: {
        label: "Definição",
        title: "sete perfis para orientar as escolhas.",
        intro:
          "Reunimos motivações e barreiras em sete personas. Usamos esses perfis para explorar 70 ideias de funcionalidades e elaborar duas propostas de jornada futura.",
        insightsLabel: "Insights",
        insights: [
          { value: "7", label: "personas" },
          { value: "70", label: "ideias de funcionalidades" },
          { value: "2", label: "visões de Jornadas to be" },
        ],
        quoteLabel: "Verbatim",
        motivationLabel: "Motivação",
        objectiveLabel: "Objetivo",
      },
      s05: {
        label: "Insight-chave",
        quote: "O serviço exigia que o eleitor fosse ",
        quoteAccent: "resiliente",
        quoteEnd: ", quando deveria protegê-lo.",
        body: "A síntese da jornada revelou que os problemas não estavam em uma funcionalidade isolada, mas distribuídos por todo o ecossistema do serviço — do onboarding ao uso recorrente, dos players concorrentes ao suporte e aos processos internos de governança.",
      },
      s06: {
        label: "Principais dores identificadas",
        title: "os pontos em que o eleitor perdia o caminho.",
      },
      s07: {
        label: "07 / 08 · Jornada To Be",
        title: "um novo percurso em três etapas.",
        intro:
          "Organizamos os 12 passos do novo onboarding em entrada, identificação e ativação. O mapa mostra a sequência proposta para o eleitor confirmar a identidade e começar a usar o aplicativo.",
        mapTitle: "Jornada To-Be · Onboarding",
        phases: [
          { label: "Entrada", count: 3 },
          { label: "Identidade", count: 5 },
          { label: "Ativação", count: 4 },
        ],
      },
      s08: {
        label: "08 / 08 · Melhoria contínua",
        title: "as próximas melhorias do serviço.",
        intro:
          "Distribuímos as oportunidades por horizonte de impacto para ajudar a equipe do TSE a planejar as próximas entregas.",
      },
      closing: {
        kicker: "Novo onboarding e-Título · TSE",
        titleBefore:
          "Liderar a squad de CX foi conectar as etapas do discovery e manter a atenção do time nas dificuldades de acesso enfrentadas pelo ",
        titleAccent: "cidadão.",
      },
    },
  },
  en: {
    sections: {
      challenge: {
        label: "The challenge",
        title: "access starts at the first tap.",
        tool: "Kickoff + business-driver alignment",
        toolLabel: "Tool",
        body: "Before using e-Título, voters had to register and confirm their identity. A confusing instruction at this point could keep them out of the entire app.",
        invite:
          "I coordinated the product discovery schedule and led the CX squad of UX researchers and UX/UI designers. Other team members were responsible for the app’s visual experience and design system.",
      },
      motivators: {
        label: "Drivers",
        items: [
          {
            t: "Limited accessibility",
            d: "Lack of automatic adjustments to support different needs of users with disabilities.",
          },
          {
            t: "Missing visual identity",
            d: "Without a visual identity, the experience and user perception suffer. Without aligned colors, typography, and graphic elements, the app can feel disorganized, confusing, and unprofessional.",
          },
          {
            t: "Need for a market-strategic solution",
            d: "A consultative proposal focused on real voter needs, grounded in Design Thinking methodology.",
          },
        ],
      },
      s01: {
        label: "01 / 08 · Overview",
        title: "coordinating the CX squad.",
        body: "I managed the schedule for research, synthesis and validation and followed the squad’s progress.",
        metaLabels: [
          { k: "Role", v: "CX Lead" },
          { k: "Company", v: "Hitss / Claro Brasil" },
          { k: "Client", v: "Superior Electoral Court (TSE)" },
          { k: "Period", v: "2026" },
          {
            k: "Deliverables",
            v: "To-Be onboarding · personas · opportunities",
          },
        ],
        impactLabel: "Strategic impact",
      },
      s02: {
        label: "Immersion",
        title: "listening as voters tried to sign in.",
        tool: "Contextual inquiry · Think-aloud protocol",
        toolLabel: "Tool",
        body: "We used a think-aloud protocol during onboarding. As voters described what they expected at each step, we mapped actions, questions and emotions on the current journey.",
        mapTitle: "As-Is journey mapping",
        momentLane: "Moment and actions",
        painLane: "Pains",
        emotionLane: "Emotions",
        verbatimsTitle: "What voters say about the current app",
        verbatimsSourceLabel: "Source",
        lensesTitle: "three perspectives on the same journey.",
        lensesBody:
          "To understand where people struggled, we reviewed the interface, the wording and how other digital identity services handled onboarding.",
        heuristicLabel: "Usability",
        heuristicTitle: "Heuristic analysis",
        heuristicBody:
          "We used Nielsen’s ten usability heuristics to identify barriers and compare our assessment with voters’ accounts.",
        communicationLabel: "Communication",
        communicationTitle: "Communication",
        communicationBody:
          "We used the electoral court’s inclusive language guide to review terms and instructions.",
        communicationRef:
          "Reference: TSE inclusive-language guide (tse.jus.br).",
        marketLabel: "Market",
        marketTitle: "digital identity benchmarks.",
        marketBody:
          "In business benchmarking, we studied national and international references in digital identity, public services, and inclusion apps — looking for patterns that could raise authentication, onboarding, accessibility, and trust in e-Título.",
        lensesClose:
          "Three demands kept surfacing. Voters had to recall information, interpret unfamiliar terms and work out how to recover from errors.",
      },
      s03: {
        label: "Methodology",
        title: "from observation to testing a new way in.",
        phases: [
          {
            left: {
              label: "Immersion",
              detail:
                "As-is journey analysis, heuristic evaluation, app-store review analysis, pain and needs analysis, market benchmarks, and technical requirements gathering.",
            },
            right: {
              label: "Definition",
              detail:
                "Persona definition, to-be journey structuring with participation from specialists in UX, accessibility, service design, and technology.",
            },
          },
          {
            left: {
              label: "Ideation",
              detail:
                "Co-creation sessions with the team to develop solutions that meet the mapped needs.",
            },
            right: {
              label: "Prototyping",
              detail:
                "The team worked on the style guide, copy, messages and interactive prototypes for early testing.",
            },
          },
          {
            left: {
              label: "Validation",
              detail:
                "Usability tests with real users, ensuring the proposed solutions are effective.",
            },
            right: {
              label: "Continuous Improvement",
              detail:
                "Opportunity Solution Tree methodology to map future evolutions of the app.",
            },
          },
        ] as const,
      },
      s04: {
        label: "Definition",
        title: "seven profiles to guide decisions.",
        intro:
          "We grouped motivations and barriers into seven personas. Those profiles helped us explore 70 feature ideas and develop two possible future journeys.",
        insightsLabel: "Insights",
        insights: [
          { value: "7", label: "personas" },
          { value: "70", label: "feature ideas" },
          { value: "2", label: "To-Be journey visions" },
        ],
        quoteLabel: "Verbatim",
        motivationLabel: "Motivation",
        objectiveLabel: "Objective",
      },
      s05: {
        label: "Key insight",
        quote: "The service required voters to be ",
        quoteAccent: "resilient",
        quoteEnd: ", when it should have protected them.",
        body: "Journey synthesis revealed that problems weren't in an isolated feature, but distributed across the entire service ecosystem — from onboarding to recurring use, from competing players to support and internal governance processes.",
      },
      s06: {
        label: "Key pain points identified",
        title: "where voters lost their way.",
      },
      s07: {
        label: "07 / 08 · To-Be journey",
        title: "a new path in three stages.",
        intro:
          "We grouped the 12 onboarding steps into entry, identity verification and activation. The map shows how voters would confirm their identity and start using the app.",
        mapTitle: "To-Be journey · Onboarding",
        phases: [
          { label: "Entry", count: 3 },
          { label: "Identity", count: 5 },
          { label: "Activation", count: 4 },
        ],
      },
      s08: {
        label: "08 / 08 · Continuous improvement",
        title: "what comes next for the service.",
        intro:
          "We grouped opportunities by when they could make a difference to help the electoral court plan future releases.",
      },
      closing: {
        kicker: "New e-Título onboarding · TSE",
        titleBefore:
          "Leading the CX squad meant connecting each stage of discovery and keeping the team focused on barriers in the voter’s digital ",
        titleAccent: "experience.",
      },
    },
  },
};
