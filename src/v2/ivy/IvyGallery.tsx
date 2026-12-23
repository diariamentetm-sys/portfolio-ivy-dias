import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
  const [progress, setProgress] = useState(0);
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
      rail.style.height = `${board.clientHeight + stepFor() * projects.length}px`;
    }
  }, [boardRef, projects.length, stepFor]);

  const readProgress = useCallback(() => {
    const position = Math.min(
      projects.length,
      Math.max(0, window.scrollY / stepFor()),
    );
    setProgress(position);
  }, [projects.length, stepFor]);

  const jump = useCallback(
    (index: number, instant = false, syncHash = true) => {
      const next = Math.max(0, Math.min(projects.length, index));
      window.scrollTo({
        top: stepFor() * next,
        behavior: instant || reduced ? "auto" : "smooth",
      });
      if (!syncHash) return;
      const nextHash = next === 0 ? "" : `#${projects[next - 1]?.hash ?? ""}`;
      if (location.hash === nextHash) return;
      navigate(
        {
          pathname: location.pathname,
          search: location.search,
          hash: nextHash,
        },
        { replace: true },
      );
    },
    [
      location.hash,
      location.pathname,
      location.search,
      navigate,
      projects,
      reduced,
      stepFor,
    ],
  );

  useEffect(() => {
    measure();
    readProgress();
    const onResize = () => {
      measure();
      readProgress();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    window.addEventListener("scroll", readProgress, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.removeEventListener("scroll", readProgress);
    };
  }, [measure, readProgress]);

  useEffect(() => {
    const hash = location.hash.replace(/^#/, "");
    let cancelled = false;
    const apply = () => {
      if (cancelled) return;
      if (!hash || hash === "inicio") {
        window.scrollTo(0, 0);
        return;
      }
      const index = projects.findIndex(
        (project) => project.hash === hash || project.slug === hash,
      );
      if (index >= 0) jump(index + 1, true, false);
    };
    apply();
    const frame = window.requestAnimationFrame(() => {
      measure();
      apply();
    });
    const timer = window.setTimeout(() => {
      measure();
      apply();
    }, 80);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [jump, location.hash, measure, projects]);

  const fromIndex = Math.min(projects.length, Math.floor(progress));
  const toIndex = Math.min(fromIndex + 1, projects.length);
  const t = reduced
    ? Math.round(ease((progress - fromIndex - 0.06) / 0.88))
    : ease((progress - fromIndex - 0.06) / 0.88);
  const show = t < 0.5 ? fromIndex : toIndex;
  const galleryOn = show > 0;
  const current: GalleryProject | undefined =
    show > 0 ? projects[show - 1] : undefined;

  useEffect(() => {
    onGalleryChange?.(galleryOn);
  }, [galleryOn, onGalleryChange]);

  const papers = useMemo(() => {
    const from = shapes[fromIndex];
    const to = shapes[toIndex] ?? from;
    const spread = Math.sin(Math.PI * t);
    return Array.from({ length: paperCount }, (_, index) => {
      const start = from.pts[index]
        ? poseFor(from.pts[index], from, fromIndex, size.w, size.h, index)
        : null;
      const end = to.pts[index]
        ? poseFor(to.pts[index], to, toIndex, size.w, size.h, index)
        : null;
      const a = start ?? end;
      const b = end ?? start;
      if (!a || !b) return null;
      const opacity = start && end ? 1 : start ? 1 - t : t;
      if (opacity < 0.005) return null;
      const src = (t < 0.5 ? a : b).src;
      const offset = offsets[(t < 0.5 ? a : b).id] ?? { x: 0, y: 0 };
      return {
        id: (t < 0.5 ? a : b).id,
        x: a.x + (b.x - a.x) * t + spread * Math.sin(index * 57) * size.w * 0.19 + offset.x,
        y: a.y + (b.y - a.y) * t + spread * Math.cos(index * 13) * size.h * 0.23 + offset.y,
        w: a.w + (b.w - a.w) * t,
        h: a.h + (b.h - a.h) * t,
        r: a.r + (b.r - a.r) * t + spread * Math.sin(index) * 90,
        src,
        opacity,
      };
    }).filter((paper): paper is NonNullable<typeof paper> => paper != null);
  }, [fromIndex, offsets, paperCount, shapes, size.h, size.w, t, toIndex]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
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
      if (tool === "pen" || tool === "text") return;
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
      if (event.key === "Enter" && current) {
        navigate(`/${locale}${current.path}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, jump, locale, navigate, projects.length, show]);

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (galleryOn) return;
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
      <div className="ivy-home__papers">
        {papers.map((paper, index) => (
          <button
            key={`${paper.id}-${index}`}
            type="button"
            className="ivy-home__paper"
            data-lettering-id={paper.id}
            aria-label={galleryOn ? current?.displayName : "ivy.dc"}
            style={{
              transform: `translate3d(${paper.x}px, ${paper.y}px, 0) scale(${paper.w / 100}, ${paper.h / 100}) rotate(${paper.r}deg)`,
              opacity: paper.opacity,
              zIndex: index + 1,
            }}
            onPointerDown={(event) => onPointerDown(event, paper.id)}
            onPointerMove={onPointerMove}
            onPointerUp={() => {
              dragRef.current = null;
            }}
          >
            <img src={paper.src} alt="" draggable={false} />
          </button>
        ))}
      </div>

      {galleryOn && current ? (
        <>
          <div className="ivy-home__pager">
            <div>
              <b>{String(show).padStart(2, "0")}</b> /{" "}
              {String(projects.length).padStart(2, "0")}
              {locale === "en" ? " selected work" : " trabalhos selecionados"}
            </div>
            <div>
              <button
                type="button"
                aria-label={locale === "en" ? "Previous project" : "Projeto anterior"}
                onClick={() => jump(show - 1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label={locale === "en" ? "Next project" : "Próximo projeto"}
                onClick={() => jump(show === projects.length ? 0 : show + 1)}
              >
                {show === projects.length ? "↑" : "→"}
              </button>
            </div>
          </div>
          <div className="ivy-home__details" data-case-stage-title={current.slug}>
            <div>
              <h2>{current.displayName}</h2>
              <p>{current.editorialTitle}</p>
              <p>{current.description}</p>
            </div>
            <Link className="ivy-home__open" to={`/${locale}${current.path}`}>
              {locale === "en" ? "Open project ↗" : "Abrir projeto ↗"}
            </Link>
          </div>
        </>
      ) : (
        <p className="ivy-home__sub">Service Design / Product Discovery / CX</p>
      )}

      <p className="sr-only">
        ivy.dc. {projects.map((project) => project.displayName).join(". ")}.
      </p>
    </>
  );
}
