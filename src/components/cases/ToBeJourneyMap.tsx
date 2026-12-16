import { ASIS_STICKY_PINKS } from "./AsIsJourneyMap";
import { BlueprintCarouselScroll } from "./BlueprintCarouselScroll";
import type { StepItem } from "../../types/cases";

export type ToBeJourneyPhase = {
  label: string;
  /** How many consecutive steps belong to this phase (from remaining pool). */
  count: number;
};

type ToBeJourneyMapProps = {
  title: string;
  steps: readonly StepItem[];
  phases: readonly ToBeJourneyPhase[];
  stickyColors?: readonly string[];
};

function stickyStyle(index: number, palette: readonly string[]) {
  const color = palette[index % palette.length];
  const rotate = (index % 2 === 0 ? -1.1 : 1.3) + (index % 3) * 0.25;
  return {
    backgroundColor: color,
    ["--sticky-rotate" as string]: `${rotate}deg`,
  };
}

/**
 * @description To-Be journey framework — phased horizontal path with numbered stations.
 * @uses As-Is sticky palette + service-blueprint board language
 * @usedBy EtituloPage
 */
export function ToBeJourneyMap({
  title,
  steps,
  phases,
  stickyColors = ASIS_STICKY_PINKS,
}: ToBeJourneyMapProps) {
  const phaseSlices: Array<{
    label: string;
    steps: readonly StepItem[];
  }> = [];

  let cursor = 0;
  for (const phase of phases) {
    const slice = steps.slice(cursor, cursor + phase.count);
    if (slice.length > 0) {
      phaseSlices.push({ label: phase.label, steps: slice });
    }
    cursor += phase.count;
  }

  if (cursor < steps.length) {
    phaseSlices.push({
      label: phases[phases.length - 1]?.label ?? "",
      steps: steps.slice(cursor),
    });
  }

  const noteCol = "11.25rem";
  const noteColumns = `repeat(${steps.length}, ${noteCol})`;

  return (
    <div className="service-blueprint tobe-journey">
      <h3 className="service-blueprint__title">{title}</h3>

      <div
        className="service-blueprint__board tobe-journey__board"
        style={{ ["--blueprint-rows" as string]: "3" }}
      >
        <BlueprintCarouselScroll className="tobe-journey__scroll">
          <div className="service-blueprint__track tobe-journey__track">
            <div
              className="service-blueprint__notes-row tobe-journey__phases"
              style={{ gridTemplateColumns: noteColumns }}
              role="list"
              aria-label={title}
            >
              {phaseSlices.map((phase) => (
                <div
                  key={phase.label}
                  className="tobe-journey__phase"
                  style={{ gridColumn: `span ${phase.steps.length}` }}
                  role="listitem"
                >
                  <span>{phase.label}</span>
                </div>
              ))}
            </div>

            <div
              className="tobe-journey__spine"
              style={{ gridTemplateColumns: noteColumns }}
              aria-hidden
            >
              {steps.map((step, index) => (
                <div key={`node-${step.n}`} className="tobe-journey__node">
                  {index > 0 ? <span className="tobe-journey__connector" /> : null}
                  <span className="tobe-journey__dot">{step.n}</span>
                  {index < steps.length - 1 ? (
                    <span className="tobe-journey__connector tobe-journey__connector--after" />
                  ) : null}
                </div>
              ))}
            </div>

            <ol
              className="service-blueprint__notes-row tobe-journey__steps"
              style={{ gridTemplateColumns: noteColumns }}
            >
              {steps.map((step, index) => (
                <li key={step.n} className="tobe-journey__step">
                  <div
                    className="tobe-journey__card service-blueprint__sticky"
                    style={stickyStyle(index, stickyColors)}
                  >
                    <p className="tobe-journey__step-title">{step.t}</p>
                    <p className="tobe-journey__step-body">{step.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </BlueprintCarouselScroll>
      </div>
    </div>
  );
}
