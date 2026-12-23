import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEventHandler,
  type ReactNode,
  type SVGProps,
} from "react";
import { v2Theme } from "../../tokens/theme";
import { HeroToolPopover } from "./HeroToolPopover";
import { HERO_STAMPS, type HeroStampEmoji, type HeroTool } from "./types";

const ACTIVE_BG = "#E8F1FF";
const ACTIVE_INK = "#2B6DE5";

type StickyPointerHandlers = Pick<
  ComponentProps<"button">,
  "onPointerDown" | "onPointerUp" | "onPointerCancel" | "onLostPointerCapture"
>;

type HeroToolRailProps = {
  variant?: "rail" | "dock";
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
  onPlaceStamp: (
    emoji: HeroStampEmoji,
    point: { clientX: number; clientY: number },
  ) => void;
  onStampPopoverOpen?: () => void;
  onPlaceShape: (
    shape: "rect" | "circle",
    point: { clientX: number; clientY: number },
  ) => void;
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
    square: string;
    circle: string;
    stamps: Record<HeroStampEmoji, string>;
  };
};

type PickerId = "stamp" | "shapes";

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

function StickerIcon() {
  return (
    <Icon>
      <path
        d="M3.6 2.6h7.6c1.2 0 2.1.9 2.1 2.1v5L9.6 15.4H3.6c-1.2 0-2.1-.9-2.1-2.1V4.7c0-1.2.9-2.1 2.1-2.1Z"
        fill={v2Theme.colors.pink}
        stroke={v2Theme.colors.ink}
        strokeWidth={1.15}
        strokeLinejoin="round"
      />
      <path
        d="M13.3 9.7 9.6 15.4V11.6c0-.9.7-1.6 1.6-1.6h2.1Z"
        fill="#FFFFFF"
        stroke={v2Theme.colors.ink}
        strokeWidth={1.15}
        strokeLinejoin="round"
      />
      <path
        d="M7.4 5.1 8.2 6.9l1.95.18-1.48 1.28.44 1.9L7.4 9.3 5.7 10.26l.44-1.9L4.66 7.08 6.6 6.9Z"
        fill={v2Theme.colors.yellow}
        stroke={v2Theme.colors.ink}
        strokeWidth={0.65}
        strokeLinejoin="round"
      />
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
  buttonRef,
  expanded,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: MouseEventHandler<HTMLButtonElement>;
  pointerHandlers?: StickyPointerHandlers;
  buttonRef?: (node: HTMLButtonElement | null) => void;
  expanded?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={label}
      aria-pressed={active}
      aria-haspopup={expanded === undefined ? undefined : "dialog"}
      aria-expanded={expanded}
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
  variant = "rail",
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
  onPlaceStamp,
  onStampPopoverOpen,
  onPlaceShape,
  labels,
}: HeroToolRailProps) {
  const railRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const originRef = useRef<HTMLButtonElement | null>(null);
  const stampButtonRef = useRef<HTMLButtonElement | null>(null);
  const shapesButtonRef = useRef<HTMLButtonElement | null>(null);
  const [picker, setPicker] = useState<PickerId | null>(null);
  const [anchor, setAnchor] = useState({ top: 0, left: 54 });

  const closePicker = (restoreFocus: boolean) => {
    setPicker(null);
    if (restoreFocus) originRef.current?.focus();
  };

  const measureAnchor = (button: HTMLButtonElement) => {
    const rail = railRef.current;
    const panel = panelRef.current;
    if (!rail || !panel) return;
    const railBox = rail.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();
    const panelBox = panel.getBoundingClientRect();
    const scale = rail.offsetWidth > 0 ? railBox.width / rail.offsetWidth : 1;
    if (variant === "dock") {
      const popover = rail.querySelector<HTMLElement>(".v2-tool-popover");
      const popBox = popover?.getBoundingClientRect();
      const popWidth = popBox && popBox.width > 0 ? popBox.width / scale : 168;
      const popHeight = popBox && popBox.height > 0 ? popBox.height / scale : 48;
      setAnchor({
        top: (buttonBox.top - railBox.top) / scale - popHeight - 12,
        left:
          (buttonBox.left + buttonBox.width / 2 - railBox.left) / scale -
          popWidth / 2,
      });
      return;
    }
    setAnchor({
      top: (buttonBox.top + buttonBox.height / 2 - railBox.top) / scale,
      left: (panelBox.right - railBox.left) / scale + 6,
    });
  };

  const togglePicker = (id: PickerId, button: HTMLButtonElement) => {
    if (picker === id) {
      closePicker(false);
      return;
    }
    originRef.current = button;
    measureAnchor(button);
    setPicker(id);
    if (id === "stamp") onStampPopoverOpen?.();
  };

  useLayoutEffect(() => {
    if (!picker) return;
    const button = picker === "stamp" ? stampButtonRef.current : shapesButtonRef.current;
    if (button) measureAnchor(button);
  }, [picker, variant]);

  useEffect(() => {
    if (!picker) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (railRef.current?.contains(target)) return;
      closePicker(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      closePicker(true);
    };
    const onReposition = () => {
      const button = picker === "stamp" ? stampButtonRef.current : shapesButtonRef.current;
      if (button) measureAnchor(button);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", onReposition);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", onReposition);
    };
  }, [picker, variant]);

  const dock = variant === "dock";
  const panelStyle = {
    display: "flex",
    flexDirection: dock ? ("row" as const) : ("column" as const),
    alignItems: "center",
    gap: dock ? 2 : 4,
    padding: dock ? "8px 10px" : 6,
    background: dock ? "#F7F6F4" : "#FFFFFF",
    border: dock ? "none" : "1px solid rgba(34, 34, 34, 0.1)",
    borderRadius: dock ? 999 : 14,
    boxShadow: dock
      ? "0 1px 0 rgba(255,255,255,0.7) inset, 0 8px 18px rgba(6, 14, 64, 0.16)"
      : "0 1px 2px rgba(34, 34, 34, 0.06), 0 8px 24px rgba(34, 34, 34, 0.08)",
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
    { id: "stamp", label: labels.stamp, icon: <StickerIcon /> },
  ];

  return (
    <aside
      ref={railRef}
      className={dock ? "v2-hero-tool-rail v2-hero-tool-rail--dock" : "v2-hero-tool-rail"}
      aria-label={labels.rail}
      style={{
        position: dock ? "relative" : "absolute",
        left: dock ? undefined : "var(--v2-tool-rail-left)",
        top: dock ? undefined : "50%",
        transform: dock ? undefined : "translateY(-50%)",
        zIndex: 6,
        display: "flex",
        flexDirection: dock ? "row" : "column",
        alignItems: "center",
        gap: dock ? 8 : 10,
        pointerEvents: "auto",
      }}
    >
      <div ref={panelRef} style={panelStyle} role="toolbar" aria-label={labels.rail}>
        {primary.map((item) => {
          const opensPicker = item.id === "stamp" || item.id === "shapes";
          return (
            <ToolButton
              key={item.id}
              label={item.label}
              active={tool === item.id || picker === item.id}
              expanded={opensPicker ? picker === item.id : undefined}
              buttonRef={
                item.id === "stamp"
                  ? (node) => {
                      stampButtonRef.current = node;
                    }
                  : item.id === "shapes"
                    ? (node) => {
                        shapesButtonRef.current = node;
                      }
                    : undefined
              }
              onClick={
                item.id === "sticky"
                  ? onStickyClick
                  : opensPicker
                    ? (event) => togglePicker(item.id as PickerId, event.currentTarget)
                    : () => {
                        closePicker(false);
                        onToolChange(item.id);
                      }
              }
              pointerHandlers={
                item.id === "sticky"
                  ? {
                      ...stickyPointerHandlers,
                      onPointerDown: (event) => {
                        closePicker(false);
                        stickyPointerHandlers.onPointerDown?.(event);
                      },
                    }
                  : undefined
              }
            >
              {item.icon}
            </ToolButton>
          );
        })}
        <div
          style={{
            width: dock ? 1 : 22,
            height: dock ? 22 : 1,
            margin: dock ? "0 4px" : "4px 0",
            background: "rgba(34, 34, 34, 0.12)",
          }}
        />
        <ToolButton
          label={labels.add}
          active={tool === "add"}
            onClick={() => {
              closePicker(false);
              onToolChange("add");
            }}
        >
          <AddIcon />
        </ToolButton>
        {dock ? (
          <>
            <div
              style={{
                width: 1,
                height: 22,
                margin: "0 4px",
                background: "rgba(34, 34, 34, 0.12)",
              }}
            />
            <ToolButton
              label={labels.undo}
              disabled={!canUndo}
              onClick={() => {
                closePicker(false);
                onUndo();
              }}
            >
              <UndoIcon disabled={!canUndo} />
            </ToolButton>
            <ToolButton
              label={labels.redo}
              disabled={!canRedo}
              onClick={() => {
                closePicker(false);
                onRedo();
              }}
            >
              <RedoIcon disabled={!canRedo} />
            </ToolButton>
            <ToolButton
              label={labels.clear}
              disabled={!canClear}
              onClick={() => {
                closePicker(false);
                onClear();
              }}
            >
              <ClearIcon disabled={!canClear} />
            </ToolButton>
          </>
        ) : null}
      </div>

      {dock ? null : (
      <div style={panelStyle} role="group" aria-label={`${labels.undo} / ${labels.redo}`}>
        <ToolButton
          label={labels.undo}
          disabled={!canUndo}
          onClick={() => {
            closePicker(false);
            onUndo();
          }}
        >
          <UndoIcon disabled={!canUndo} />
        </ToolButton>
        <ToolButton
          label={labels.redo}
          disabled={!canRedo}
          onClick={() => {
            closePicker(false);
            onRedo();
          }}
        >
          <RedoIcon disabled={!canRedo} />
        </ToolButton>
        <ToolButton
          label={labels.clear}
          disabled={!canClear}
          onClick={() => {
            closePicker(false);
            onClear();
          }}
        >
          <ClearIcon disabled={!canClear} />
        </ToolButton>
      </div>
      )}

      {picker === "stamp" ? (
        <HeroToolPopover
          label={labels.stamp}
          placement={dock ? "above" : "side"}
          top={anchor.top}
          left={anchor.left}
          options={HERO_STAMPS.map((emoji) => ({
            id: emoji,
            label: labels.stamps[emoji],
            content: <span aria-hidden="true">{emoji}</span>,
          }))}
          onSelect={(id, point) => onPlaceStamp(id as HeroStampEmoji, point)}
          onClose={closePicker}
        />
      ) : null}
      {picker === "shapes" ? (
        <HeroToolPopover
          label={labels.shapes}
          placement={dock ? "above" : "side"}
          top={anchor.top}
          left={anchor.left}
          options={[
            {
              id: "rect",
              label: labels.square,
              content: <span className="v2-tool-popover__square" aria-hidden="true" />,
            },
            {
              id: "circle",
              label: labels.circle,
              content: <span className="v2-tool-popover__circle" aria-hidden="true" />,
            },
          ]}
          onSelect={(id, point) => onPlaceShape(id === "circle" ? "circle" : "rect", point)}
          onClose={closePicker}
        />
      ) : null}
    </aside>
  );
}
