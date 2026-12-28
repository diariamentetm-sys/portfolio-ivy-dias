/** Public pages used to stamp unique meta into dist HTML shells (SPA crawlability). */
export const SITE_ORIGIN = "https://www.ivydc.cx";
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/images/ivy-hero-glass-board.png`;
export const LOCALES = ["pt", "en"];

const pagesByLocale = {
  pt: [
    {
      barePath: "/",
      title: "Ivy DC | Customer Experience Specialist | UX & Service Design",
      description:
        "Portfólio de Ivy Dias de Campos: 20+ anos em CX, Service Design e User Research. Cases reais com TSE, Claro, Polícia Federal, TrustHub e fintechs B2B.",
      type: "website",
    },
    {
      barePath: "/cases/cashlog",
      title: "Cashlog | Raízen e MJV | UX/UI Design | Ivy DC",
      description:
        "Na MJV, entrevistei 15 profissionais e desenhei fluxos e interfaces para acompanhar solicitações de investimento da Raízen no Cashlog.",
      type: "article",
    },
    {
      barePath: "/about",
      title: "Sobre | Ivy DC",
      description:
        "Sobre Ivy Dias — CX, Service Design e experiência de produto.",
      type: "website",
    },
    {
      barePath: "/contact",
      title: "Contato | Ivy DC",
      description:
        "Canais para conversar com Ivy Dias sobre CX, Service Design e produto.",
      type: "website",
    },
    {
      barePath: "/testimonials",
      title: "Depoimentos | Ivy DC",
      description:
        "Depoimentos de quem trabalhou com Ivy Dias em CX, Service Design e produto.",
      type: "website",
    },
    {
      barePath: "/cases/claro",
      title: "Claro | Service Design para cards de venda | Ivy DC",
      description:
        "Na Claro, facilitei workshops com produto, design e tecnologia para definir o que destacar nos cards de venda do claro.com.br.",
      type: "article",
    },
    {
      barePath: "/cases/gerenciador-de-riscos-com-ai",
      title: "RiskAI | Petrobras | Service Design | Ivy DC",
      description:
        "Na Claro Empresas, mapeei com as equipes da Petrobras como os analistas consultavam fontes e testei a proposta de um assistente de IA para análise de riscos.",
      type: "article",
    },
    {
      barePath: "/cases/eskgo",
      title: "eskgo. | Product Builder | Ivy DC",
      description:
        "No workshop da AI Creative Builders, desenhei e desenvolvi o eskgo. com IA, integrei o banco de dados e publiquei o app na Vercel em dois dias.",
      type: "article",
    },
    {
      barePath: "/cases/unilever",
      title: "Unilever | Service Design e Product Discovery | ivy.dc",
      description:
        "Case de Service Design e Product Discovery para a Unilever, com foco em arquitetura metodológica, facilitação de Design Sprint, Employee Experience e validação de uma plataforma digital de autosserviço.",
      type: "article",
    },
    {
      barePath: "/cases/etitulo",
      title: "e-Título | TSE | Liderança de CX | Ivy DC",
      description:
        "Liderei a squad de CX e coordenei o cronograma do Product Discovery para investigar barreiras de acessibilidade no primeiro acesso ao e-Título.",
      type: "article",
    },
    {
      barePath: "/cases/bbnk",
      title: "BBNK | Banking as a Service | Ivy DC",
      description:
        "Case BBNK: experiência bancária white label e banking as a service com navegação dinâmica e foco em operações rápidas e seguras.",
      type: "article",
    },
    {
      barePath: "/cases/gopan",
      title: "go!PAN | Banco PAN | Product Design | Ivy DC",
      description:
        "No Banco PAN, trabalhei com pesquisa, produto e desenvolvimento para facilitar a simulação e o acompanhamento de propostas de financiamento de veículos.",
      type: "article",
    },
    {
      barePath: "/cases/trusthub",
      title: "TrustHub | Conta Digital PME | Ivy DC",
      description:
        "Case TrustHub: conta digital para PMEs com pagamentos, transferências e suporte em uma experiência clara e consistente.",
      type: "article",
    },
    {
      barePath: "/cases/policia-federal",
      title: "Polícia Federal | Workshop Service Design | Ivy DC",
      description:
        "Workshop de padronização de computadores na Polícia Federal: facilitação, jornadas AS-IS/TO-BE e backlog priorizado de Service Design.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas",
      title: "Entre Jornadas | Blog de CX | Ivy DC",
      description:
        "Blog de Ivy Dias sobre Customer Experience, service design e construção de produtos digitais.",
      type: "website",
    },
    {
      barePath: "/entre-jornadas/17-blueprints-b2b-em-2-meses",
      title: "Teatro dos Cinco Blueprints | Entre Jornadas | Ivy DC",
      description:
        "Prometeram 5 Service Blueprints. Saíram 17 em 2 meses: Service Design, pesquisa e IA num prazo impossível de contact center B2B.",
      type: "article",
    },
    {
      barePath:
        "/entre-jornadas/como-eu-faria-produto-e-cx-morarem-na-mesma-casa",
      title:
        "Como eu faria Produto e CX morarem na mesma casa | Entre Jornadas | Ivy DC",
      description:
        "Uma metáfora do encanador para imaginar CX e UX dentro dos produtos, com governança transversal e sem mirante distante.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas/por-que-a-area-de-produtos-nao-gosta-de-cx",
      title:
        "Por que a área de Produtos não gosta de CX? | Entre Jornadas | Ivy DC",
      description:
        "Observações de quem vivenciou o atrito entre CX e Produtos: backlog, política interna e até onde a voz do cliente pode circular.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas/pequenas-realidades-impossiveis-nos-dias-de-hoje",
      title:
        "Pequenas realidades impossíveis nos dias de hoje | Entre Jornadas | Ivy DC",
      description:
        "Uma lembrança de 2011 que ainda pergunta se certos encontros de trabalho cabem no mundo de hoje.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas/como-mostrei-o-que-era-cx",
      title:
        "Como mostrei o trabalho de CX num lugar onde ninguém sabia bem se isso era pra comer ou passar no cabelo. | Entre Jornadas | Ivy DC",
      description:
        "Cheguei como CX num portal de telecom sem território definido. Mapeamento, pesquisa e rotina com o time foram o caminho para conquistar espaço e voz para o cliente.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas/projeto-atrasado-problema-nao-era-cronograma",
      title:
        "O projeto estava atrasado, mas o problema não era o cronograma | Entre Jornadas | Ivy DC",
      description:
        "A história de um discovery de inteligência artificial que tinha cronograma, método e um time excelente. Só esqueceram de combinar com a organização.",
      type: "article",
    },
  ],
  en: [
    {
      barePath: "/",
      title: "Ivy DC | Customer Experience Specialist | UX & Service Design",
      description:
        "Portfolio of Ivy Dias de Campos: 20+ years in CX, Service Design and User Research. Real cases with TSE, Claro, Federal Police, TrustHub and B2B fintechs.",
      type: "website",
    },
    {
      barePath: "/cases/cashlog",
      title: "Cashlog | Raízen and MJV | UX/UI Design | Ivy DC",
      description:
        "At MJV, I interviewed 15 professionals and designed flows and interfaces for tracking investment requests in Raízen’s Cashlog platform.",
      type: "article",
    },
    {
      barePath: "/about",
      title: "About | Ivy DC",
      description:
        "About Ivy Dias — CX, Service Design and product experience.",
      type: "website",
    },
    {
      barePath: "/contact",
      title: "Contact | Ivy DC",
      description:
        "Channels to talk with Ivy Dias about CX, Service Design and product.",
      type: "website",
    },
    {
      barePath: "/testimonials",
      title: "Testimonials | Ivy DC",
      description:
        "Testimonials from people who worked with Ivy Dias on CX, Service Design and product.",
      type: "website",
    },
    {
      barePath: "/cases/claro",
      title: "Claro | Service Design for sales cards | Ivy DC",
      description:
        "At Claro, I led workshops with product, design and engineering teams to decide what to highlight on sales cards at claro.com.br.",
      type: "article",
    },
    {
      barePath: "/cases/gerenciador-de-riscos-com-ai",
      title: "RiskAI | Petrobras | Service Design | Ivy DC",
      description:
        "At Claro Empresas, I mapped how Petrobras analysts consulted sources and tested a proposed AI assistant for risk analysis.",
      type: "article",
    },
    {
      barePath: "/cases/eskgo",
      title: "eskgo. | Product Builder | Ivy DC",
      description:
        "At an AI Creative Builders workshop, I designed and built eskgo. with AI, connected its database and deployed it to Vercel in two days.",
      type: "article",
    },
    {
      barePath: "/cases/unilever",
      title: "Unilever | Service Design & Product Discovery | ivy.dc",
      description:
        "Service Design and Product Discovery case for Unilever, focused on methodological architecture, Design Sprint facilitation, Employee Experience and validation of a digital self-service platform.",
      type: "article",
    },
    {
      barePath: "/cases/etitulo",
      title: "e-Título | TSE | CX Leadership | Ivy DC",
      description:
        "I led the CX team and coordinated the product discovery schedule to investigate accessibility barriers for first-time users of Brazil’s e-Título digital voter ID app.",
      type: "article",
    },
    {
      barePath: "/cases/bbnk",
      title: "BBNK | Banking as a Service | Ivy DC",
      description:
        "BBNK case: white-label banking and banking-as-a-service experience with dynamic navigation and fast, secure operations.",
      type: "article",
    },
    {
      barePath: "/cases/gopan",
      title: "go!PAN | Banco PAN | Product Design | Ivy DC",
      description:
        "At Banco PAN, I worked with research, product and engineering teams to help dealers compare vehicle financing options and track applications.",
      type: "article",
    },
    {
      barePath: "/cases/trusthub",
      title: "TrustHub | SME Digital Account | Ivy DC",
      description:
        "TrustHub case: digital account for SMEs with payments, transfers and support in a clear, consistent experience.",
      type: "article",
    },
    {
      barePath: "/cases/policia-federal",
      title: "Federal Police | Service Design Workshop | Ivy DC",
      description:
        "Federal Police computer-standardization workshop: facilitation, AS-IS/TO-BE journeys and a prioritized Service Design backlog.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas",
      title: "Between Journeys | CX Blog | Ivy DC",
      description:
        "Ivy Dias’s blog on Customer Experience, service design and building digital products.",
      type: "website",
    },
    {
      barePath: "/entre-jornadas/17-blueprints-b2b-em-2-meses",
      title: "Theater of the Five Blueprints | Between Journeys | Ivy DC",
      description:
        "They promised 5 Service Blueprints. We delivered 17 in 2 months: Service Design, research, and AI on an impossible B2B contact center deadline.",
      type: "article",
    },
    {
      barePath:
        "/entre-jornadas/como-eu-faria-produto-e-cx-morarem-na-mesma-casa",
      title:
        "How I’d make Product and CX live in the same house | Between Journeys | Ivy DC",
      description:
        "A plumber metaphor for imagining CX and UX inside products, with transversal governance and no distant lookout.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas/por-que-a-area-de-produtos-nao-gosta-de-cx",
      title:
        "Why doesn’t the Product area like CX? | Between Journeys | Ivy DC",
      description:
        "Notes from living the friction between CX and Product: backlog ownership, internal politics, and how far the customer’s voice is allowed to travel.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas/pequenas-realidades-impossiveis-nos-dias-de-hoje",
      title: "Small impossible realities these days | Between Journeys | Ivy DC",
      description:
        "A 2011 memory that still asks whether some ways of working can exist today.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas/como-mostrei-o-que-era-cx",
      title:
        "How I showed what CX was in a place where nobody knew if it was something to eat or put in your hair | Between Journeys | Ivy DC",
      description:
        "I arrived as CX on a telecom portal with no defined territory. Mapping, research, and routines with the team were how I earned space and a voice for the customer.",
      type: "article",
    },
    {
      barePath: "/entre-jornadas/projeto-atrasado-problema-nao-era-cronograma",
      title:
        "The project was late, but the problem wasn’t the schedule | Between Journeys | Ivy DC",
      description:
        "The story of an AI discovery that had a timeline, a method, and a strong team, and still stumbled on what the organization never agreed to.",
      type: "article",
    },
  ],
};

function localizePath(locale, barePath) {
  if (barePath === "/") return `/${locale}`;
  return `/${locale}${barePath}`;
}

export const publicPages = LOCALES.flatMap((locale) =>
  pagesByLocale[locale].map((page) => ({
    path: localizePath(locale, page.barePath),
    barePath: page.barePath,
    locale,
    title: page.title,
    description: page.description,
    type: page.type,
    image: DEFAULT_OG_IMAGE,
    lang: locale === "pt" ? "pt-BR" : "en",
  })),
);
