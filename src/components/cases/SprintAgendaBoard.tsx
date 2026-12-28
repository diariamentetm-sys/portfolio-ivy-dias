import { BlueprintCarouselScroll } from "./BlueprintCarouselScroll";
import { SCRATCH_STICKY_CYANS } from "./WorkshopCraft";

export type SprintAgendaPhaseId =
  | "mergulhar"
  | "definir"
  | "criar"
  | "experimentar"
  | "consolidar";

export type SprintAgendaActivity =
  | string
  | {
      label: string;
      /** Overrides the day phase color for this chip. */
      phase?: SprintAgendaPhaseId;
    };

export type SprintAgendaDay = {
  label: string;
  phase: SprintAgendaPhaseId;
  morning: readonly SprintAgendaActivity[];
  afternoon: readonly SprintAgendaActivity[];
};

function activityLabel(activity: SprintAgendaActivity): string {
  return typeof activity === "string" ? activity : activity.label;
}

function activityPhase(
  activity: SprintAgendaActivity,
  dayPhase: SprintAgendaPhaseId,
): SprintAgendaPhaseId {
  return typeof activity === "string" ? dayPhase : activity.phase ?? dayPhase;
}

export type SprintAgendaLegendItem = {
  id: SprintAgendaPhaseId;
  label: string;
};

type SprintAgendaBoardProps = {
  title: string;
  days: readonly SprintAgendaDay[];
  legend: readonly SprintAgendaLegendItem[];
  morningLabel: string;
  afternoonLabel: string;
  /**
   * Analogous sticky palette around the case stage color.
   * Defaults to Unilever cyans (`SCRATCH_STICKY_CYANS` / `#45CDE2`).
   */
  palette?: readonly string[];
};

/**
 * Phase → index in the analogous sticky scale (light → deep along discovery).
 * Indices land on SCRATCH_STICKY_CYANS neighbors of stage `#45CDE2`.
 */
const PHASE_PALETTE_INDEX: Record<SprintAgendaPhaseId, number> = {
  consolidar: 0, // #E0F7FA — soft close
  mergulhar: 2, // #80DEEA
  definir: 4, // #45CDE2 — stage
  criar: 6, // #00BCD4
  experimentar: 11, // #039BE5 — deep analogous neighbor
};

const DAY_HEAD_INDEX = 3; // #4DD0E1 — near-stage header strip

function phaseFill(
  phase: SprintAgendaPhaseId,
  palette: readonly string[],
): string {
  const index = PHASE_PALETTE_INDEX[phase] % palette.length;
  return palette[index] ?? palette[0] ?? "#45CDE2";
}

function phaseInk(_fill: string, phase: SprintAgendaPhaseId): string {
  if (phase === "experimentar" || phase === "criar") {
    return "#ffffff";
  }
  return "color-mix(in srgb, var(--v2-ink) 90%, black)";
}

/**
 * @description Planned Sprint agenda as a day × morning/afternoon board
 * (Unilever Sprint 0 reconstruction).
 * @uses BlueprintCarouselScroll | SCRATCH_STICKY_CYANS
 * @usedBy UnileverPage
 * @tokens analogous cyan stickies around stage `#45CDE2`
 */
export function SprintAgendaBoard({
  title,
  days,
  legend,
  morningLabel,
  afternoonLabel,
  palette = SCRATCH_STICKY_CYANS,
}: SprintAgendaBoardProps) {
  const dayHeadFill = palette[DAY_HEAD_INDEX] ?? palette[4] ?? "#45CDE2";

  return (
    <div className="sprint-agenda service-blueprint">
      <h3 className="service-blueprint__title sprint-agenda__title">{title}</h3>

      <div className="service-blueprint__board sprint-agenda__board">
        <BlueprintCarouselScroll className="sprint-agenda__scroll">
          <div
            className="sprint-agenda__grid"
            style={{
              ["--sprint-days" as string]: String(days.length),
            }}
            role="table"
            aria-label={title}
          >
            <div className="sprint-agenda__corner" role="columnheader" />
            {days.map((day) => (
              <div
                key={day.label}
                className="sprint-agenda__day-head"
                role="columnheader"
                style={{ backgroundColor: dayHeadFill }}
              >
                {day.label}
              </div>
            ))}

            <div className="sprint-agenda__slot-label" role="rowheader">
              {morningLabel}
            </div>
            {days.map((day) => (
              <AgendaCell
                key={`${day.label}-am`}
                legend={legend}
                phase={day.phase}
                activities={day.morning}
                palette={palette}
              />
            ))}

            <div className="sprint-agenda__slot-label" role="rowheader">
              {afternoonLabel}
            </div>
            {days.map((day) => (
              <AgendaCell
                key={`${day.label}-pm`}
                legend={legend}
                phase={day.phase}
                activities={day.afternoon}
                palette={palette}
              />
            ))}
          </div>
        </BlueprintCarouselScroll>
      </div>

      <ul className="sprint-agenda__legend" aria-label={title}>
        {legend.map((item) => {
          const fill = phaseFill(item.id, palette);
          return (
            <li key={item.id} className="sprint-agenda__legend-item">
              <span
                className="sprint-agenda__legend-swatch"
                data-phase={item.id}
                style={{ backgroundColor: fill }}
                aria-hidden
              />
              <span>{item.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AgendaCell({
  legend,
  phase,
  activities,
  palette,
}: {
  legend: readonly SprintAgendaLegendItem[];
  phase: SprintAgendaPhaseId;
  activities: readonly SprintAgendaActivity[];
  palette: readonly string[];
}) {
  const empty = activities.length === 0;
  const cellFill = phaseFill(phase, palette);

  return (
    <div
      className={
        empty
          ? "sprint-agenda__cell sprint-agenda__cell--empty"
          : "sprint-agenda__cell"
      }
      role="cell"
      style={{
        backgroundColor: empty
          ? "transparent"
          : `color-mix(in srgb, ${cellFill} 22%, white)`,
      }}
    >
      {activities.map((activity, index) => {
        const label = activityLabel(activity);
        const chipPhase = activityPhase(activity, phase);
        const fill = phaseFill(chipPhase, palette);
        return (
          <div
            key={`${label}-${index}`}
            className="sprint-agenda__chip"
            data-phase={chipPhase}
            title={legend.find((item) => item.id === chipPhase)?.label}
            style={{
              backgroundColor: fill,
              color: phaseInk(fill, chipPhase),
            }}
          >
            {label}
          </div>
        );
      })}
    </div>
  );
}
