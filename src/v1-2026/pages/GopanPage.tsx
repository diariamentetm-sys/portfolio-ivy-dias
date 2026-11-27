import { CaseBlockSection, CaseImage } from "../../components/cases/CaseBlocks";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";

const LOGIN_SRC = "/images/v2/gopan/login.png";
const PROPOSTAS_SRC = "/images/v2/gopan/propostas.png";
const SIMULACAO_SRC = "/images/v2/gopan/simulacao.png";

const pageCopy = {
  pt: {
    challengeLabel: "01 · Desafio",
    challengeTitle: "Crédito veicular B2B e B2B2C no Banco Pan",
    challengeBody:
      "Como product designer na tribo de veículos, atuei em definições estratégicas de design, UX e UI para a stream de parceiros e cliente final — orquestrando processos de crédito veicular em contexto B2B e B2B2C.",
    loginLabel: "02 · Login",
    loginTitle: "Acesso go!PAN Veículos",
    loginBody:
      "Tela de entrada da plataforma: identidade go!PAN + Banco Pan, autenticação e onboarding do parceiro no fluxo de crédito.",
    propostasLabel: "03 · Propostas",
    propostasTitle: "Gestão de propostas em escala",
    propostasBody:
      "Lista de propostas com origem, dados do cliente, status e ações — do crédito pendente ao pagamento realizado.",
    simulacaoLabel: "04 · Simulação",
    simulacaoTitle: "Resultado da simulação",
    simulacaoBody:
      "Escolha de prazos e parcelas, resumo do financiamento e continuidade da proposta aprovada no fluxo go!PAN.",
    discoveryLabel: "Discovery",
    discoveryItems:
      "Distribuição de cotas · Resultado da simulação · Biometria · Formalização",
    deliveryLabel: "Delivery",
    deliveryItems:
      "App ativo · Formalização da proposta · Assinatura digital · Acompanhamento",
  },
  en: {
    challengeLabel: "01 · Challenge",
    challengeTitle: "Vehicle credit B2B and B2B2C at Banco Pan",
    challengeBody:
      "As a product designer on the vehicles tribe, I owned strategic design, UX and UI decisions for the partner and end-customer stream — orchestrating vehicle-credit processes in B2B and B2B2C contexts.",
    loginLabel: "02 · Login",
    loginTitle: "go!PAN Veículos access",
    loginBody:
      "Platform entry screen: go!PAN + Banco Pan identity, authentication and partner onboarding into the credit flow.",
    propostasLabel: "03 · Proposals",
    propostasTitle: "Proposal management at scale",
    propostasBody:
      "Proposal list with origin, customer data, status and actions — from pending credit to payment completed.",
    simulacaoLabel: "04 · Simulation",
    simulacaoTitle: "Simulation result",
    simulacaoBody:
      "Term and installment selection, financing summary and next step for an approved go!PAN proposal.",
    discoveryLabel: "Discovery",
    discoveryItems:
      "Quota distribution · Simulation result · Biometrics · Formalization",
    deliveryLabel: "Delivery",
    deliveryItems:
      "Live app · Proposal formalization · Digital signature · Tracking",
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
      <CaseBlockSection label={copy.challengeLabel} title={copy.challengeTitle}>
        <p className="max-w-3xl body-md">{copy.challengeBody}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 max-w-3xl">
          <div>
            <p className="eyebrow mb-2 text-accent">{copy.discoveryLabel}</p>
            <p className="body-md">{copy.discoveryItems}</p>
          </div>
          <div>
            <p className="eyebrow mb-2 text-accent">{copy.deliveryLabel}</p>
            <p className="body-md">{copy.deliveryItems}</p>
          </div>
        </div>
      </CaseBlockSection>

      <CaseBlockSection label={copy.loginLabel} title={copy.loginTitle}>
        <p className="max-w-3xl body-md mb-6">{copy.loginBody}</p>
        <CaseImage src={LOGIN_SRC} alt={copy.loginTitle} priority />
      </CaseBlockSection>

      <CaseBlockSection label={copy.propostasLabel} title={copy.propostasTitle}>
        <p className="max-w-3xl body-md mb-6">{copy.propostasBody}</p>
        <CaseImage src={PROPOSTAS_SRC} alt={copy.propostasTitle} />
      </CaseBlockSection>

      <CaseBlockSection label={copy.simulacaoLabel} title={copy.simulacaoTitle}>
        <p className="max-w-3xl body-md mb-6">{copy.simulacaoBody}</p>
        <CaseImage src={SIMULACAO_SRC} alt={copy.simulacaoTitle} />
      </CaseBlockSection>
    </CaseStudyLayout>
  );
}
