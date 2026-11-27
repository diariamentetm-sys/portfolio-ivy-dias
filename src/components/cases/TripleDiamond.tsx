export type DiamondPoint = {
  label: string;
  detail: string;
};

export type DiamondPhase = {
  /** Optional diamond-group title (e.g. Problema). Omit when content has no group labels. */
  title?: string;
  left: DiamondPoint;
  right: DiamondPoint;
};

type TripleDiamondProps = {
  phases: readonly [DiamondPhase, DiamondPhase, DiamondPhase];
  /** Decision gates between diamonds. Omit when the source content has none. */
  milestones?: readonly [DiamondPoint, DiamondPoint, DiamondPoint, DiamondPoint];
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

/**
 * @description Triple-diamond process map — connected diverge/converge diamonds + optional milestone gates + detail columns.
 */
export function TripleDiamond({ phases, milestones }: TripleDiamondProps) {
  const hasMilestones = Boolean(milestones);
  const hasTitles = phases.some((phase) => Boolean(phase.title));

  const columns: Array<{
    key: string;
    point: DiamondPoint;
    tone: "gate" | "half";
  }> = hasMilestones && milestones
    ? [
        { key: "m0", point: milestones[0], tone: "gate" },
        { key: "p0l", point: phases[0].left, tone: "half" },
        { key: "p0r", point: phases[0].right, tone: "half" },
        { key: "m1", point: milestones[1], tone: "gate" },
        { key: "p1l", point: phases[1].left, tone: "half" },
        { key: "p1r", point: phases[1].right, tone: "half" },
        { key: "m2", point: milestones[2], tone: "gate" },
        { key: "p2l", point: phases[2].left, tone: "half" },
        { key: "p2r", point: phases[2].right, tone: "half" },
        { key: "m3", point: milestones[3], tone: "gate" },
      ]
    : [
        { key: "p0l", point: phases[0].left, tone: "half" },
        { key: "p0r", point: phases[0].right, tone: "half" },
        { key: "p1l", point: phases[1].left, tone: "half" },
        { key: "p1r", point: phases[1].right, tone: "half" },
        { key: "p2l", point: phases[2].left, tone: "half" },
        { key: "p2r", point: phases[2].right, tone: "half" },
      ];

  return (
    <div
      className={
        hasMilestones
          ? "triple-diamond"
          : "triple-diamond triple-diamond--steps-only"
      }
    >
      <div
        className="triple-diamond__diagram"
        role="img"
        aria-label="Triplo diamante"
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
            viewBox="0 0 840 260"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden
          >
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinejoin="round"
            >
              <path d="M90 130 L210 28 L330 130 L210 232 Z" />
              <path d="M330 130 L450 28 L570 130 L450 232 Z" />
              <path d="M570 130 L690 28 L810 130 L690 232 Z" />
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
                  {phase.left.label}
                </span>
                <CycleArrows />
                <span className="triple-diamond__in-label triple-diamond__in-label--right">
                  {phase.right.label}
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
