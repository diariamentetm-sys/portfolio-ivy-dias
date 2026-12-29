import {
  useCallback,
  useEffect,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { jumpScrollInstant } from "../motion/homeOriginReturn";
import { galleryProjects, type GalleryProject } from "./galleryCatalog";
import { brandShape, titleShape, type LetterPoint, type LetterShape } from "./lettering";

type Pose = LetterPoint & { opacity: number };

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function ease(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function poseFor(
  point: LetterPoint,
  shape: LetterShape,
  index: number,
  width: number,
  height: number,
  paperIndex: number,
): Pose {
  const mobile = width < 740;
  const scale = Math.min(
    (width * (mobile ? 0.91 : index ? 0.84 : 0.716)) / Math.max(shape.width, 1),
    (height * (index ? 0.48 : 0.405)) / Math.max(shape.height, 1),
  );
  return {
    ...point,
    x: (width - scale * shape.width) / 2 + point.x * scale,
    y: height * (index ? 0.47 : 0.441) + (point.y - shape.height / 2) * scale,
    w: point.w * scale,
    h: point.h * scale,
    r: index ? Math.sin(paperIndex * 12.7) * 3 : 0,
    opacity: 1,
  };
}

export function IvyGallery({
  locale,
  boardRef,
  onGalleryChange,
}: {
  locale: "pt" | "en";
  boardRef: RefObject<HTMLElement | null>;
  onGalleryChange?: (open: boolean) => void;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const projects = useMemo(() => galleryProjects(locale), [locale]);
  const shapes = useMemo<LetterShape[]>(
    () => [brandShape(), ...projects.map((project) => titleShape(project.displayName))],
    [projects],
  );
  const paperCount = Math.max(...shapes.map((shape) => shape.pts.length));
  const [progress, setProgress] = useState(1);
  const [destination, setDestination] = useState(0);
  const target = useRef(0);
  // Capture what was last painted, including interrupted swipes and dragged notes.
  const visible = useRef<{ papers: (Pose | null)[]; show: number; opacity: number }>({
    papers: [], show: 0, opacity: 1,
  });
  const [origin, setOrigin] = useState(visible.current);
  const animation = useRef(0);
  const [size, setSize] = useState({ w: 1280, h: 760 });
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const dragRef = useRef<{
    id: string;
    x: number;
    y: number;
    ox: number;
    oy: number;
    moved: boolean;
  } | null>(null);
  const reduced = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  // Touch navigation changes the selected project without moving Safari's viewport.
  const touchPaging = useMemo(() =>
    typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches, []);
  const stepFor = useCallback(() => {
    const board = boardRef.current;
    return Math.max(Math.round((board?.clientHeight ?? window.innerHeight) * 0.94), 1);
  }, [boardRef]);

  const measure = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    setSize({ w: board.clientWidth, h: board.clientHeight });
    const rail = board.parentElement;
    if (rail) {
      rail.style.height = touchPaging ? "auto" : `${board.clientHeight + stepFor() * projects.length}px`;
    }
  }, [boardRef, projects.length, stepFor, touchPaging]);

  // Only the animation owns fractional positions. Scroll and gestures select stops.
  const settle = useCallback((index: number, immediate = false) => {
    const next = Math.max(0, Math.min(projects.length, Math.round(index)));
    if (!immediate && target.current === next) return;
    target.current = next;
    setDestination(next);
    dragRef.current = null;
    setOffsets({});
    cancelAnimationFrame(animation.current);
    setOrigin(visible.current);
    if (reduced || immediate) {
      setProgress(1);
      return;
    }
    setProgress(0);
    const duration = next === 0 ? 820 : 680;
    const begin = performance.now();
    const tick = (now: number) => {
      const t = clamp01((now - begin) / duration);
      setProgress(t);
      if (t < 1) animation.current = requestAnimationFrame(tick);
    };
    animation.current = requestAnimationFrame(tick);
  }, [projects.length, reduced]);

  const jump = useCallback((index: number, immediate = false, syncHash = true) => {
    const next = Math.max(0, Math.min(projects.length, index));
    settle(next, immediate);
    const top = touchPaging ? 0 : stepFor() * next;
    if (Math.abs(window.scrollY - top) > 1) jumpScrollInstant(top);
    if (!syncHash) return;
    const hash = next === 0 ? "" : "#" + projects[next - 1].hash;
    if (location.hash !== hash) {
      navigate({ pathname: location.pathname, search: location.search, hash }, { replace: true });
    }
  }, [location, navigate, projects, settle, stepFor, touchPaging]);

  const initialized = useRef(false);
  const jumpRef = useRef(jump);
  jumpRef.current = jump;

  useEffect(() => {
    measure();
    const hash = location.hash.slice(1);
    const index = projects.findIndex(p => p.hash === hash || p.slug === hash) + 1;
    if (index !== target.current || (!touchPaging && Math.abs(window.scrollY - index * stepFor()) > 1)) {
      jump(index, !initialized.current, false);
    }
    initialized.current = true;
  }, [location.hash, jump, measure, projects, stepFor, touchPaging]);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const go = (index: number) => jumpRef.current(index);
    let timer = 0;
    let step = stepFor();
    const resize = () => {
      const overflow = Math.max(0, window.scrollY - projects.length * step);
      measure();
      step = stepFor();
      if (!touchPaging) jumpScrollInstant(target.current * step + overflow);
    };
    const scroll = () => {
      if (touchPaging) return;
      clearTimeout(timer);
      // Scrollbar, keyboard scrolling and assistive navigation.
      const raw = window.scrollY / step;
      if (raw > projects.length) {
        settle(projects.length);
        return;
      }
      settle(Math.round(raw));
      if (Math.abs(window.scrollY - target.current * step) > 1) {
        timer = window.setTimeout(() => go(target.current), 150);
      }
    };
    let touch: {x:number; y:number; index:number} | null = null;
    const interactive = "input,textarea,[contenteditable=true],.v2-hero-tool-rail,.v2-tool-popover,.ivy-pet,[data-hero-item]";
    const atFooter = () => window.scrollY > (touchPaging ? 1 : projects.length * step + 1);
    const start = (e: TouchEvent) => {
      touch = null;
      if (board.hasAttribute("data-traco-active")) return;
      if (e.touches.length !== 1 || atFooter() || (e.target as Element).closest(interactive)) return;
      const tool = board.querySelector<HTMLElement>(".v2-hero-playground")?.dataset.tool;
      if (!target.current && tool && tool !== "select") return;
      touch = {x:e.touches[0].clientX, y:e.touches[0].clientY, index:target.current};
    };
    const move = (e: TouchEvent) => {
      if (!touch || e.touches.length !== 1) { touch = null; return; }
      const dy = touch.y - e.touches[0].clientY;
      if (touch.index === projects.length && dy > 0) { touch = null; return; }
      if (e.cancelable) e.preventDefault();
    };
    const cancel = () => { touch = null; dragRef.current = null; };
    const end = (e: TouchEvent) => {
      const origin = touch;
      touch = null;
      if (!origin || !e.changedTouches.length) return;
      const dy = origin.y - e.changedTouches[0].clientY;
      const dx = origin.x - e.changedTouches[0].clientX;
      if (Math.abs(dy) < 30 || Math.abs(dy) <= Math.abs(dx)) return;
      if (e.cancelable) e.preventDefault();
      go(origin.index + Math.sign(dy));
    };
    let last = -Infinity, total = 0, consumed = false;
    const wheel = (e: WheelEvent) => {
      if (board.hasAttribute("data-traco-active")) {
        if (e.cancelable && !e.ctrlKey && !(e.target as Element).closest(".v2-traco__game")) e.preventDefault();
        return;
      }
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || atFooter()) return;
      const now = performance.now();
      if (now - last > 170) { total = 0; consumed = false; }
      last = now;
      if (!consumed && target.current === projects.length && e.deltaY > 0) return;
      if (!e.cancelable) return;
      e.preventDefault();
      if (consumed) return;
      total += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? step : 1);
      if (Math.abs(total) < 24) return;
      consumed = true;
      go(target.current + Math.sign(total));
    };
    board.addEventListener("touchcancel", cancel, true);
    board.addEventListener("touchstart", start, { passive:true, capture:true });
    board.addEventListener("touchmove", move, { passive:false, capture:true });
    board.addEventListener("touchend", end, { passive:false, capture:true });
    board.addEventListener("wheel", wheel, { passive:false });
    window.addEventListener("scroll", scroll, { passive:true });
    window.addEventListener("resize", resize);
    return () => {
      clearTimeout(timer);
      board.removeEventListener("touchcancel", cancel, true);
      board.removeEventListener("touchstart", start, true);
      board.removeEventListener("touchmove", move, true);
      board.removeEventListener("touchend", end, true);
      board.removeEventListener("wheel", wheel);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
    };
  }, [boardRef, measure, projects.length, settle, stepFor, touchPaging]);

  useEffect(() => () => cancelAnimationFrame(animation.current), []);

  const t = ease((progress - 0.035) / 0.90);
  const show = progress < 0.46 ? origin.show : destination;
  // Change the copy only while fully transparent.
  const opacity = progress < 0.46
    ? origin.opacity * (1 - ease(progress / 0.39))
    : ease((progress - 0.53) / 0.47);
  const copyStyle = {
    opacity,
    transform: `translateY(${(progress < 0.46 ? -5 : 7) * (1 - opacity)}px)`,
    visibility: opacity === 0 ? "hidden" as const : "visible" as const,
    pointerEvents: progress < 1 ? "none" as const : "auto" as const,
  };
  const galleryOn = show > 0;
  const current: GalleryProject | undefined =
    show > 0 ? projects[show - 1] : undefined;

  const frameIndex = show || destination || origin.show || 1;
  const frameProject = projects[frameIndex - 1];
  const hideTools = destination > 0 || progress < 1;
  useLayoutEffect(() => {
    onGalleryChange?.(hideTools);
  }, [hideTools, onGalleryChange]);

  const papers = useMemo(() => {
    const to = shapes[destination];
    const spread = Math.sin(Math.PI * t);
    return Array.from({ length: paperCount }, (_, index) => {
      const start = origin.papers[index];
      const end = to.pts[index]
        ? poseFor(to.pts[index], to, destination, size.w, size.h, index)
        : null;
      const a = start ?? end;
      const b = end ?? start;
      if (!a || !b) return null;
      const opacity = (start?.opacity ?? 0) * (1 - t) + (end ? t : 0);
      if (opacity < 0.005) return null;
      const { src, green } = t < 0.5 ? a : b;
      const offset = offsets[(t < 0.5 ? a : b).id] ?? { x: 0, y: 0 };
      return {
        ...a,
        id: (t < 0.5 ? a : b).id,
        x: a.x + (b.x - a.x) * t + spread * Math.sin(index * 57) * size.w * 0.19 + offset.x,
        y: a.y + (b.y - a.y) * t + spread * Math.cos(index * 13) * size.h * 0.23 + offset.y,
        w: a.w + (b.w - a.w) * t,
        h: a.h + (b.h - a.h) * t,
        r: a.r + (b.r - a.r) * t + spread * Math.sin(index) * 90,
        src,
        green,
        opacity,
      };
    });
  }, [origin, offsets, paperCount, shapes, size.h, size.w, t, destination]);

  useLayoutEffect(() => {
    visible.current = { papers, show, opacity };
  }, [papers, show, opacity]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (boardRef.current?.hasAttribute("data-traco-active")) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const tool = document.querySelector<HTMLElement>(".ivy-home .v2-hero-playground")?.dataset.tool;
      if (!destination && (tool === "pen" || tool === "text")) return;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        jump(Math.min(projects.length, show + 1));
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        jump(Math.max(0, show - 1));
      }
      if (event.key === "Home") {
        event.preventDefault();
        jump(0);
      }
      if (event.key === "End") {
        event.preventDefault();
        jump(projects.length);
      }
      if (event.key === "Enter" && current && !target?.closest("button,a")) {
        navigate(`/${locale}${current.path}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [boardRef, current, destination, jump, locale, navigate, projects.length, show]);

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (hideTools) return;
    const offset = offsets[id] ?? { x: 0, y: 0 };
    dragRef.current = {
      id,
      x: event.clientX,
      y: event.clientY,
      ox: offset.x,
      oy: offset.y,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (event.pointerType === "touch" && !drag.moved && Math.abs(event.clientY - drag.y) >= Math.abs(event.clientX - drag.x)) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4) drag.moved = true;
    if (!drag.moved) return;
    setOffsets((prev) => ({
      ...prev,
      [drag.id]: { x: drag.ox + dx, y: drag.oy + dy },
    }));
  };

  return (
    <>
      {!galleryOn && (
        <a style={copyStyle} className="ivy-home__down" href={`/${locale}#${projects[0]?.hash ?? ""}`} onClick={(event) => {
          event.preventDefault();
          jump(1);
        }}>
          ↓ {locale === "en" ? "Projects" : "Projetos"}
        </a>
      )}
      <div className="ivy-home__papers">
        {papers.map((paper, index) => paper && (
          <button
            key={index}
            type="button"
            className="ivy-home__paper"
            tabIndex={-1}
            data-lettering-id={paper.id}
            aria-label={galleryOn ? current?.displayName : "ivy.dc"}
            style={{
              transform: `translate3d(${paper.x}px, ${paper.y}px, 0) scale(${paper.w / 100}, ${paper.h / 100}) rotate(${paper.r}deg)`,
              opacity: paper.opacity,
              zIndex: index + 1,
            }}
            onPointerDown={(event) => onPointerDown(event, paper.id)}
            onPointerMove={onPointerMove}
            onPointerCancel={() => { dragRef.current = null; }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
          >
            <span className="ivy-home__sheet" data-green={paper.green || undefined}
              data-brand={paper.src.startsWith("/ivy/notes/poc-") || undefined} aria-hidden="true">
              <img src={paper.src} alt="" draggable={false} />
            </span>
          </button>
        ))}
      </div>

      {frameProject && (
        <div className="ivy-home__project-frame" aria-hidden={!galleryOn}>
          <div className="ivy-home__pager">
            <div>
              <b>{String(frameIndex).padStart(2, "0")}</b> /{" "}
              {String(projects.length).padStart(2, "0")}
              {locale === "en" ? " selected work" : " trabalhos selecionados"}
            </div>
            <div>
              <button
                type="button"
                aria-label={locale === "en" ? "Previous project" : "Projeto anterior"}
                onClick={() => jump(frameIndex - 1)}
              >
                ←
              </button>
              <button
                disabled={frameIndex === projects.length}
                type="button"
                aria-label={locale === "en" ? "Next project" : "Próximo projeto"}
                onClick={() => jump(frameIndex + 1)}
              >
                →
              </button>
              <button
                type="button"
                aria-label={locale === "en" ? "Back to ivy.dc" : "Voltar para ivy.dc"}
                onClick={() => jump(0)}
              >
                ↑
              </button>
            </div>
          </div>
          <div className="ivy-home__details">
            {/* A shared grid cell reserves the tallest copy at each viewport width. */}
            <div className="ivy-home__copy" data-case-stage-title={frameProject.slug}>
              {projects.map((project, index) => (
                <div key={project.slug} aria-hidden={frameIndex !== index + 1}>
                  <h2 className="sr-only">{project.displayName}</h2>
                  <p style={{ marginTop: 0, fontWeight: 600 }}>{project.editorialTitle}</p>
                  <p>{project.description}</p>
                </div>
              ))}
            </div>
            <Link className="ivy-home__open" to={`/${locale}${frameProject.path}`}>
              <span>{locale === "en" ? "Open project" : "Abrir projeto"}</span>
            </Link>
          </div>
        </div>
      )}
      {!galleryOn && (
        <p style={{ ...copyStyle, pointerEvents: "none" }} className="ivy-home__sub">
          <span data-scene-subtitle="" style={{ display: "inline-block" }}>
            Service Design / Product Design / Product Builder
          </span>
        </p>
      )}

      <p className="sr-only">
        ivy.dc. {projects.map((project) => project.displayName).join(". ")}.
      </p>
    </>
  );
}
