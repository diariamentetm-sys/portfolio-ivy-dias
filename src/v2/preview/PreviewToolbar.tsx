import { useState, type ReactNode } from "react";

type ToolId =
  | "select"
  | "text"
  | "sticky"
  | "shapes"
  | "connect"
  | "pen"
  | "stamp";

type PreviewToolbarProps = {
  labels: Record<ToolId | "more" | "undo" | "redo" | "clear", string>;
};

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      {children}
    </svg>
  );
}

const ICONS: Record<ToolId, ReactNode> = {
  select: (
    <Icon>
      <path d="M4 3.2 15.2 10.4l-5.1 1.2L8.2 16.6 4 3.2Z" />
    </Icon>
  ),
  text: (
    <Icon>
      <path d="M4.2 4.4h11.6M10 4.4v11.2M7 15.6h6" />
    </Icon>
  ),
  sticky: (
    <Icon>
      <path d="M4 3.6h12v9.2L12.4 16.4H4V3.6Z" />
      <path d="M16 12.8h-3.6V16.4" />
    </Icon>
  ),
  shapes: (
    <Icon>
      <rect x="3.2" y="3.2" width="7" height="7" />
      <circle cx="13.2" cy="13.1" r="3.4" />
    </Icon>
  ),
  connect: (
    <Icon>
      <path d="M4.2 15.6 15.6 4.2" />
      <path d="M10.2 4.2h5.4v5.4" />
    </Icon>
  ),
  pen: (
    <Icon>
      <path d="M4.4 15.6 3.4 17l1.6-.8L15.2 6.1l-2.1-2.1L4.4 15.6Z" />
    </Icon>
  ),
  stamp: (
    <Icon>
      <circle cx="10" cy="10" r="6.2" />
      <path d="M7.4 8.4h.1M12.5 8.4h.1" />
      <path d="M7.2 11.6c.8 1.2 1.8 1.8 2.8 1.8s2-.6 2.8-1.8" />
    </Icon>
  ),
};

const PRIMARY: ToolId[] = ["select", "text", "sticky", "shapes", "pen", "stamp"];

export function PreviewToolbar({ labels }: PreviewToolbarProps) {
  const [active, setActive] = useState<ToolId>("select");

  return (
    <div className="preview-v2__toolbar" role="toolbar" aria-label={labels.select}>
      {PRIMARY.map((id) => (
        <button
          key={id}
          type="button"
          className="preview-v2__tool"
          aria-label={labels[id]}
          aria-pressed={active === id}
          onClick={() => setActive(id)}
        >
          {ICONS[id]}
          <span className="preview-v2__tooltip">{labels[id]}</span>
        </button>
      ))}
    </div>
  );
}
