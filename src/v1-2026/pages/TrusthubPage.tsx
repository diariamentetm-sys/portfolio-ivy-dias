import { CaseBlockSection, CaseQuote } from "../../components/cases/CaseBlocks";
import { CaseStudyLayout } from "../../components/layout/CaseStudyLayout";
import { useContent } from "../../content/ContentContext";
import { resolveCaseStudyConfig } from "../../data/seedProjects";
import { useLocale } from "../../i18n/LocaleContext";
import {
  getManagedProject,
  getSectionImages,
  resolveOverviewSrc,
} from "../../utils/projectMedia";

const OVERVIEW_FALLBACK = "/images/trusthub-overview.jpg";
const OVERVIEW_CACHE_BUST = "v=20260722hq2";

const PLATFORM_SCREENS = [
  {
    src: "/images/trusthub-transferencias.png",
    altPt: "TrustHub — Minhas Transferências",
    altEn: "TrustHub — My Transfers",
  },
  {
    src: "/images/trusthub-favorecidos.png",
    altPt: "TrustHub — Favorecidos",
    altEn: "TrustHub — Recipients",
  },
] as const;

/** Prefer the high-res local asset; CMS may still point at the old low-res PNG. */
function resolveTrusthubOverviewSrc(src: string) {
  const trimmed = src.trim();
  if (
    !trimmed ||
    trimmed.includes("trusthub-overview.png") ||
    /\/images\/trusthub-overview(\?|$)/.test(trimmed)
  ) {
    return `${OVERVIEW_FALLBACK}?${OVERVIEW_CACHE_BUST}`;
  }
  if (trimmed.includes("trusthub-overview.jpg")) {
    const [path] = trimmed.split("?");
    return `${path}?${OVERVIEW_CACHE_BUST}`;
  }
  return trimmed;
}

const pageCopy = {
  pt: {
    overviewLabel: "Visão geral",
    overviewTitle: "a rotina de pagamentos de uma pequena empresa.",
    overviewBody:
      "Para quem administra uma pequena empresa, conferir um pagamento e repetir uma transferência são tarefas próximas. Na TrustHub, trabalhei na página de apresentação da Conta Pag Digital e na interface que reunia pagamentos, depósitos, transferências, extratos e suporte.",
    uiLabel: "Interface",
    uiTitle: "o caminho entre o histórico e os favorecidos.",
    uiBody:
      "Imagine que você precisa pagar novamente um fornecedor. No histórico, a referência é uma transação que já aconteceu. Na lista de favorecidos, é a pessoa ou empresa que vai receber. As telas mostram como organizei a informação para cada uma dessas buscas.",
    challengeLabel: "Desafio",
    challenge:
      "O nome de um fornecedor pode ser a pista para encontrar um comprovante ou o ponto de partida para um novo pagamento. Desenhei a área de transferências pensando nessas duas intenções.",
  },
  en: {
    overviewLabel: "Overview",
    overviewTitle: "everyday payments for a small business.",
    overviewBody:
      "For a small business owner, checking a payment and repeating a transfer are closely related tasks. I worked on the Conta Pag Digital landing page and the interface that brought payments, deposits, transfers, statements and support together.",
    uiLabel: "Interface",
    uiTitle: "from past transfers to saved recipients.",
    uiBody:
      "Imagine paying a supplier again. In the transaction history, you look for a past payment. In the recipient list, you look for a person or company. The screens show how I organized information around those two searches.",
    challengeLabel: "Challenge",
    challenge:
      "A supplier’s name can help someone find a past payment or start a new one. I designed the transfers area around those two intentions.",
  },
} as const;

export function TrusthubPage() {
  const { locale } = useLocale();
  const { content } = useContent();
  const copy = pageCopy[locale];
  const config = resolveCaseStudyConfig("trusthub", locale, content.projects);
  const project = getManagedProject(content.projects, "trusthub");
  const overviewSrc = resolveOverviewSrc(project, OVERVIEW_FALLBACK);
  const overviewImages = getSectionImages(project, locale, 0);

  const heroSrc = resolveTrusthubOverviewSrc(
    overviewSrc || overviewImages[0]?.src?.trim() || OVERVIEW_FALLBACK,
  );

  return (
    <CaseStudyLayout config={config}>
      <CaseBlockSection number="01" label={copy.overviewLabel} title={copy.overviewTitle}>
        <p className="max-w-3xl body-md">{copy.overviewBody}</p>
        {heroSrc ? (
          <div className="mt-8">
            <img
              src={heroSrc}
              alt={`${config.title}${config.titleAccent ?? ""}`}
              className="block h-auto w-full rounded-2xl shadow-card bg-white"
              loading="eager"
              decoding="async"
            />
          </div>
        ) : null}
      </CaseBlockSection>

      <CaseBlockSection number="02" label={copy.uiLabel} title={copy.uiTitle}>
        <p className="max-w-3xl body-md">{copy.uiBody}</p>
        <div className="mt-8 flex flex-col gap-6">
          {PLATFORM_SCREENS.map((screen) => (
            <img
              key={screen.src}
              src={screen.src}
              alt={locale === "pt" ? screen.altPt : screen.altEn}
              className="block h-auto w-full rounded-2xl shadow-card bg-white"
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </CaseBlockSection>

      <CaseQuote
        label={copy.challengeLabel}
        quote={copy.challenge}
        maxWidth="max-w-3xl"
      />
    </CaseStudyLayout>
  );
}
