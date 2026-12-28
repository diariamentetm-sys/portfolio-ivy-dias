import { useState } from "react";
import "./CashlogFlows.css";

type Step = { title: string; notice?: number; decision?: boolean; conditional?: boolean };

export function CashlogFlows({ pt }: { pt: boolean }) {
  const [role, setRole] = useState(0);
  const t = (br: string, en: string) => pt ? br : en;
  const roles = [
    t("Analista", "Analyst"),
    t("Coordenador de área", "Area coordinator"),
    t("Gerente de área", "Area manager"),
  ];
  const menu = [t("Nova demanda", "New request"), t("Notificações", "Notifications"), t("Perfil", "Profile"), t("Minhas solicitações", "My requests")];
  const entry = role === 0 ? 0 : 3;
  const stories = [
    t("O analista preenche primeiro os dados específicos e depois os gerais. Antes de enviar, confere o resumo. Em “Minhas solicitações”, acompanha o pedido após o envio.", "The analyst enters specific details, then general information, checks the summary and submits the request. They can track it in My requests."),
    t("O coordenador abre “Minhas solicitações”. Depois da primeira aprovação, a demanda passa pela Área 2 antes de entrar na priorização.", "The coordinator opens My requests. After the first approval, Area 2 reviews the request before prioritization."),
    t("O gerente também começa em “Minhas solicitações”. Neste fluxo, a aprovação da demanda leva diretamente à priorização.", "The manager also starts in My requests. In this flow, approval leads directly to prioritization."),
  ];
  const area2 = t("Aprovação da Área 2", "Area 2 approval");
  const steps: Step[] = role === 0 ? [
    { title: t("Características específicas", "Specific details") },
    { title: t("Características gerais", "General details") },
    { title: t("Resumo da demanda", "Request summary") },
    { title: t("Envio confirmado", "Submission confirmed"), notice: 1 },
    { title: t("Aprovação da Área 1", "Area 1 approval"), decision: true, notice: 2 },
    { title: area2, decision: true, notice: 3 },
  ] : [
    { title: t("Aprovação da demanda", "Request approval"), decision: true },
    ...(role === 1 ? [{ title: area2, decision: true, notice: 2 }] : []),
    { title: t("Priorização", "Prioritization"), decision: true },
    { title: t("Proposta de investimento", "Investment proposal"), notice: role === 1 ? 3 : 2 },
    { title: t("Gestão de negócios", "Business management"), decision: true, notice: 4, conditional: true },
    { title: t("Gestão de finanças", "Financial management"), decision: true, notice: 5, conditional: true },
    { title: "PEP", notice: 6 },
  ];
  const notice = (n: number, conditional = false) => (
    <small className="cf-notice">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0"/>
      </svg>
      {t("Aviso", "Alert")} {n}{conditional && "*"}
    </small>
  );

  return (
    <section className="cash-flow" aria-labelledby="cf-heading">
      <div className="cf-label">{t("Nova solução · fluxos de uso", "New solution · user flows")}</div>
      <h3 id="cf-heading">{t("uma demanda, três caminhos.", "one request, three paths.")}</h3>
      <p>{t("Na plataforma MI, era preciso recorrer ao e-mail para saber com quem estava a aprovação. No Cashlog, desenhamos os fluxos por perfil para definir quem recebe cada aviso e em que momento a demanda avança.", "On the MI platform, people relied on email to find out who was reviewing a request. For Cashlog, we mapped each role’s path to define when a request moves forward and who gets notified.")}</p>
      <div className="cf-roles" role="group" aria-label={t("Escolha um perfil", "Choose a role")}>
        {roles.map((name, i) => <button key={i} type="button" aria-pressed={i === role} aria-controls="cf-route" onClick={() => setRole(i)}>{name}</button>)}
      </div>
      <div id="cf-route">
        <p aria-live="polite" className="cf-story">{stories[role]}</p>
        <div className="cf-access">
          <span>Login</span><span aria-hidden="true">→</span><span>Dashboard</span>
          <div className="cf-menu">
            {menu.map((name, i) => <span key={i} data-chosen={entry === i}>{name}{i === 3 && role !== 0 && notice(1)}</span>)}
          </div>
        </div>
        <div className="cf-key">
          <strong>{menu[entry]}</strong>
          <span>◇ {t("Decisão", "Decision")}</span>
        </div>
        <ol className="cf-path" aria-label={roles[role]}>
          {steps.map(step => (
            <li key={step.title} data-decision={!!step.decision} data-highlight={step.title === "PEP" || (role === 0 && step.notice === 1)}>
              <div>{step.decision && <span aria-label={t("Decisão", "Decision")} role="img">◇ </span>}{step.title}</div>
              {step.notice && notice(step.notice, step.conditional)}
            </li>
          ))}
        </ol>
        <div className="cf-foot">{role === 0
          ? t("↳ Após o envio, a demanda fica disponível em Minhas solicitações.", "↳ After submission, the request appears in My requests.")
          : t("* Os avisos de Negócios e Finanças variam conforme o número de aprovadores.", "* Business and Finance alerts depend on the number of approvers.")}</div>
      </div>
    </section>
  );
}
