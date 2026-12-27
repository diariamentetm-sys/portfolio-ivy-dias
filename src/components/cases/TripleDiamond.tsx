import { useId } from "react";

export type DiamondPoint = {
  label: string;
  detail: string;
  /** Shorter label for the diagram node; falls back to `label`. */
  diagramLabel?: string;
};

export type DiamondPhase = {
  /** Optional diamond-group title (e.g. Problema). Omit when content has no group labels. */
  title?: string;
  left: DiamondPoint;
  right: DiamondPoint;
};

type TripleDiamondProps = {
  /** Two phases = Double Diamond; three = Triple Diamond. */
  phases:
    | readonly [DiamondPhase, DiamondPhase]
    | readonly [DiamondPhase, DiamondPhase, DiamondPhase];
  /** Decision gates between diamonds. Omit when the source content has none. */
  milestones?:
    | readonly [DiamondPoint, DiamondPoint, DiamondPoint]
    | readonly [DiamondPoint, DiamondPoint, DiamondPoint, DiamondPoint];
  /** Accessible name for the diagram. */
  ariaLabel?: string;
};

const ink = "var(--ivy-ink, #000)";
const blue = "var(--ivy-blue, #0728eb)";
const lilac = "var(--ivy-lav, #d5c9ff)";
const lime = "var(--ivy-lime, #d6fa19)";
const colors = [[lilac, blue], [lime, lilac], [blue, lime]] as const;
const span = 320;
const inset = 46;

function ProcessMap({ phases, milestones, ariaLabel }: TripleDiamondProps) {
  const marker = "diamond-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const width = phases.length * span + inset * 2;
  const title = ariaLabel ?? (phases.length === 2 ? "Double Diamond" : "Triple Diamond");
  const description = phases.map((phase, i) =>
    [milestones?.[i]?.label, phase.title, phase.left.label, phase.right.label].filter(Boolean).join(" · ")
  ).concat(milestones?.[phases.length]?.label ?? "").filter(Boolean).join(" → ");

  return (
    <div role="region" aria-label={title} tabIndex={0}
      style={{ overflowX: "auto", overflowY: "hidden", maxWidth: "100%", overscrollBehaviorX: "contain" }}>
      <div style={{ minWidth: width * .9 }}>
        <svg viewBox={`0 0 ${width} 292`} role="img" aria-label={description}
          style={{ display: "block", width: "100%", height: "auto",
            maxWidth: "none", fontFamily: "var(--ivy-font, 'DM Sans', sans-serif)" }}>
          <defs>
            <marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0 0 8 4 0 8 2 4Z" fill={ink} />
            </marker>
          </defs>
          <g transform={`translate(${inset} 160)`} textAnchor="middle">
            {phases.map((phase, i) => {
              const pair = colors[i] ?? colors[0];
              return (
                <g key={i} transform={`translate(${i * span} 0)`}>
                  {phase.title && <text x="160" y="-130" fill={ink} fontWeight="800" fontSize="22" letterSpacing="-.7">{phase.title}</text>}
                  <path d="M0 0 C48 -34 108 -108 160 -108 V108 C108 108 48 34 0 0Z" fill={pair[0]} />
                  <path d="M160 -108 C212 -108 272 -34 320 0 C272 34 212 108 160 108Z" fill={pair[1]} />
                  {[phase.left, phase.right].map((point, side) => {
                    const label = point.diagramLabel ?? point.label;
                    const lines = label.length > 13 ? label.split(" ") : [label];
                    const x = side === 0 ? 93 : 227;
                    return (
                      <text key={side} fill={pair[side] === blue ? "#fff" : ink} fontWeight="700"
                        fontSize="16" letterSpacing="-.35">
                        {lines.map((line, j) => <tspan key={j} x={x} y={5 + 18 * (j - (lines.length - 1) / 2)}>{line}</tspan>)}
                      </text>
                    );
                  })}
                </g>
              );
            })}
            {phases.map((_, i) => (
              <g key={i} transform={`translate(${i * span} 0)`} fill="none" stroke={ink}
                strokeWidth="1.65" strokeLinecap="round" markerEnd={`url(#${marker})`}>
                <path d="M12 -6 Q94 -67 218 -26" />
                <path opacity=".6" d="M227 27 Q168 94 96 23" />
                {i < phases.length - 1 ? <>
                  <path d="M99 -23 C170 -108 290 -59 400 -28" />
                  <path opacity=".55" d="M413 33 C320 116 242 80 192 53" />
                </> : <path d="M235 -26 Q272 -47 309 -7" />}
              </g>
            ))}
            {Array.from({ length: phases.length + 1 }, (_, i) => (
              <g key={i} transform={`translate(${i * span} 0)`}>
                <circle r="17" fill={ink} />
                {milestones?.[i] && <text y="-103" fill={ink} fontWeight="600" fontSize="15">{milestones[i]?.label}</text>}
              </g>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}

function buildColumns(
  phases: TripleDiamondProps["phases"],
  milestones: TripleDiamondProps["milestones"],
) {
  const halves = phases.flatMap((phase, index) => [
    { key: `p${index}l`, point: phase.left, tone: "half" as const },
    { key: `p${index}r`, point: phase.right, tone: "half" as const },
  ]);

  if (!milestones) return halves;

  const columns: Array<{
    key: string;
    point: DiamondPoint;
    tone: "gate" | "half";
  }> = [];

  milestones.forEach((gate, index) => {
    columns.push({ key: `m${index}`, point: gate, tone: "gate" });
    const left = halves[index * 2];
    const right = halves[index * 2 + 1];
    if (left) columns.push(left);
    if (right) columns.push(right);
  });

  return columns;
}

/**
 * @description Double or triple diamond process map — diverge/converge diamonds + optional gates + detail columns.
 * @variant double (2 phases) | triple (3 phases)
 * @usedBy EtituloPage | RiskaiPage | UnileverPage
 */
export function TripleDiamond({
  phases,
  milestones,
  ariaLabel,
}: TripleDiamondProps) {
  const isDouble = phases.length === 2;
  const hasMilestones = Boolean(milestones);
  const columns = buildColumns(phases, milestones);

  const rootClass = [
    "triple-diamond",
    isDouble ? "triple-diamond--double" : "",
    hasMilestones ? "" : "triple-diamond--steps-only",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClass}>
      <ProcessMap phases={phases} milestones={milestones} ariaLabel={ariaLabel} />

      <div className="triple-diamond__columns">
        {columns.map((column) => (
          <div
            key={column.key}
            className={`triple-diamond__column triple-diamond__column--${column.tone}`}
          >
            <p className="triple-diamond__column-label">{column.point.label}</p>
            <p className="triple-diamond__column-detail">{column.point.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
