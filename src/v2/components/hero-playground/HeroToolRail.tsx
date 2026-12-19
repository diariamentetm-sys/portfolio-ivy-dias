import { type ComponentProps, type MouseEventHandler, type ReactNode, type SVGProps } from "react";
import { v2Theme } from "../../tokens/theme";
import type { HeroTool } from "./types";

const ACTIVE_BG = "#E8F1FF";
const ACTIVE_INK = "#2B6DE5";

type StickyPointerHandlers = Pick<
  ComponentProps<"button">,
  "onPointerDown" | "onPointerUp" | "onPointerCancel" | "onLostPointerCapture"
>;

type HeroToolRailProps = {
  tool: HeroTool;
  onToolChange: (tool: HeroTool) => void;
  stickyPointerHandlers: StickyPointerHandlers;
  onStickyClick: MouseEventHandler<HTMLButtonElement>;
  canUndo: boolean;
  canRedo: boolean;
  canClear: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  labels: {
    rail: string;
    select: string;
    text: string;
    sticky: string;
    shapes: string;
    connect: string;
    pen: string;
    stamp: string;
    add: string;
    undo: string;
    redo: string;
    clear: string;
  };
};

function Icon({
  children,
  ...rest
}: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

function SelectIcon({ active }: { active?: boolean }) {
  return (
    <Icon>
      <path
        d="M3.2 2.4 8.8 15.2l1.55-5.05L15.6 8.8 3.2 2.4Z"
        fill={active ? ACTIVE_INK : v2Theme.colors.ink}
      />
    </Icon>
  );
}

function TextIcon() {
  return (
    <Icon>
      <path
        d="M4 4.2h10M9 4.2v9.6M6.2 13.8h5.6"
        stroke={v2Theme.colors.ink}
        strokeWidth={1.7}
        strokeLinecap="square"
      />
    </Icon>
  );
}

function StickyIcon() {
  return (
    <Icon>
      <path
        d="M3.4 3.2h11.2v8.4L11.4 14.8H3.4V3.2Z"
        fill={v2Theme.colors.yellow}
        stroke={v2Theme.colors.ink}
        strokeWidth={1.2}
      />
      <path
        d="M14.6 11.6H11.4v3.2"
        stroke={v2Theme.colors.ink}
        strokeWidth={1.2}
      />
    </Icon>
  );
}

function ShapesIcon() {
  return (
    <Icon>
      <rect x="2.8" y="2.8" width="7.2" height="7.2" fill={v2Theme.colors.ink} />
      <circle
        cx="12.2"
        cy="12"
        r="3.5"
        stroke={v2Theme.colors.ink}
        strokeWidth={1.4}
      />
    </Icon>
  );
}

function ConnectIcon() {
  return (
    <Icon>
      <path
        d="M4 14 14 4"
        stroke={v2Theme.colors.ink}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <path
        d="M9.2 4H14v4.8"
        stroke={v2Theme.colors.ink}
        strokeWidth={1.6}
        strokeLinejoin="miter"
      />
    </Icon>
  );
}

function PenIcon() {
  return (
    <Icon>
      <path
        d="M5.2 14.6 4.2 16l1.5-.8L13.8 6.2l-2-2.1L5.2 14.6Z"
        fill={v2Theme.colors.ink}
      />
      <path
        d="M11.4 3.8 13.5 5.9 15 4.3 12.9 2.3 11.4 3.8Z"
        fill={v2Theme.colors.ink}
      />
    </Icon>
  );
}

function StampIcon() {
  return (
    <Icon>
      <circle cx="9" cy="9" r="6.2" fill={v2Theme.colors.yellow} stroke={v2Theme.colors.ink} strokeWidth={1.2} />
      <text
        x="9"
        y="12.2"
        textAnchor="middle"
        fontSize="8"
        fontFamily="system-ui, sans-serif"
      >
        ★
      </text>
    </Icon>
  );
}

function AddIcon() {
  return (
    <Icon>
      <rect
        x="2.5"
        y="2.5"
        width="13"
        height="13"
        rx="1.5"
        fill={v2Theme.colors.ink}
      />
      <path
        d="M9 5.8v6.4M5.8 9h6.4"
        stroke="#fff"
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </Icon>
  );
}

function UndoIcon({ disabled }: { disabled?: boolean }) {
  const stroke = disabled ? "rgba(34,34,34,0.28)" : v2Theme.colors.ink;
  return (
    <Icon>
      <path
        d="M4.5 7.2H11a3.4 3.4 0 0 1 0 6.8H8.2"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <path
        d="M6.6 4.8 4.2 7.2l2.4 2.4"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

function ClearIcon({ disabled }: { disabled?: boolean }) {
  const stroke = disabled ? "rgba(34,34,34,0.28)" : v2Theme.colors.ink;
  return (
    <Icon>
      <path
        d="M4 5.2h10M6.2 5.2V3.8h5.6v1.4M5.2 5.2l.7 9.2h6.2l.7-9.2"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

function RedoIcon({ disabled }: { disabled?: boolean }) {
  const stroke = disabled ? "rgba(34,34,34,0.28)" : v2Theme.colors.ink;
  return (
    <Icon>
      <path
        d="M13.5 7.2H7a3.4 3.4 0 0 0 0 6.8h2.8"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <path
        d="M11.4 4.8 13.8 7.2l-2.4 2.4"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

function ToolButton({
  label,
  active = false,
  disabled = false,
  onClick,
  pointerHandlers,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: MouseEventHandler<HTMLButtonElement>;
  pointerHandlers?: StickyPointerHandlers;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      {...pointerHandlers}
      style={{
        width: 36,
        height: 36,
        display: "grid",
        placeItems: "center",
        border: "none",
        borderRadius: 10,
        padding: 0,
        cursor: disabled ? "default" : pointerHandlers ? "grab" : "pointer",
        touchAction: pointerHandlers ? "none" : undefined,
        background: active ? ACTIVE_BG : "transparent",
        opacity: disabled ? 0.55 : 1,
      }}
    >
      {children}
    </button>
  );
}

/**
 * @description Interactive FigJam-style tool rail for the hero playground.
 */
export function HeroToolRail({
  tool,
  onToolChange,
  stickyPointerHandlers,
  onStickyClick,
  canUndo,
  canRedo,
  canClear,
  onUndo,
  onRedo,
  onClear,
  labels,
}: HeroToolRailProps) {
  const panelStyle = {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    gap: 4,
    padding: 6,
    background: "#FFFFFF",
    border: "1px solid rgba(34, 34, 34, 0.1)",
    borderRadius: 14,
    boxShadow:
      "0 1px 2px rgba(34, 34, 34, 0.06), 0 8px 24px rgba(34, 34, 34, 0.08)",
  };

  const primary: { id: HeroTool; label: string; icon: ReactNode }[] = [
    {
      id: "select",
      label: labels.select,
      icon: <SelectIcon active={tool === "select"} />,
    },
    { id: "text", label: labels.text, icon: <TextIcon /> },
    { id: "sticky", label: labels.sticky, icon: <StickyIcon /> },
    { id: "shapes", label: labels.shapes, icon: <ShapesIcon /> },
    { id: "connect", label: labels.connect, icon: <ConnectIcon /> },
    { id: "pen", label: labels.pen, icon: <PenIcon /> },
    { id: "stamp", label: labels.stamp, icon: <StampIcon /> },
  ];

  return (
    <aside
      className="v2-hero-tool-rail"
      aria-label={labels.rail}
      style={{
        position: "absolute",
        left: "var(--v2-tool-rail-left)",
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: 6,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        pointerEvents: "auto",
      }}
    >
      <div style={panelStyle} role="toolbar" aria-label={labels.rail}>
        {primary.map((item) => (
          <ToolButton
            key={item.id}
            label={item.label}
            active={tool === item.id}
            onClick={item.id === "sticky" ? onStickyClick : () => onToolChange(item.id)}
            pointerHandlers={item.id === "sticky" ? stickyPointerHandlers : undefined}
          >
            {item.icon}
          </ToolButton>
        ))}
        <div
          style={{
            width: 22,
            height: 1,
            margin: "4px 0",
            background: "rgba(34, 34, 34, 0.12)",
          }}
        />
        <ToolButton
          label={labels.add}
          active={tool === "add"}
          onClick={() => onToolChange("add")}
        >
          <AddIcon />
        </ToolButton>
      </div>

      <div style={panelStyle} role="group" aria-label={`${labels.undo} / ${labels.redo}`}>
        <ToolButton label={labels.undo} disabled={!canUndo} onClick={onUndo}>
          <UndoIcon disabled={!canUndo} />
        </ToolButton>
        <ToolButton label={labels.redo} disabled={!canRedo} onClick={onRedo}>
          <RedoIcon disabled={!canRedo} />
        </ToolButton>
        <ToolButton label={labels.clear} disabled={!canClear} onClick={onClear}>
          <ClearIcon disabled={!canClear} />
        </ToolButton>
      </div>
    </aside>
  );
}
