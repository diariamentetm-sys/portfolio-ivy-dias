const MIRO_USER_COLORS = [
  { bg: "#F24726", fg: "#ffffff" },
  { bg: "#0CA789", fg: "#ffffff" },
  { bg: "#2D9BF0", fg: "#ffffff" },
  { bg: "#A02FF0", fg: "#ffffff" },
  { bg: "#F5C518", fg: "#222222" },
  { bg: "#E86BA8", fg: "#ffffff" },
  { bg: "#08C2CD", fg: "#ffffff" },
  { bg: "#7A6FF0", fg: "#ffffff" },
] as const;

type MiroSlot = { left: string; top: string; rotate: number };

/** Tight cluster over the funnel bar track. */
export const MIRO_FUNNEL_SLOTS: MiroSlot[] = [
  { left: "22%", top: "28%", rotate: -3 },
  { left: "38%", top: "24%", rotate: 2 },
  { left: "52%", top: "30%", rotate: -2 },
  { left: "28%", top: "48%", rotate: 3 },
  { left: "44%", top: "46%", rotate: -4 },
  { left: "34%", top: "66%", rotate: 2 },
  { left: "50%", top: "64%", rotate: -2 },
  { left: "40%", top: "78%", rotate: 3 },
];

/** Scattered around the Diagrama de Alvo — edges, above the rings. */
export const MIRO_TARGET_SLOTS: MiroSlot[] = [
  { left: "8%", top: "12%", rotate: -4 },
  { left: "78%", top: "10%", rotate: 3 },
  { left: "92%", top: "38%", rotate: -2 },
  { left: "4%", top: "48%", rotate: 2 },
  { left: "86%", top: "68%", rotate: -3 },
  { left: "14%", top: "78%", rotate: 4 },
  { left: "62%", top: "88%", rotate: -2 },
  { left: "38%", top: "6%", rotate: 2 },
];

/** Navigating a Product Canvas board — spread across quadrants. */
export const MIRO_CANVAS_SLOTS: MiroSlot[] = [
  { left: "12%", top: "14%", rotate: -3 },
  { left: "48%", top: "10%", rotate: 2 },
  { left: "78%", top: "18%", rotate: -2 },
  { left: "28%", top: "36%", rotate: 3 },
  { left: "62%", top: "40%", rotate: -4 },
  { left: "18%", top: "58%", rotate: 2 },
  { left: "72%", top: "62%", rotate: -3 },
  { left: "42%", top: "78%", rotate: 3 },
];

/** Filling a Service Blueprint together — scattered over the sticky grid. */
export const MIRO_BLUEPRINT_SLOTS: MiroSlot[] = [
  { left: "14%", top: "5%", rotate: -3 },
  { left: "72%", top: "12%", rotate: 2 },
  { left: "38%", top: "36%", rotate: -2 },
  { left: "82%", top: "48%", rotate: 3 },
  { left: "22%", top: "78%", rotate: -4 },
  { left: "58%", top: "28%", rotate: 2 },
  { left: "48%", top: "62%", rotate: -3 },
  { left: "68%", top: "82%", rotate: 2 },
];

/** Navigating a discovery Miro board screenshot — spread across the frame. */
export const MIRO_DISCOVERY_SLOTS: MiroSlot[] = [
  { left: "10%", top: "14%", rotate: -3 },
  { left: "42%", top: "8%", rotate: 2 },
  { left: "78%", top: "18%", rotate: -2 },
  { left: "26%", top: "48%", rotate: 3 },
  { left: "64%", top: "42%", rotate: -4 },
  { left: "16%", top: "72%", rotate: 2 },
  { left: "54%", top: "68%", rotate: -3 },
  { left: "84%", top: "76%", rotate: 2 },
];

type MiroUserChipProps = {
  name: string;
  index?: number;
  /** Position slots — defaults to funnel layout. */
  slots?: MiroSlot[];
};

function miroInitials(label: string): string {
  const skip = new Set(["de", "da", "do", "dos", "das", "e", "of", "the", "and"]);
  const parts = label
    .split(/\s+/)
    .filter((word) => word.length > 0 && !skip.has(word.toLowerCase()));

  if (parts.length === 0) return label.slice(0, 2).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

function CursorPointer({ color }: { color: string }) {
  return (
    <svg
      width="18"
      height="22"
      viewBox="0 0 18 22"
      aria-hidden
      style={{
        display: "block",
        filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.25))",
      }}
    >
      <path
        d="M1.2 1.1 16.4 10.2 9.6 12.1 6.8 20.4 1.2 1.1Z"
        fill={color}
        stroke="#111"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * @description Miro-style board collaborator — presence cursor + name label.
 */
export function MiroUserChip({
  name,
  index = 0,
  slots = MIRO_FUNNEL_SLOTS,
}: MiroUserChipProps) {
  const tone = MIRO_USER_COLORS[index % MIRO_USER_COLORS.length];
  const layout = slots.length > 0 ? slots : MIRO_FUNNEL_SLOTS;
  const slot = layout[index % layout.length];
  const delay = `${(index % 5) * -0.7}s`;
  const duration = `${5.4 + (index % 3) * 0.55}s`;

  return (
    <span
      className="miro-user-chip miro-user-chip--float"
      title={name}
      style={{
        left: slot.left,
        top: slot.top,
        ["--miro-float-rotate" as string]: `${slot.rotate}deg`,
        ["--miro-float-delay" as string]: delay,
        ["--miro-float-duration" as string]: duration,
      }}
    >
      <span className="miro-user-chip__cursor">
        <CursorPointer color={tone.bg} />
        <span
          className="miro-user-chip__label"
          style={{ backgroundColor: tone.bg, color: tone.fg }}
        >
          <span className="miro-user-chip__initials" aria-hidden>
            {miroInitials(name)}
          </span>
          {name}
        </span>
      </span>
    </span>
  );
}
