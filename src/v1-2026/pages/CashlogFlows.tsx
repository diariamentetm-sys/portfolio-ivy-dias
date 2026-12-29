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
  function diagram(mobile: boolean) {
    const id = mobile ? "cf-phone" : "cf-wide";
    const dir = role === 0 ? 1 : -1;
    const count = steps.length - 3;
    const height = mobile ? 398 + steps.length * 140 : 686;
    const order = mobile ? [0,1,2,3].filter(i => i !== entry).concat(entry) : [0,1,2,3];
    const points = steps.map((step, i) => {
      const col = i < count ? i / (count - 1) : 1 - (i - count) / 2;
      return {
        x: mobile ? 153 : 600 + dir * (col - .5) * 900,
        y: mobile ? 464 + i * 140 : i < count ? 366 : 574,
        w: step.decision ? 116 : 108, h: step.decision ? 62 : 34,
      };
    });
    function arrow(d: string, muted = false, dashed = false) {
      return <path d={d} fill="none" stroke={muted ? "#868686" : "#151515"} strokeWidth={2}
        strokeDasharray={dashed ? "6 5" : undefined} markerEnd={`url(#${id}-${muted ? "gray" : "ink"})`} />;
    }
    function label(title: string, x: number, y: number, color: string, split = false) {
      const words = title.split(" ");
      const lines = split && words.length > 1 ? [words[0], words.slice(1).join(" ")] : [title];
      return <text x={x} y={y} fill={color} fontSize={mobile ? 15 : 17} textAnchor="middle" fontWeight={700}>
        {lines.map((line,i) => <tspan key={i} x={x} y={y + 6 + (i - (lines.length - 1)/2)*19}>{line}</tspan>)}
      </text>;
    }
    function pill(title: string, x: number, y: number, width: number, fill: string, ink: string) {
      const h = mobile ? 44 : 52;
      return <g><rect x={x-width/2} y={y-h/2} width={width} height={h} rx={h/2} fill={fill} />
        {label(title,x,y,ink)}</g>;
    }
    function alertBadge(n: number, x: number, y: number, star = false) {
      return <g transform={`translate(${x} ${y})`}>
        <rect x="-39" y="-13" width="78" height="26" rx="13" fill="#121212"/>
        <text fill="white" textAnchor="middle" y="5" fontSize="13" fontWeight="600">{t("Aviso","Alert")} {n}{star && "*"}</text>
      </g>;
    }
    const center = mobile ? 153 : 600;
    return (
      <svg className={mobile ? "cf-phone" : "cf-wide"} viewBox={`0 0 ${mobile ? 360 : 1200} ${height}`}
        role="img" aria-label={[roles[role], "Login", "Dashboard", menu[entry], ...steps.map(a=>a.title)].join(" → ")}>
        <defs>
          {["ink","gray"].map((tone,i) => <marker key={tone} id={id+"-"+tone} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M1 1L6 4L1 7" fill="none" stroke={i ? "#868686" : "#151515"} strokeWidth="1.8"/>
          </marker>)}
        </defs>
        {pill("Login",center,34,136,"#121212","white")}
        {arrow(mobile ? "M153 56V84" : "M600 60V86")}
        {pill("Dashboard",center,mobile ? 108 : 114,180,"var(--ivy-blue)","white")}
        {order.map((index,j) => {
          const chosen = index === entry;
          const x = mobile ? 153 : 150+300*j;
          const y = mobile ? 179+62*j : 224;
          const sign = x < center ? -1 : 1;
          return <g key={index}>
            {arrow(mobile
              ? `M63 108H32Q20 108 20 120V${y-12}Q20 ${y} 32 ${y}H43`
              : `M600 140V156Q600 168 ${600+sign*12} 168H${x-sign*12}Q${x} 168 ${x} 180V196`, !chosen)}
            {pill(menu[index],x,y,216,chosen ? "var(--ivy-blue)" : "#efefef",chosen ? "white" : "#151515")}
            {chosen && role !== 0 && alertBadge(1,mobile ? 310 : x-81,mobile ? y : y+39)}
          </g>;
        })}
        {role === 0 && arrow(mobile
          ? "M261 884H335Q350 884 350 869V318Q350 303 335 303H264"
          : "M1158 574H1170Q1186 574 1186 558V240Q1186 224 1170 224H1161",false,true)}
        {points.map(({x,y,w,h},i) => {
          const step = steps[i];
          const prev = points[i-1];
          const vertical = mobile || i === 0 || i === count;
          const direction = i < count ? dir : -dir;
          const startY = prev ? prev.y+prev.h : mobile ? 387 : 250;
          const lime = step.title === "PEP" || (role === 0 && step.notice === 1);
          return <g key={step.title}>
            {arrow(vertical ? `M${x} ${startY}V${y-h-2}` : `M${prev.x+direction*prev.w} ${y}H${x-direction*(w+2)}`)}
            {step.decision
              ? <path d={`M${x} ${y-h}l${w} ${h} -${w} ${h} -${w} -${h}Z`} fill="var(--ivy-lav)" />
              : <rect x={x-w} y={y-h} width={2*w} height={2*h} rx={lime ? h : 14} fill={lime ? "var(--ivy-lime)" : "var(--ivy-blue)"} />}
            {label(step.title,x,y,step.decision || lime ? "black" : "white",true)}
            {step.notice && alertBadge(step.notice,mobile ? 307 : i === count-1 ? x+72 : x,mobile ? y-30 : y+h+18,step.conditional)}
          </g>;
        })}
      </svg>
    );
  }

  return (
    <section className="cash-flow" aria-labelledby="cf-heading">
      <p className="eyebrow mb-4">{t("Nova solução · fluxos de uso", "New solution · user flows")}</p>
      <h3 id="cf-heading">{t("uma demanda, três caminhos.", "one request, three paths.")}</h3>
      <p>{t("Na plataforma MI, era preciso recorrer ao e-mail para saber com quem estava a aprovação. No Cashlog, desenhamos os fluxos por perfil para definir quem recebe cada aviso e em que momento a demanda avança.", "On the MI platform, people relied on email to find out who was reviewing a request. For Cashlog, we mapped each role’s path to define when a request moves forward and who gets notified.")}</p>
      <div className="cf-roles" role="group" aria-label={t("Escolha um perfil", "Choose a role")}>
        {roles.map((name, i) => <button key={i} type="button" aria-pressed={i === role} aria-controls="cf-route" onClick={() => setRole(i)}>{name}</button>)}
      </div>
      <div id="cf-route">
        <p aria-live="polite" className="cf-story">{stories[role]}</p>
        <div className="cf-legend">
          <span>{t("Tela ou ação","Screen or action")}</span>
          <span>{t("Decisão","Decision")}</span>
          <span>{t("Resultado","Outcome")}</span>
        </div>
        {diagram(false)}
        {diagram(true)}
        <div className="cf-foot">{role === 0
          ? t("↳ Após o envio, a demanda fica disponível em Minhas solicitações.", "↳ After submission, the request appears in My requests.")
          : t("* Os avisos de Negócios e Finanças variam conforme o número de aprovadores.", "* Business and Finance alerts depend on the number of approvers.")}</div>
      </div>
    </section>
  );
}
