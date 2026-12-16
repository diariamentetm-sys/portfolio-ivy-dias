type FakeCursorProps = {
  color: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
  /** Flip label to the left on narrow screens / right-edge exits. */
  labelSide?: "right" | "left";
};

/** Collaborator-style cursor: 21×23 tip, label offset +13×+19. */
export function FakeCursor({
  color,
  label,
  x,
  y,
  visible,
  labelSide = "right",
}: FakeCursorProps) {
  if (!visible) return null;
  const labelLeft = labelSide === "left" ? -13 : 13;
  return (
    <div
      className="v2-text-scene__cursor"
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translate(-2px, -2px)",
        zIndex: 5,
        width: 21,
        height: 23,
        pointerEvents: "none",
      }}
    >
      <svg
        width="21"
        height="23"
        viewBox="0 0 21 23"
        aria-hidden
        style={{
          display: "block",
          filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.28))",
        }}
      >
        <path
          d="M1.4 1.2 19.2 11.1 11.1 13.2 7.8 21.6 1.4 1.2Z"
          fill={color}
          stroke="#111"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="v2-text-scene__cursor-label"
        style={{
          position: "absolute",
          left: labelSide === "right" ? labelLeft : undefined,
          right: labelSide === "left" ? 13 : undefined,
          top: 19,
          background: color,
        }}
      >
        {label}
      </span>
    </div>
  );
}
