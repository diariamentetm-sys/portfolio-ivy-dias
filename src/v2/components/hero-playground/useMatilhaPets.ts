import {
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject,
} from "react";
import { createId, isMatilhaShape, petForShape, type HeroItem, type HeroPetName, type HeroShape } from "./types";
import { heroPetPositions } from "./heroPetPositions";

export type MatilhaCopy = {
  notes: { Bibi: string[]; Belinha: string[] };
  ui: {
    cuddle: string;
    play: string;
    resize: string;
    close: string;
    drag: string;
  };
  speech: Record<string, string>;
};

type MatilhaPet = {
  name: HeroPetName;
  el: HTMLElement;
  remove: (immediate?: boolean) => void;
  moveTo: (x: number, y: number) => void;
  resize: (size: number) => void;
  setClock: (clock: string) => void;
};

type MatilhaEvent = {
  type: string;
  name: string;
  x: number;
  y: number;
  size: number;
  el: HTMLElement;
  pet: MatilhaPet;
  elapsedMs: number;
};

type MatilhaGroup = {
  open: (opts: {
    x?: number;
    y?: number;
    size?: number;
    clock?: string;
    name?: HeroPetName;
    delay?: number;
  }) => MatilhaPet;
  clock: (v: string) => void;
  destroy: () => void;
};

function layerBox(layer: HTMLElement, shape: HeroShape & { sizePct: number }) {
  const w = layer.clientWidth;
  const h = layer.clientHeight;
  const size = (shape.sizePct / 100) * w;
  const cx = (shape.x / 100) * w;
  const cy = (shape.y / 100) * h;
  return { x: cx - size / 2, y: cy - size / 2, size, w, h };
}

function toLayerPercent(layer: HTMLElement, x: number, y: number, size: number) {
  const w = Math.max(layer.clientWidth, 1);
  const h = Math.max(layer.clientHeight, 1);
  return {
    x: ((x + size / 2) / w) * 100,
    y: ((y + size / 2) / h) * 100,
    sizePct: (size / w) * 100,
  };
}

const MATILHA_ASSET = "v=10";

async function loadMatilhaModule() {
  const href = `${window.location.origin}/pets/matilha.js?${MATILHA_ASSET}`;
  const mod = (await import(/* @vite-ignore */ href)) as {
    matilha: (
      root: HTMLElement,
      opts?: {
        onEvent?: (event: MatilhaEvent) => void;
        automatic?: boolean;
        clock?: string;
        positions?: (
          i: number,
          w: number,
          h: number,
          size: number,
        ) => { x: number; y: number; size: number };
        getMessages?: () => MatilhaCopy;
      },
    ) => MatilhaGroup;
  };
  return mod.matilha;
}

type UseMatilhaPetsArgs = {
  boardRef: RefObject<HTMLElement | null>;
  layerRef: RefObject<HTMLElement | null>;
  items: readonly HeroItem[];
  messages: MatilhaCopy;
  onRemoveShape: (id: string) => void;
  onAutoPet: (item: HeroShape) => void;
  onPetLayout: (id: string, box: { x: number; y: number; sizePct: number; petName: HeroPetName }) => void;
  interactingRef: MutableRefObject<boolean>;
  layerReady: boolean;
  /** Original home waits for the depoimentos heading. Preview has no such plane. */
  requireDepoHeading?: boolean;
};

/**
 * One matilha group per visible hero. Pets appear only after Formas placement
 * or history restore; history items reopen via group.open.
 * Idle pets leave after 10s without play, once the entrance has finished.
 */
export function useMatilhaPets({
  boardRef,
  layerRef,
  items,
  messages,
  onRemoveShape,
  onAutoPet,
  onPetLayout,
  interactingRef,
  layerReady,
  requireDepoHeading = true,
}: UseMatilhaPetsArgs) {
  const [ready, setReady] = useState(false);
  const groupRef = useRef<MatilhaGroup | null>(null);
  const petsRef = useRef(new Map<string, MatilhaPet>());
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const onRemoveRef = useRef(onRemoveShape);
  onRemoveRef.current = onRemoveShape;
  const onAutoPetRef = useRef(onAutoPet);
  onAutoPetRef.current = onAutoPet;
  const onPetLayoutRef = useRef(onPetLayout);
  onPetLayoutRef.current = onPetLayout;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  useEffect(() => {
    const ui = messages.ui;
    document.querySelectorAll<HTMLElement>(".ivy-pet").forEach((el) => {
      const name = el.dataset.matilhaPet ?? el.querySelector(".ip-name")?.textContent ?? "";
      const label = el.querySelector<HTMLButtonElement>(".ip-name");
      const close = el.querySelector<HTMLButtonElement>(".ip-close");
      const handle = el.querySelector<HTMLButtonElement>(".ip-resize");
      if (label) label.title = ui.drag;
      if (close) close.setAttribute("aria-label", `${ui.close} ${name}`.trim());
      if (handle) handle.setAttribute("aria-label", ui.resize);
    });
  }, [messages]);

  useEffect(() => {
    const id = "ivy-matilha-css";
    const href = `/pets/matilha.css?${MATILHA_ASSET}`;
    const existing = document.getElementById(id) as HTMLLinkElement | null;
    if (existing) {
      if (existing.getAttribute("href") !== href) existing.href = href;
      return;
    }
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    if (!layerReady) return;
    let cancelled = false;
    let observer: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let poll = 0;
    let started = false;

    const start = () => {
      const layer = layerRef.current;
      if (cancelled || started || !layer) return;
      if (layer.clientWidth < 80 || layer.clientHeight < 80) return;
      const lettersReady =
        document.querySelectorAll('button[aria-label^="Post-it "]').length >= 8 ||
        document.querySelectorAll(".ivy-home__paper").length >= 8;
      const depoReady =
        !requireDepoHeading ||
        Boolean(document.querySelector(".v2-depo-plane__heading"));
      if (!lettersReady || !depoReady) return;
      started = true;
      void loadMatilhaModule().then((matilha) => {
        if (cancelled || !layerRef.current) return;
        groupRef.current = matilha(layerRef.current, {
          automatic: false,
          clock: "auto",
          getMessages: () => messagesRef.current,
          positions: (i, w, h, size) =>
            heroPetPositions(layerRef.current ?? layer, i, w, h, size),
          onEvent: (event) => {
            if (event.type === "abriu" && event.pet && event.el) {
              bindPet(event.pet, event.el, true);
            }
            if (
              (event.type === "moveu" || event.type === "redimensionou") &&
              event.el?.dataset.heroItem &&
              layerRef.current
            ) {
              const id = event.el.dataset.heroItem;
              onPetLayoutRef.current(id, {
                ...toLayerPercent(layerRef.current, event.x, event.y, event.size),
                petName: event.name as HeroPetName,
              });
            }
            if (event.type === "fechou" && event.el?.dataset.heroItem) {
              const id = event.el.dataset.heroItem;
              petsRef.current.delete(id);
              onRemoveRef.current(id);
            }
          },
        });
        setReady(true);
      });
    };

    const layer = layerRef.current;
    if (layer) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio > 0)) {
            start();
          }
        },
        { threshold: 0.05 },
      );
      observer.observe(layer);
      resizeObserver = new ResizeObserver(() => start());
      resizeObserver.observe(layer);
      poll = window.setInterval(() => start(), 120);
      window.setTimeout(() => window.clearInterval(poll), 4000);
      start();
    }

    function bindPet(pet: MatilhaPet, el: HTMLElement, fromAuto: boolean) {
      if (el.dataset.heroItem && petsRef.current.has(el.dataset.heroItem)) return;
      const existing = [...petsRef.current.entries()].find(([, value]) => value.el === el);
      if (existing) return;

      const unboundHistory = itemsRef.current.find(
        (item) =>
          isMatilhaShape(item) &&
          !petsRef.current.has(item.id) &&
          (!item.petName || item.petName === pet.name),
      );
      const id = unboundHistory?.id ?? createId("shape");
      el.dataset.heroItem = id;
      el.dataset.matilhaPet = pet.name;
      petsRef.current.set(id, pet);

      const close = el.querySelector<HTMLButtonElement>(".ip-close");
      if (close) {
        close.onclick = (click) => {
          click.preventDefault();
          click.stopPropagation();
          pet.remove();
        };
      }
      const mark = (active: boolean) => {
        interactingRef.current = active;
      };
      el.addEventListener("pointerdown", () => mark(true));
      el.addEventListener("pointerup", () => mark(false));
      el.addEventListener("pointercancel", () => mark(false));

      if (fromAuto && !unboundHistory && layerRef.current) {
        const left = Number.parseFloat(el.style.left) || 0;
        const top = Number.parseFloat(el.style.top) || 0;
        const size = Number.parseFloat(el.style.width) || 180;
        const placed = toLayerPercent(layerRef.current, left, top, size);
        onAutoPetRef.current({
          id,
          kind: "shape",
          shape: "rect",
          color: "#111111",
          petName: pet.name,
          ...placed,
        });
      }
    }

    return () => {
      cancelled = true;
      window.clearInterval(poll);
      observer?.disconnect();
      resizeObserver?.disconnect();
      setReady(false);
      groupRef.current?.destroy();
      groupRef.current = null;
      petsRef.current.clear();
    };
  }, [interactingRef, layerReady, layerRef, requireDepoHeading]);

  useEffect(() => {
    const layer = layerRef.current;
    const group = groupRef.current;
    if (!layer || !group || !ready) return;

    const desired = new Map<string, HeroShape & { sizePct: number }>();
    for (const item of items) {
      if (isMatilhaShape(item)) desired.set(item.id, item);
    }

    for (const [id, pet] of [...petsRef.current]) {
      if (!desired.has(id)) {
        pet.remove(true);
        petsRef.current.delete(id);
      }
    }

    for (const [id, shape] of desired) {
      const box = layerBox(layer, shape);
      const pet = petsRef.current.get(id);
      if (!pet) {
        const opened = group.open({
          x: box.x,
          y: box.y,
          size: box.size,
          clock: "auto",
          name: shape.petName ?? petForShape(shape.shape),
        });
        opened.el.dataset.heroItem = id;
        opened.el.dataset.matilhaPet = opened.name;
        petsRef.current.set(id, opened);
        const close = opened.el.querySelector<HTMLButtonElement>(".ip-close");
        if (close) {
          close.onclick = (click) => {
            click.preventDefault();
            click.stopPropagation();
            opened.remove();
          };
        }
        const mark = (active: boolean) => {
          interactingRef.current = active;
        };
        opened.el.addEventListener("pointerdown", () => mark(true));
        opened.el.addEventListener("pointerup", () => mark(false));
        opened.el.addEventListener("pointercancel", () => mark(false));
      } else {
        pet.moveTo(box.x, box.y);
        pet.resize(box.size);
      }
    }
  }, [boardRef, interactingRef, items, layerRef, ready]);
}
