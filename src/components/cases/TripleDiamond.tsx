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

function CycleArrows() {
  return (
    <svg viewBox="0 0 48 48" className="triple-diamond__cycle" aria-hidden>
      <path
        d="M14 24c0-6.6 5.4-12 12-12 3.8 0 7.2 1.8 9.3 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M36.5 12.5v7h-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34 24c0 6.6-5.4 12-12 12-3.8 0-7.2-1.8-9.3-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M11.5 35.5v-7h7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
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
  const hasTitles = phases.some((phase) => Boolean(phase.title));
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
      <div
        className="triple-diamond__diagram"
        role="img"
        aria-label={
          ariaLabel ?? (isDouble ? "Double Diamond" : "Triplo diamante")
        }
      >
        {hasTitles ? (
          <div className="triple-diamond__phase-titles">
            {phases.map((phase, index) =>
              phase.title ? (
                <h3
                  key={phase.title}
                  className="triple-diamond__phase-title"
                  style={{ ["--title-i" as string]: String(index) }}
                >
                  {phase.title}
                </h3>
              ) : null,
            )}
          </div>
        ) : null}

        <div className="triple-diamond__stage">
          <svg
            className="triple-diamond__outlines"
            viewBox={isDouble ? "0 0 600 260" : "0 0 840 260"}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden
          >
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinejoin="round"
            >
              {isDouble ? (
                <>
                  <path d="M60 130 L180 28 L300 130 L180 232 Z" />
                  <path d="M300 130 L420 28 L540 130 L420 232 Z" />
                </>
              ) : (
                <>
                  <path d="M90 130 L210 28 L330 130 L210 232 Z" />
                  <path d="M330 130 L450 28 L570 130 L450 232 Z" />
                  <path d="M570 130 L690 28 L810 130 L690 232 Z" />
                </>
              )}
            </g>
          </svg>

          <div className="triple-diamond__nodes">
            {phases.map((phase, index) => (
              <div
                key={`${phase.left.label}-${phase.right.label}`}
                className="triple-diamond__node"
                style={{ ["--diamond-i" as string]: String(index) }}
              >
                <span className="triple-diamond__in-label triple-diamond__in-label--left">
                  {phase.left.diagramLabel ?? phase.left.label}
                </span>
                <CycleArrows />
                <span className="triple-diamond__in-label triple-diamond__in-label--right">
                  {phase.right.diagramLabel ?? phase.right.label}
                </span>
              </div>
            ))}
          </div>

          {hasMilestones && milestones ? (
            <div className="triple-diamond__gates">
              {milestones.map((gate, index) => (
                <div
                  key={gate.label}
                  className="triple-diamond__gate"
                  style={{ ["--gate-i" as string]: String(index) }}
                >
                  <span className="triple-diamond__gate-label">{gate.label}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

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
