import { BoardCrew, assemble, positionCrew, introMs } from "./BoardCrew";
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
  const [size, setSize] = useState(() => ({ w: typeof window === "undefined" ? 1280 : window.innerWidth, h: typeof window === "undefined" ? 760 : window.innerHeight }));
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
    const duration = next === 0 ? 420 : 680;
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
      if (boardRef.current?.hasAttribute("data-traco-active") || document.querySelector(".v2-postit-focus,dialog[open]")) return;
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

  const sheetsRef = useRef<HTMLDivElement>(null);
  const returningHome = destination === 0 && progress < 1;
  useLayoutEffect(() => {
    const layer = sheetsRef.current;
    if (layer && progress === 1) positionCrew(layer, destination > 0, papers.find(p => p?.green) ?? undefined);
  }, [papers, destination, progress]);
  const settled = progress === 1;
  useLayoutEffect(() => {
    const layer = sheetsRef.current;
    if (!layer || !settled) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const notes = Array.from(layer.querySelectorAll<HTMLElement>(".ivy-home__sheet"));
    if (!notes.length || !notes[0].animate) return;
    let intro: Animation[] = [];
    const idleDelay = 30_000;
    const loose = new Map<HTMLElement, Animation>();
    let cursor: HTMLElement | null = null;
    const clearSleep = (restore: boolean) => {
      cursor?.removeAttribute("data-dozing");
      cursor = null;
      loose.forEach((animation, note) => {
        const active = animation.currentTime != null && Number(animation.currentTime) > Number(animation.effect?.getTiming().delay ?? 0);
        const pose = active && restore ? getComputedStyle(note).transform : "none";
        const fell = active && restore && note.getBoundingClientRect().top > innerHeight;
        animation.cancel();
        if (restore && active && !motion.matches && !document.hidden) {
          if (fell) {
            note.animate([{opacity:0,transform:"translateY(-45%) rotate(-9deg)"},{opacity:1,transform:"none"}],
              {duration:360,easing:"ease-out"});
          } else {
            note.animate([{transform: pose}, {transform:"none"}], {duration:300,easing:"ease-out"});
          }
        }
      });
      loose.clear();
    };
    let lifted: HTMLElement | undefined;
    let timer = 0;
    let frame = 0;
    let last = performance.now();

    const crew = layer.parentElement?.querySelector(".ivy-crew");
    let pending = 0;
    let introEnd = 0;
    const cancelStart = () => {
      cancelAnimationFrame(pending);
      crew?.removeAttribute("data-pending");
    };
    const startIntro = (replay=false, slideRail=true) => {
      if (motion.matches || destination || document.hidden) return;
      crew?.setAttribute("data-assembling", "");
      crew?.setAttribute("data-pending", "");
      // The toolbar moves into its portal after the initial render.
      const begin = performance.now();
      const start = () => {
        if (!layer.parentElement?.querySelector(".ivy-home__rail-slot button") && performance.now()-begin < 350) {
          pending = requestAnimationFrame(start);
          return;
        }
        intro = assemble(layer, notes, slideRail);
        crew?.removeAttribute("data-pending");
        introEnd = window.setTimeout(finishIntro, introMs);
      };
      if(replay) start();
      else pending = requestAnimationFrame(start);
    };
    const finishIntro = () => {
      clearTimeout(introEnd);
      cancelStart();
      intro.forEach(a => a.cancel());
      intro = [];
      crew?.removeAttribute("data-assembling");
    };

    const lift = (note?: HTMLElement) => {
      if (note === lifted) return;
      lifted?.removeAttribute("data-lift");
      lifted = note;
      lifted?.setAttribute("data-lift", "");
    };
    function idle() {
      const remaining = idleDelay - (performance.now() - last);
      if (remaining > 0) { timer = window.setTimeout(idle, remaining); return; }
      timer = 0;
      if (motion.matches || document.hidden || dragRef.current || document.querySelector(".v2-postit-focus, dialog[open]")) return;
      lift();
      const candidates = notes.filter(n => !n.dataset.green);
      cursor = document.querySelector<HTMLElement>("#ivy-cursor-host .v2-board-presence__self");
      if (cursor) {
        const {left, top} = cursor.getBoundingClientRect();
        cursor.dataset.dozing = top < 128 ? "below" : "above";
        cursor.style.setProperty("--nap-x", left > innerWidth - 155 ? "-86px" : "18px");
      }
      // Leave enough sheets in place to keep even short project names readable.
      const count = Math.min(5, Math.max(2, Math.floor(candidates.length / 10)));
      for (let i = 0; i < count && candidates.length; i++) {
        const [note] = candidates.splice(Math.floor(Math.random() * candidates.length), 1);
        const tilt = Math.random() > .5 ? 1 : -1;
        const fall = i === 1 || i === 4;
        const drop = (innerHeight + 120) * 100 / Math.max(1, note.getBoundingClientRect().height);
        const hinge = tilt > 0 ? "96% 2%" : "4% 2%";
        const peel = (degrees: number, curl: number) =>
          `perspective(340px) rotate(${tilt * degrees}deg) rotateX(${-curl}deg)`;
        const frames: Keyframe[] = [
          { transform:"none", transformOrigin:hinge },
          { transform:peel(4,16), transformOrigin:hinge },
          { transform:peel(2,10), transformOrigin:hinge },
          { transform:peel(32,27), transformOrigin:hinge, boxShadow:"4px 20px 16px #10073966" },
          { transform:peel(20,19), transformOrigin:hinge },
          { transform:peel(24,22), transformOrigin:hinge, boxShadow:"4px 17px 15px #10073960" },
        ];
        if (fall) {
          frames.push({ transform:peel(36,38), transformOrigin:hinge, easing:"cubic-bezier(.36,0,.7,.45)",offset:.76 },
            { transform:`translate(${tilt*155}%,${drop}%) rotate(${tilt*208}deg) rotateX(68deg)`, transformOrigin:hinge });
        }
        loose.set(note, note.animate(frames, {
          delay:i*2800, duration:fall ? 4300 : 2650, fill:"forwards",
        }));
      }
    }
    const wake = (e?: Event) => {
      last = performance.now();
      if (e && e.type !== "pointermove") { finishIntro(); lift(); }
      if (loose.size || cursor) clearSleep(true);
      if (!timer && !document.hidden && !motion.matches) timer = window.setTimeout(idle, idleDelay);
    };
    const move = (e: PointerEvent) => {
      wake(e);
      if (motion.matches || e.pointerType === "touch" || e.buttons || intro.length || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = layer.getBoundingClientRect();
        const x = e.clientX - rect.left, y = e.clientY - rect.top;
        const hit = visible.current.papers.findIndex(p => p && x >= p.x && x <= p.x+p.w && y >= p.y && y <= p.y+p.h);
        lift(hit < 0 ? undefined : notes[hit]);
      });
    };
    const replay = (event: Event) => {
      if (destination || motion.matches || document.hidden || !layer.isConnected) return;
      finishIntro();
      clearSleep(false);
      lift();
      last = performance.now();
      startIntro(true, event instanceof CustomEvent && event.detail?.restoreRail === true);
    };
    const board = layer.parentElement;
    board?.addEventListener("ivy:reassemble", replay);
    if (!location.hash) startIntro();
    const events = ["pointerdown","keydown","wheel","scroll","resize","blur","pointerleave"];
    wake();
    window.addEventListener("pointermove", move, {passive:true});
    events.forEach(type => window.addEventListener(type, wake, {passive:true}));
    document.addEventListener("visibilitychange", wake);
    motion.addEventListener("change", wake);
    return () => {
      clearTimeout(timer);
      clearTimeout(introEnd);
      board?.removeEventListener("ivy:reassemble", replay);
      cancelStart();
      crew?.removeAttribute("data-assembling");
      cancelAnimationFrame(frame);
      intro.forEach(a => a.cancel());
      clearSleep(false);
      lift();
      window.removeEventListener("pointermove", move);
      events.forEach(type => window.removeEventListener(type, wake));
      document.removeEventListener("visibilitychange", wake);
      motion.removeEventListener("change", wake);
    };
  }, [destination, settled, location.hash, location.key]);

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
      {!galleryOn && !returningHome && (
        <a style={copyStyle} className="ivy-home__down" href={`/${locale}#${projects[0]?.hash ?? ""}`} onClick={(event) => {
          event.preventDefault();
          jump(1);
        }}>
          ↓ {locale === "en" ? "Projects" : "Projetos"}
        </a>
      )}
      <BoardCrew slug={galleryOn ? frameProject.slug : ""} en={locale === "en"} />
      <div ref={sheetsRef} className="ivy-home__papers" aria-hidden="true" style={returningHome ? {opacity:1-ease(progress/.42)} : undefined}>
        {papers.map((paper, index) => paper && (
          <button
            key={index}
            type="button"
            className="ivy-home__paper"
            tabIndex={-1}
            data-lettering-id={paper.id}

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
              <img src={paper.src} alt="" draggable={false} decoding="async" width={100} height={100} />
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
              {locale === "en" ? " selected projects" : " trabalhos selecionados"}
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
            <div aria-live="polite" aria-atomic="true" className="ivy-home__copy" data-case-stage-title={frameProject.slug}>
              {projects.map((project, index) => (
                <div key={project.slug} aria-hidden={frameIndex !== index + 1}>
                  <h2 className="sr-only">{project.displayName}</h2>
                  <p style={{ marginTop: 0, fontWeight: 600 }}>{project.editorialTitle}</p>
                  <p>{project.description}</p>
                </div>
              ))}
            </div>
            <Link className="ivy-home__open" aria-label={`${locale === "en" ? "Open project" : "Abrir projeto"} ${frameProject.displayName}`} to={`/${locale}${frameProject.path}`}>
              <span>{locale === "en" ? "Open project" : "Abrir projeto"}</span>
            </Link>
          </div>
        </div>
      )}
      {!galleryOn && !returningHome && (
        <p style={{ ...copyStyle, pointerEvents: "none" }} className="ivy-home__sub">
          <span data-scene-subtitle="" style={{ display: "inline-block" }}>
            {locale === "en" ? "Service Designer, Product Design and Customer Experience" : "Service Designer, Product Design e Customer Experience"}
          </span>
        </p>
      )}

      <p className="sr-only">
        ivy.dc. {projects.map((project) => project.displayName).join(". ")}.
      </p>
    </>
  );
}
