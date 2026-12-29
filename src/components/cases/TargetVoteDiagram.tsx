import { useCallback, useMemo, useRef, useState } from "react";
import { PostitFocusExperience } from "../../v2/components/hero-playground/PostitFocusExperience";
import type { WorkshopNote } from "../../v2/components/hero-playground/workshopCluster";
import type { PostitFocusSeed } from "../../v2/motion/postitFocusHome";
import { MiroUserChip, MIRO_TARGET_SLOTS } from "../ui/MiroUserChip";

type RuleItem = { t: string; v: number; pct: string };

type RingId = "primary" | "secondary" | "tertiary";

type TargetVoteDiagramProps = {
  primary: RuleItem[];
  secondary: RuleItem[];
  tertiary: RuleItem[];
  ringLabels: { primary: string; secondary: string; tertiary: string };
  voteUnit: string;
  /** Workshop participants floating over the diagram (Miro presence). */
  participants?: string[];
  /**
   * Sticky fills — analogous to the case stage (Claro orange by default).
   * Same Product Canvas sticky language as RiskAI greens.
   */
  stickyColors?: readonly string[];
  locale?: "pt" | "en";
};

/** Analogous oranges around Claro stage `#FF8A3D`. */
export const TARGET_STICKY_ORANGES = [
  "#FFE0C2",
  "#FFD4A8",
  "#FFC078",
  "#FFB35C",
  "#FF9B5C",
  "#FF8A3D",
  "#FF7A2E",
  "#F06B28",
  "#FFA86E",
  "#FFB887",
  "#FFCA9E",
  "#E85D1C",
] as const;

const RING_RADIUS: Record<RingId, number> = {
  primary: 11,
  secondary: 29,
  tertiary: 41,
};

const RING_ARC: Record<RingId, { start: number; span: number }> = {
  /* Degrees — keep notes off the top label zone a bit */
  primary: { start: -20, span: 340 },
  secondary: { start: 25, span: 290 },
  tertiary: { start: -15, span: 310 },
};

function placeOnRing(ring: RingId, index: number, count: number) {
  // Reserve the vertical axis above the notes for all three ring labels.
  const slots: Record<RingId, number[][]> = {
    primary: [[37, 44], [50, 44], [63, 44], [37, 59], [50, 59], [63, 59]],
    secondary: [[19, 50], [81, 50]],
    tertiary: [[16, 24], [84, 24], [50, 90]],
  };
  if (count === slots[ring].length) {
    const [x, y] = slots[ring][index];
    return { left: x + "%", top: y + "%", rotate: 0 };
  }
  const { start, span } = RING_ARC[ring];
  const step = count <= 1 ? 0 : span / count;
  const deg = start + index * step + step / 2;
  const rad = (deg * Math.PI) / 180;
  const radius = RING_RADIUS[ring];
  const wobble = ((index * 17) % 7) - 3;

  return {
    left: `${50 + Math.cos(rad) * radius}%`,
    top: `${50 + Math.sin(rad) * (radius + wobble * 0.15)}%`,
    rotate: ((index % 5) - 2) * 2.4,
  };
}

function seedFromElement(el: HTMLElement, rotate: number): PostitFocusSeed {
  const rect = el.getBoundingClientRect();
  return {
    left: rect.left,
    top: rect.top,
    width: Math.max(rect.width, 1),
    height: Math.max(rect.height, 1),
    rotate,
  };
}

type FlatNote = {
  item: RuleItem;
  ringId: RingId;
  ringLabel: string;
  color: string;
  rotate: number;
  left?: string;
  top?: string;
};

type FocusSession = {
  index: number;
  seed: PostitFocusSeed;
  scrollY: number;
};

/**
 * @description Diagrama de Alvo — rings + Zen Voting stickies (Product Canvas language).
 * Desktop stickies open in Post-it Focus (same FLIP as Depoimentos).
 */
export function TargetVoteDiagram({
  primary,
  secondary,
  tertiary,
  ringLabels,
  voteUnit,
  participants = [],
  stickyColors = TARGET_STICKY_ORANGES,
  locale = "pt",
}: TargetVoteDiagramProps) {
  const palette =
    stickyColors.length > 0 ? stickyColors : TARGET_STICKY_ORANGES;
  const noteRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openingRef = useRef(false);
  const [focus, setFocus] = useState<FocusSession | null>(null);

  const flatNotes = useMemo(() => {
    const rings: Array<{ id: RingId; items: RuleItem[]; label: string }> = [
      { id: "primary", items: primary, label: ringLabels.primary },
      { id: "secondary", items: secondary, label: ringLabels.secondary },
      { id: "tertiary", items: tertiary, label: ringLabels.tertiary },
    ];

    let colorIndex = 0;
    const nextColor = () => palette[(colorIndex++) % palette.length];
    const list: FlatNote[] = [];

    for (const ring of rings) {
      ring.items.forEach((item, index) => {
        const pos = placeOnRing(ring.id, index, ring.items.length);
        list.push({
          item,
          ringId: ring.id,
          ringLabel: ring.label,
          color: nextColor(),
          rotate: pos.rotate,
          left: pos.left,
          top: pos.top,
        });
      });
    }
    return list;
  }, [palette, primary, ringLabels, secondary, tertiary]);

  const workshopNotes: WorkshopNote[] = useMemo(
    () =>
      flatNotes.map((note, index) => ({
        peer: note.item.t,
        role: `${note.ringLabel} · ${note.item.v} ${voteUnit}`,
        preview: note.item.t,
        quote:
          locale === "en"
            ? `Prioritized on the Target Diagram (${note.ringLabel}): “${note.item.t}”. Zen Voting: ${note.item.v} ${voteUnit}.`
            : `Priorizada no Diagrama de Alvo (${note.ringLabel}): “${note.item.t}”. Zen Voting: ${note.item.v} ${voteUnit}.`,
        color: note.color,
        x: 0,
        y: 0,
        rotate: note.rotate,
        orbit: (["a", "b", "c", "d"] as const)[index % 4],
      })),
    [flatNotes, locale, voteUnit],
  );

  const getNoteElement = useCallback((index: number) => {
    return noteRefs.current[index] ?? null;
  }, []);

  const openFocus = useCallback(
    (index: number, sourceEl: HTMLElement) => {
      if (openingRef.current || focus) return;
      const note = workshopNotes[index];
      if (!note) return;
      const rect = sourceEl.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) return;

      openingRef.current = true;
      setFocus({
        index,
        seed: seedFromElement(sourceEl, note.rotate),
        scrollY: window.scrollY,
      });
    },
    [focus, workshopNotes],
  );

  const closeFocus = useCallback(() => {
    openingRef.current = false;
    setFocus(null);
  }, []);

  const focusLabels =
    locale === "en"
      ? {
          close: "Close sticky",
          prev: "Previous sticky",
          next: "Next sticky",
          counter: "Rule",
        }
      : {
          close: "Fechar post-it",
          prev: "Post-it anterior",
          next: "Próximo post-it",
          counter: "Regra",
        };

  /* Desktop bullseye rings (paint order: tertiary → primary) */
  const paintRings: Array<{ id: RingId; label: string }> = [
    { id: "tertiary", label: ringLabels.tertiary },
    { id: "secondary", label: ringLabels.secondary },
    { id: "primary", label: ringLabels.primary },
  ];

  return (
    <div className="target-vote">
      {/* Desktop / tablet bullseye */}
      <div className="target-vote__board">
        {paintRings.map((ring) => (
          <div
            key={ring.id}
            className={`target-vote__ring target-vote__ring--${ring.id}`}
          >
            <span className="target-vote__ring-label">{ring.label}</span>
          </div>
        ))}

        {flatNotes.map((note, index) => (
          <div
            key={`${note.ringId}-${note.item.t}`}
            className="target-vote__pin"
            style={{ left: note.left, top: note.top }}
          >
            <button
              type="button"
              ref={(el) => {
                noteRefs.current[index] = el;
              }}
              className="target-vote__note target-vote__note--hit"
              data-target-vote-index={index}
              aria-label={`${note.ringLabel}: ${note.item.t}, ${note.item.v} ${voteUnit}`}
              onClick={(event) => {
                event.preventDefault();
                openFocus(index, event.currentTarget);
              }}
              style={{
                backgroundColor: note.color,
                ["--sticky-rotate" as string]: `${note.rotate}deg`,
                transform: `translate(-50%, -50%) rotate(${note.rotate}deg)`,
              }}
            >
              <p className="target-vote__note-rule">{note.item.t}</p>
              <p className="target-vote__note-votes">
                <strong>{note.item.v}</strong>
                <span>{voteUnit}</span>
              </p>
            </button>
          </div>
        ))}

        {participants.length > 0 ? (
          <div className="target-vote__presence" aria-hidden="true">
            {participants.map((name, index) => (
              <MiroUserChip
                key={name}
                name={name}
                index={index}
                slots={MIRO_TARGET_SLOTS}
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* Mobile fallback — stacked bands + Product Canvas stickies */}
      <div className="target-vote__stack">
        {(
          [
            { id: "primary" as const, items: primary, label: ringLabels.primary },
            {
              id: "secondary" as const,
              items: secondary,
              label: ringLabels.secondary,
            },
            { id: "tertiary" as const, items: tertiary, label: ringLabels.tertiary },
          ] as const
        ).map((ring) => (
          <section
            key={ring.id}
            className={`target-vote__band target-vote__band--${ring.id}`}
            aria-label={ring.label}
          >
            <h3 className="target-vote__band-title">{ring.label}</h3>
            <div className="target-vote__band-notes">
              {ring.items.map((item, index) => {
                const flatIndex = flatNotes.findIndex(
                  (note) =>
                    note.ringId === ring.id && note.item.t === item.t,
                );
                const color =
                  flatIndex >= 0
                    ? flatNotes[flatIndex].color
                    : palette[index % palette.length];
                const rotate = ((index % 5) - 2) * 1.8;

                return (
                  <div
                    key={item.t}
                    className="target-vote__note target-vote__note--static"
                    style={{
                      backgroundColor: color,
                      ["--sticky-rotate" as string]: `${rotate}deg`,
                      transform: `rotate(${rotate}deg)`,
                    }}
                    aria-label={`${item.t}: ${item.v} ${voteUnit}`}
                  >
                    <p className="target-vote__note-rule">{item.t}</p>
                    <p className="target-vote__note-votes">
                      <strong>{item.v}</strong>
                      <span>{voteUnit}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {focus ? (
        <PostitFocusExperience
          notes={workshopNotes}
          initialIndex={focus.index}
          seed={focus.seed}
          locale={locale}
          scrollY={focus.scrollY}
          getNoteElement={getNoteElement}
          onClose={closeFocus}
          labels={focusLabels}
        />
      ) : null}
    </div>
  );
}
