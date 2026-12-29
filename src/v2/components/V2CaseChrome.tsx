import { useLayoutEffect, useState, useRef, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { useLocalizedPath } from "../../i18n/useLocalizedPath";
import { projectVisuals } from "../data/projectVisuals";
import { useCaseEnter } from "../hooks/useCaseEnter";
import { galleryHashForSlug } from "../ivy/galleryCatalog";
import { queueCaseReturn, rememberCaseStage } from "../motion/caseReturn";
import { v2Motion } from "../motion/timings";
import { IvySiteFooter, IvySiteHeader } from "../ivy/IvySiteHeader";
import { CircleReveal } from "./CircleReveal";

type V2CaseChromeProps = {
  slug: string;
  breadcrumb: string;
  stageColor: string;
  children: ReactNode;
};

function sectionNavLabel(
  node: HTMLElement,
  locale: "pt" | "en",
): string {
  const tag = node.querySelector(".ivy-case-tag span")?.textContent?.trim();
  const fromTag = tag
    ?.replace(/^\[\s*/, "")
    .replace(/\s*\]$/, "")
    .replace(/^\d+\s*\/\s*/, "")
    .trim();
  if (fromTag) {
    if (fromTag.length <= 22) return fromTag;
    return fromTag.split("·")[0]?.trim() || fromTag;
  }
  if (node.id === "contexto") return locale === "en" ? "Context" : "Contexto";
  return node.querySelector("h2")?.textContent?.trim() || node.id.replace("secao-", "");
}

type Section = { id: string; label: string };

export function CaseSectionMenu({ sections, locale }: {
  sections: Section[];
  locale: "pt" | "en";
}) {
  const menu = useRef<HTMLElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [starts, setStarts] = useState([0]);
  const [anchor, setAnchor] = useState(0);
  const browsing = useRef(false);
  const [activeId, setActiveId] = useState("");
  const en = locale === "en";

  useLayoutEffect(() => {
    const bar = menu.current?.parentElement;
    if (!bar) return;
    const nodes = sections.map(section => document.getElementById(section.id));
    let frame = 0;
    let current = -1;
    let scrolled = false;
    const sync = () => {
      frame = 0;
      // Account for the sticky bar and the site's anchor offset.
      const line = Math.max(80, bar.offsetHeight + 24);
      let index = -1;
      nodes.forEach((node, i) => {
        if (node && node.getClientRects().length && node.getBoundingClientRect().top <= line) index = i;
      });
      if (index !== current || (scrolled && browsing.current)) {
        setActiveId(sections[index]?.id ?? "");
        setAnchor(Math.max(0, index));
        browsing.current = false;
        current = index;
      }
      scrolled = false;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    const onScroll = () => {
      scrolled = true;
      schedule();
    };
    const observer = new ResizeObserver(schedule);
    nodes.forEach(node => { if (node) observer.observe(node); });
    observer.observe(bar);
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  useLayoutEffect(() => {
    const nav = menu.current;
    const row = measure.current;
    if (!nav || !row) return;
    const followHash = () => {
      const index = sections.findIndex(s => "#" + s.id === window.location.hash);
      if (index >= 0) setAnchor(index);
    };
    followHash();
    window.addEventListener("hashchange", followHash);
    // Measure the full label row independently so pagination never changes its own input.
    const paginate = () => {
      const style = getComputedStyle(nav);
      const gap = parseFloat(style.columnGap);
      const width = nav.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const pages = [0];
      if (row.getBoundingClientRect().width > width) {
        const available = width - 2 * (parseFloat(style.getPropertyValue("--step-size")) + gap);
        let used = 0;
        Array.from(row.children).forEach((item, index) => {
          const size = item.getBoundingClientRect().width;
          if (used && used + gap + size > available) {
            pages.push(index);
            used = 0;
          }
          used += (used ? gap : 0) + size;
        });
      }
      setStarts(pages);
    };
    paginate();
    const observer = new ResizeObserver(paginate);
    observer.observe(nav);
    observer.observe(row);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", followHash);
    };
  }, [sections]);

  const page = starts.reduce((active, start, i) => start <= anchor ? i : active, 0);
  const marker = useRef<HTMLSpanElement>(null);
  const lastPage = useRef(page);
  useLayoutEffect(() => {
    const pill = marker.current;
    const track = pill?.parentElement;
    if (!pill || !track) return;
    const link = track.querySelector<HTMLElement>('a[aria-current="location"]');
    const direction = Math.sign(page - lastPage.current);
    lastPage.current = page;
    const from = pill.getBoundingClientRect();
    pill.getAnimations().forEach(animation => animation.cancel());
    track.removeAttribute("data-sliding");
    pill.hidden = !link;
    if (!link) return;
    const bounds = track.getBoundingClientRect();
    const to = link.getBoundingClientRect();
    pill.style.left = (to.left - bounds.left) + "px";
    pill.style.width = to.width + "px";
    if (!from.width || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const delta = direction ? direction * Math.min(to.width, 72) : from.left - to.left;
    if (Math.abs(delta) < 1 && Math.abs(from.width - to.width) < 1) return;
    track.setAttribute("data-sliding", "");
    const slide = pill.animate([
      { transform: `translateX(${delta}px) scaleX(${from.width / to.width})` },
      { transform: "none" },
    ], { duration: 310, easing: "cubic-bezier(.22,.72,.26,1)" });
    slide.onfinish = () => track.removeAttribute("data-sliding");
    return () => { slide.onfinish = null; };
  }, [activeId, page, starts]);

  const step = (direction: -1 | 1) => {
    if (starts.length === 1) return null;
    const back = direction < 0;
    const target = starts[page + direction];
    return (
      <button type="button" className="ivy-case-chrome__step"
        aria-label={back ? (en ? "Previous sections" : "Seções anteriores") : (en ? "Next sections" : "Próximas seções")}
        aria-disabled={target === undefined}
        onClick={() => { if (target !== undefined) { browsing.current = true; setAnchor(target); } }}>
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d={back ? "M13 4l-6 6 6 6" : "M7 4l6 6-6 6"} stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    );
  };
  return (
    <nav ref={menu} className="ivy-case-chrome__nav" aria-label={en ? "Case sections" : "Seções do case"}>
      <div className="ivy-case-chrome__measure" ref={measure} aria-hidden="true">
        {sections.map(s => <span key={s.id}>{s.label}</span>)}
      </div>
      {step(-1)}
      <div className="ivy-case-chrome__links" aria-live="polite" aria-atomic="true">
        <span ref={marker} className="ivy-case-chrome__marker" aria-hidden="true" />
        {sections.slice(starts[page], starts[page + 1]).map(s => (
          <a key={s.id} href={`#${s.id}`} aria-current={activeId === s.id ? "location" : undefined} onClick={() => setAnchor(sections.indexOf(s))}>{s.label}</a>
        ))}
      </div>
      {step(1)}
    </nav>
  );
}

/**
 * @description Shared case chrome in the Petrobras template: section nav, close band, footer.
 */
export function V2CaseChrome({
  slug,
  breadcrumb,
  stageColor,
  children,
}: V2CaseChromeProps) {
  const { locale, t } = useLocale();
  const lp = useLocalizedPath();
  const navigate = useNavigate();
  const enter = useCaseEnter(slug);
  const [crossfade, setCrossfade] = useState<{
    color: string;
    to: string;
    origin?: { x: number; y: number };
  } | null>(null);
  const [sections, setSections] = useState<Section[]>([]);

  useLayoutEffect(() => {
    const nodes = [
      ...document.querySelectorAll<HTMLElement>(
        ".ivy-case #contexto, .ivy-case .v2-case-section[id], .ivy-case .v2-editorial[id]",
      ),
    ];
    const unique = nodes.filter(
      (node, index) =>
        nodes.findIndex((item) => item.id === node.id) === index &&
        node.id !== "secao-00",
    );
    const used = new Set<string>();
    setSections(
      unique.map((node) => {
        let label = sectionNavLabel(node, locale);
        if (used.has(label.toLowerCase())) {
          label =
            node.querySelector("h2")?.textContent?.trim() ||
            `${label} ${node.id.replace("secao-", "")}`;
        }
        used.add(label.toLowerCase());
        return { id: node.id, label };
      }),
    );
  }, [locale, slug]);

  const index = projectVisuals.findIndex((item) => item.slug === slug);
  const prev = index > 0 ? projectVisuals[index - 1] : null;
  const next = index >= 0 && index < projectVisuals.length - 1 ? projectVisuals[index + 1] : null;

  /**
   * Leave case → zoom out into this project's title on the home stage.
   * Navigate to /v2 without #work — the hash jumps to the first title and
   * breaks restore (sticky morph only tags the active slug).
   */
  const returnToStageTitle = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = `${lp("/")}#${galleryHashForSlug(slug)}`;
    if (reduced) {
      rememberCaseStage(slug);
      navigate(to);
      return;
    }
    queueCaseReturn({ slug, color: stageColor });
    navigate(to);
  };

  const goHome = () => returnToStageTitle();


  const goCase = (targetSlug: string, color: string) => {
    rememberCaseStage(targetSlug);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = lp(`/cases/${targetSlug}`);
    if (reduced) {
      navigate(to);
      return;
    }
    setCrossfade({ color, to });
  };

  return (
    <div
      className="v2-root ivy-site ivy-case"
      id="topo"
      style={{
        backgroundColor: "#fff",
        color: "#000",
        ["--v2-case-stage" as string]: stageColor,
      }}
    >
      <IvySiteHeader />
      <div role="region" aria-label={locale === "en" ? "Project" : "Projeto"} className="ivy-case-chrome">
        <span className="ivy-case-chrome__crumb" hidden>
          {breadcrumb}
        </span>
        {sections.length > 0 ? (
          <CaseSectionMenu key={`${slug}-${locale}`} sections={sections} locale={locale} />
        ) : null}
        <Link
          to={`${lp("/")}#${galleryHashForSlug(slug)}`}
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            goHome();
          }}
        >
          {locale === "en" ? "← Projects" : "← Projetos"}
        </Link>
      </div>

      <div style={enter.style}>{children}</div>

      <section
        className="ivy-case-close" aria-label={t.caseChrome.endStudy}
        style={{
          opacity: enter.style.opacity,
          transition: `opacity ${v2Motion.contentEnterMs}ms ${v2Motion.easeSoft}`,
        }}
      >
        <div className="ivy-case-close__row">
          <small>{t.caseChrome.endStudy}</small>
          <Link to="#topo" onClick={(event) => {
            if (window.location.hash !== "#topo" || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
          }}>
            <b>{t.caseChrome.backTop}</b>
          </Link>
        </div>
        <nav
          className="ivy-case-close__nav"
          aria-label={locale === "en" ? "Case navigation" : "Navegação do case"}
        >
          <Link
            to={prev ? lp(`/cases/${prev.slug}`) : `${lp("/")}#${galleryHashForSlug(slug)}`}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
              if (!prev) {
                event.preventDefault();
                goHome();
                return;
              }
              event.preventDefault();
              goCase(prev.slug, prev.themeColor);
            }}
          >
            ←{" "}
            {prev
              ? (prev.heroName ?? prev.displayName)
              : locale === "en"
                ? "Gallery"
                : "Galeria"}
          </Link>
          {next ? (
            <Link
              to={lp(`/cases/${next.slug}`)}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                goCase(next.slug, next.themeColor);
              }}
            >
              {next.heroName ?? next.displayName} →
            </Link>
          ) : (
            <Link
              to={`${lp("/")}#${galleryHashForSlug(slug)}`}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                goHome();
              }}
            >
              {locale === "en" ? "Gallery" : "Galeria"} →
            </Link>
          )}
        </nav>
      </section>
      <IvySiteFooter />

      {crossfade ? (
        <CircleReveal
          color={crossfade.color}
          to={crossfade.to}
          origin={
            crossfade.origin ?? {
              x: window.innerWidth / 2,
              y: window.innerHeight / 2,
            }
          }
          mode="expand"
          onDone={() => setCrossfade(null)}
        />
      ) : null}
    </div>
  );
}
