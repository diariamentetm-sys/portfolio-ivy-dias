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
import { HeroToolPopover } from "./HeroToolPopover";
import { HERO_STAMPS, type HeroStampEmoji, type HeroTool } from "./types";

const ACTIVE_BG = "#e3ddff";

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

function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return <svg aria-hidden width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#151515" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" {...props}>{children}</svg>;
}
function SelectIcon() { return <Icon><path d="M4 3l16 10-7 1-3 7Z" /></Icon>; }
function TextIcon() { return <Icon><path d="M4 7V5h16v2M12 5v15m-4 0h8" /></Icon>; }
function StickyIcon() { return <Icon><path d="M4 4h16v11l-5 5H4ZM15 20v-5h5" /></Icon>; }
function ShapesIcon() { return <Icon><path d="M3 3h12v8M11 15H3V3M21 15a6 6 0 1 1-12 0 6 6 0 1 1 12 0" /></Icon>; }
function PenIcon() { return <Icon><path d="M3 21l1-5L16 4q2-2 4 0t0 4L8 20ZM14 6l4 4M4 16l4 4" /></Icon>; }
function StickerIcon() { return <Icon><path d="M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 10v.6m6-.6v.6M8 14q4 5 8 0" /></Icon>; }
function ConnectIcon() { return <Icon><path d="M4 20L20 4M9 4h11v11" /></Icon>; }
function AddIcon() { return <Icon><path d="M12 4v16M4 12h16" /></Icon>; }
function UndoIcon() { return <Icon><path d="M9 5l-6 6 6 6M3 11h11q7 0 7 8" /></Icon>; }
function RedoIcon() { return <Icon><path d="M15 5l6 6-6 6M21 11H10q-7 0-7 8" /></Icon>; }
function ClearIcon() { return <Icon><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" /></Icon>; }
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
  const [more, setMore] = useState(false);
  const [picker, setPicker] = useState<PickerId | null>(null);
  const [anchor, setAnchor] = useState({ top: 0, left: 54 });

  const closePicker = (restoreFocus: boolean) => {
    setMore(false);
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
    setMore(false);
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
    if (!picker && !more) return;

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
  }, [picker, variant, more]);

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
      icon: <SelectIcon />,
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
        {primary.filter(item => !dock || item.id !== "connect").map((item) => {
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
        {dock && <ToolButton label={document.documentElement.lang.startsWith("en") ? "More tools" : "Mais ferramentas"}
          active={more || tool === "connect" || tool === "add"} expanded={more}
          onClick={(event) => {
            originRef.current = event.currentTarget;
            setPicker(null);
            setMore(!more);
          }}>
          <Icon><path strokeWidth="3" d="M5 12h.01M12 12h.01M19 12h.01"/></Icon>
        </ToolButton>}
        {(!dock || more) && <div role="group" style={dock ? {
          ...panelStyle, position: "absolute", bottom: "calc(100% + 10px)", right: 0
        } : { display: "contents" }}>
          {dock && <ToolButton label={labels.connect} active={tool === "connect"}
            onClick={() => { closePicker(false); onToolChange("connect"); }}><ConnectIcon /></ToolButton>}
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
              <UndoIcon />
            </ToolButton>
            <ToolButton
              label={labels.redo}
              disabled={!canRedo}
              onClick={() => {
                closePicker(false);
                onRedo();
              }}
            >
              <RedoIcon />
            </ToolButton>
            <ToolButton
              label={labels.clear}
              disabled={!canClear}
              onClick={() => {
                closePicker(false);
                onClear();
              }}
            >
              <ClearIcon />
            </ToolButton>
          </>
        ) : null}
        </div>}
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
          <UndoIcon />
        </ToolButton>
        <ToolButton
          label={labels.redo}
          disabled={!canRedo}
          onClick={() => {
            closePicker(false);
            onRedo();
          }}
        >
          <RedoIcon />
        </ToolButton>
        <ToolButton
          label={labels.clear}
          disabled={!canClear}
          onClick={() => {
            closePicker(false);
            onClear();
          }}
        >
          <ClearIcon />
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
