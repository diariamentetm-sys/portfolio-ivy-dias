import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export type HeroToolPopoverOption = {
  id: string;
  label: string;
  content: ReactNode;
};

type HeroToolPopoverProps = {
  label: string;
  placement?: "side" | "above";
  top: number;
  left: number;
  options: HeroToolPopoverOption[];
  onSelect: (id: string, point: { clientX: number; clientY: number }) => void;
  onClose: (restoreFocus: boolean) => void;
};

export function HeroToolPopover({
  label,
  placement = "side",
  top,
  left,
  options,
  onSelect,
  onClose,
}: HeroToolPopoverProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const first = rootRef.current?.querySelector<HTMLButtonElement>("button");
    first?.focus();
  }, []);

  const moveFocus = (current: HTMLButtonElement, direction: number) => {
    const buttons = Array.from(
      rootRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    );
    if (buttons.length === 0) return;
    const index = buttons.indexOf(current);
    const next = buttons[(index + direction + buttons.length) % buttons.length];
    next?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) return;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(target, 1);
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(target, -1);
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      rootRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      const buttons = rootRef.current?.querySelectorAll<HTMLButtonElement>("button");
      buttons?.[buttons.length - 1]?.focus();
    }
  };

  return (
    <div
      ref={rootRef}
      className={
        placement === "above"
          ? "v2-tool-popover v2-tool-popover--above"
          : "v2-tool-popover"
      }
      role="dialog"
      aria-label={label}
      style={{ top, left }}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <span className="v2-tool-popover__tip" aria-hidden="true" />
      <div className="v2-tool-popover__options">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="v2-tool-popover__option"
            aria-label={option.label}
            onClick={(event) => {
              onSelect(option.id, { clientX: event.clientX, clientY: event.clientY });
              onClose(false);
            }}
          >
            {option.content}
          </button>
        ))}
      </div>
    </div>
  );
}
