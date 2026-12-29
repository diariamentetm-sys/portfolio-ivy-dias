import type { ReactNode } from "react";
import { MiroUserChip, MIRO_BLUEPRINT_SLOTS } from "../ui/MiroUserChip";
import { BlueprintCarouselScroll } from "./BlueprintCarouselScroll";

/** Sticky fills — same analogous greens as Product Canvas. */
const STICKY_GREENS = [
  "#E8F5A0",
  "#D4ED6E",
  "#C8E66B",
  "#B5DB55",
  "#A3CF45",
  "#C5E1A5",
  "#DCE775",
  "#CDDC39",
  "#AED581",
  "#9CCC65",
  "#8BC34A",
  "#7CB342",
] as const;

export const BLUEPRINT_STAGE_TONES = {
  blue: "post-it-blue",
  mint: "post-it-mint",
  lavender: "post-it-lavender",
} as const;

export type BlueprintStageTone = keyof typeof BLUEPRINT_STAGE_TONES;

export type BlueprintStage = {
  journey: string;
  frontstage: string | null;
  /** Kept for data compatibility — visual uses Product Canvas greens. */
  tone: BlueprintStageTone;
  userAction?: string;
  backstage?: string;
  /** When set, the frontstage cell spans this many columns. */
  frontstageSpan?: number;
};

type ServiceBlueprintProps = {
  title: string;
  journeyLane: string;
  frontstageLane: string;
  stages: readonly BlueprintStage[];
  toneOffset?: number;
  userActionLane?: string;
  backstageLane?: string;
  /** Collaborators “filling” the board — Miro-style cursors. */
  navigators?: readonly string[];
};

function stickyStyle(index: number) {
  const color = STICKY_GREENS[index % STICKY_GREENS.length];
  const rotate = (index % 2 === 0 ? -1.2 : 1.4) + (index % 3) * 0.3;
  return {
    backgroundColor: color,
    ["--sticky-rotate" as string]: `${rotate}deg`,
  };
}

function StickyNote({
  index,
  text,
  className = "",
}: {
  index: number;
  text: string;
  className?: string;
}) {
  return (
    <div
      className={`service-blueprint__sticky ${className}`.trim()}
      style={stickyStyle(index)}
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

function EmptyFrontstage({ index }: { index: number }) {
  return (
    <div
      key={`front-empty-${index}`}
      className="service-blueprint__empty"
      aria-hidden
    >
      <div className="service-blueprint__empty-rule" />
    </div>
  );
}

/**
 * @description Service Blueprint board — Product Canvas voice (green stickies + outline frame).
 */
export function ServiceBlueprint({
  title,
  journeyLane,
  frontstageLane,
  stages,
  toneOffset = 0,
  userActionLane,
  backstageLane,
  navigators = [],
}: ServiceBlueprintProps) {
  const hasExtendedLanes = stages.some(
    (stage) => stage.userAction != null || stage.backstage != null,
  );
  const noteCol = hasExtendedLanes ? "11rem" : "9.5rem";
  const noteColumns = `repeat(${stages.length}, ${noteCol})`;

  const frontstageCells: Array<{
    stage: BlueprintStage;
    index: number;
    span: number;
  }> = [];

  for (let index = 0; index < stages.length; ) {
    const stage = stages[index];
    const span = stage.frontstage ? (stage.frontstageSpan ?? 1) : 1;
    frontstageCells.push({ stage, index, span });
    index += span;
  }

  let stickyCursor = toneOffset;

  const nextSticky = () => {
    const index = stickyCursor;
    stickyCursor += 1;
    return index;
  };

  const rows: Array<{ key: string; label: string; node: ReactNode }> = [
    {
      key: "journey",
      label: journeyLane,
      node: stages.map((stage, index) => (
        <StickyNote
          key={`journey-${stage.journey}-${index}`}
          index={nextSticky()}
          text={stage.journey}
        />
      )),
    },
  ];

  if (hasExtendedLanes && userActionLane) {
    rows.push({
      key: "actions",
      label: userActionLane,
      node: stages.map((stage, index) =>
        stage.userAction ? (
          <StickyNote
            key={`action-${index}`}
            index={nextSticky()}
            text={stage.userAction}
          />
        ) : (
          <EmptyFrontstage key={`action-empty-${index}`} index={index} />
        ),
      ),
    });
  }

  rows.push({
    key: "frontstage",
    label: frontstageLane,
    node: frontstageCells.map(({ stage, index, span }) =>
      stage.frontstage ? (
        <div
          key={`front-${index}`}
          style={span > 1 ? { gridColumn: `span ${span}` } : undefined}
        >
          <StickyNote index={nextSticky()} text={stage.frontstage} />
        </div>
      ) : (
        <EmptyFrontstage key={`front-empty-${index}`} index={index} />
      ),
    ),
  });

  if (hasExtendedLanes && backstageLane) {
    rows.push({
      key: "backstage",
      label: backstageLane,
      node: stages.map((stage, index) =>
        stage.backstage ? (
          <StickyNote
            key={`back-${index}`}
            index={nextSticky()}
            text={stage.backstage}
          />
        ) : (
          <EmptyFrontstage key={`back-empty-${index}`} index={index} />
        ),
      ),
    });
  }

  return (
    <div className="service-blueprint">
      <h3 className="service-blueprint__title">{title}</h3>

      <div
        className="service-blueprint__board"
        style={{ ["--blueprint-rows" as string]: String(rows.length) }}
      >
        <div className="service-blueprint__lanes">
          {rows.map((row) => (
            <LaneLabel key={`lane-${row.key}`} label={row.label} />
          ))}
        </div>

        <BlueprintCarouselScroll>
          <div className="service-blueprint__track">
            {rows.map((row, rowIndex) => (
              <div
                key={`notes-${row.key}`}
                data-lane={row.key}
                className={`service-blueprint__notes-row${rowIndex > 0 ? " service-blueprint__notes-row--ruled" : ""}`}
                style={{ gridTemplateColumns: noteColumns }}
              >
                {row.node}
              </div>
            ))}
          </div>
        </BlueprintCarouselScroll>

        {navigators.length > 0 ? (
          <div className="service-blueprint__presence" aria-hidden="true">
            {navigators.map((name, index) => (
              <MiroUserChip
                key={name}
                name={name}
                index={index}
                slots={MIRO_BLUEPRINT_SLOTS}
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
