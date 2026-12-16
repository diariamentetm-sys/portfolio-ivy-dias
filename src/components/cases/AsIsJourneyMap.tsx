import type { ReactNode } from "react";
import { BlueprintCarouselScroll } from "./BlueprintCarouselScroll";

/** Analogous pinks around e-Título stage `#FF58A4`. */
export const ASIS_STICKY_PINKS = [
  "#FFE0F0",
  "#FFCCE6",
  "#FFB3DA",
  "#FF99CE",
  "#FF80C2",
  "#FF66B5",
  "#FF58A4",
  "#F04594",
  "#E83288",
  "#FF8FC4",
  "#FFA8D4",
  "#D91F78",
] as const;

export type AsIsStage = {
  title: string;
  action: string;
  pain: string | null;
  emotion: string;
};

export type AsIsPhase = {
  label: string;
  stages: readonly AsIsStage[];
};

type AsIsJourneyMapProps = {
  title: string;
  momentLane: string;
  painLane: string;
  emotionLane: string;
  phases: readonly AsIsPhase[];
  stickyColors?: readonly string[];
};

function stickyStyle(index: number, palette: readonly string[]) {
  const color = palette[index % palette.length];
  const rotate = (index % 2 === 0 ? -1.2 : 1.4) + (index % 3) * 0.3;
  return {
    backgroundColor: color,
    ["--sticky-rotate" as string]: `${rotate}deg`,
  };
}

function StickyNote({
  index,
  text,
  palette,
  className = "",
}: {
  index: number;
  text: string;
  palette: readonly string[];
  className?: string;
}) {
  return (
    <div
      className={`service-blueprint__sticky ${className}`.trim()}
      style={stickyStyle(index, palette)}
    >
      <p>{text}</p>
    </div>
  );
}

function LaneLabel({ label }: { label: string }) {
  return (
    <div className="service-blueprint__lane">
      <span className="service-blueprint__lane-text">{label}</span>
    </div>
  );
}

function EmptyCell({ index }: { index: number }) {
  return (
    <div
      key={`empty-${index}`}
      className="service-blueprint__empty"
      aria-hidden
    >
      <div className="service-blueprint__empty-rule" />
    </div>
  );
}

/**
 * @description As-Is journey board — Service Blueprint voice with phase headers + emotion lane.
 * @uses ServiceBlueprint CSS language
 * @usedBy EtituloPage
 */
export function AsIsJourneyMap({
  title,
  momentLane,
  painLane,
  emotionLane,
  phases,
  stickyColors = ASIS_STICKY_PINKS,
}: AsIsJourneyMapProps) {
  const stages = phases.flatMap((phase) =>
    phase.stages.map((stage) => ({ ...stage, phase: phase.label })),
  );
  const noteCol = "11.5rem";
  const noteColumns = `repeat(${stages.length}, ${noteCol})`;

  let stickyCursor = 0;
  const nextSticky = () => {
    const index = stickyCursor;
    stickyCursor += 1;
    return index;
  };

  const rows: Array<{ key: string; label: string; node: ReactNode }> = [
    {
      key: "moments",
      label: momentLane,
      node: stages.map((stage, index) => (
        <div key={`moment-${stage.title}-${index}`} className="asis-journey__moment">
          <p className="asis-journey__moment-title">{stage.title}</p>
          <StickyNote index={nextSticky()} text={stage.action} palette={stickyColors} />
        </div>
      )),
    },
    {
      key: "pains",
      label: painLane,
      node: stages.map((stage, index) =>
        stage.pain ? (
          <StickyNote
            key={`pain-${index}`}
            index={nextSticky()}
            text={stage.pain}
            palette={stickyColors}
          />
        ) : (
          <EmptyCell key={`pain-empty-${index}`} index={index} />
        ),
      ),
    },
    {
      key: "emotions",
      label: emotionLane,
      node: stages.map((stage, index) => (
        <StickyNote
          key={`emotion-${index}`}
          index={nextSticky()}
          text={stage.emotion}
          palette={stickyColors}
          className="asis-journey__emotion"
        />
      )),
    },
  ];

  return (
    <div className="service-blueprint asis-journey">
      <h3 className="service-blueprint__title">{title}</h3>

      <div
        className="service-blueprint__board"
        style={{ ["--blueprint-rows" as string]: String(rows.length + 1) }}
      >
        <div className="service-blueprint__lanes">
          <div className="service-blueprint__lane asis-journey__phase-lane" aria-hidden>
            <span className="service-blueprint__lane-text"> </span>
          </div>
          {rows.map((row) => (
            <LaneLabel key={`lane-${row.key}`} label={row.label} />
          ))}
        </div>

        <BlueprintCarouselScroll>
          <div className="service-blueprint__track">
            <div
              className="service-blueprint__notes-row asis-journey__phases"
              style={{ gridTemplateColumns: noteColumns }}
            >
              {phases.map((phase) => (
                <div
                  key={phase.label}
                  className="asis-journey__phase"
                  style={{ gridColumn: `span ${phase.stages.length}` }}
                >
                  <span>{phase.label}</span>
                </div>
              ))}
            </div>

            {rows.map((row, rowIndex) => (
              <div
                key={`notes-${row.key}`}
                className={`service-blueprint__notes-row${rowIndex > 0 ? " service-blueprint__notes-row--ruled" : ""}`}
                style={{ gridTemplateColumns: noteColumns }}
              >
                {row.node}
              </div>
            ))}
          </div>
        </BlueprintCarouselScroll>
      </div>
    </div>
  );
}
