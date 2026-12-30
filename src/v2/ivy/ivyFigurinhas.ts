import { playWish } from "./wish";
import { playKanban } from "./kanban";
export type IvyFigurinhaId = "polegar" | "fogo" | "luz" | "alvo" | "check" | "star";

export type IvyFigurinhasFx = {
  play: (id: IvyFigurinhaId, trigger?: Element | null) => boolean | void;
  prepare: () => void;
  stop: () => void;
};

type FigurinhasFactory = (options: {
  hero: HTMLElement;
  notas: () => NodeListOf<Element> | Element[];
}) => IvyFigurinhasFx;

declare global {
  interface Window {
    criarFigurinhas?: FigurinhasFactory;
  }
}

export const FIGURINHA_BY_EMOJI: Partial<Record<string, IvyFigurinhaId>> = {
  "⭐": "star",
  "✅": "check",
  "👍": "polegar",
  "🔥": "fogo",
  "💡": "luz",
  "🎯": "alvo",
};

const SCRIPT_SRC = "/figurinhas/v3/efeitos.js?v=discoteca-sync-9s";
const MEDIA_ROOT = "/figurinhas/v3/media/";
const WARM_FILES = ["bracos.png", "fx.png", "extintor.png", "pista.jpg"] as const;
let scriptPromise: Promise<void> | null = null;

function scriptIsCurrent(script: HTMLScriptElement | null) {
  return Boolean(script?.src.endsWith(SCRIPT_SRC));
}

export function warmFigurinhasMedia() {
  for (const file of WARM_FILES) {
    const image = new Image();
    image.src = `${MEDIA_ROOT}${file}`;
  }
}

export function loadFigurinhasScript() {
  const existing = document.querySelector<HTMLScriptElement>(
    `script[data-ivy-figurinhas="true"]`,
  );
  if (window.criarFigurinhas && scriptIsCurrent(existing)) {
    return Promise.resolve();
  }
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const stale = document.querySelector<HTMLScriptElement>(
      `script[data-ivy-figurinhas="true"]`,
    );
    if (stale && !scriptIsCurrent(stale)) {
      stale.remove();
      window.criarFigurinhas = undefined;
    } else if (stale && scriptIsCurrent(stale)) {
      stale.addEventListener("load", () => resolve(), { once: true });
      stale.addEventListener("error", () => reject(new Error("figurinhas")), {
        once: true,
      });
      if (window.criarFigurinhas) resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.dataset.ivyFigurinhas = "true";
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      reject(new Error("figurinhas"));
    };
    document.head.append(script);
  });

  return scriptPromise;
}

export function createHomeFigurinhas(hero: HTMLElement): IvyFigurinhasFx | null {
  if (!window.criarFigurinhas) return null;
  const fx = window.criarFigurinhas({
    hero,
    notas: () =>
      [...hero.querySelectorAll<HTMLImageElement>(".ivy-home__paper img, img.preview-v2__paper")].filter(
        (image) => Boolean(image.currentSrc || image.src),
      ),
  });
  let cancel: (()=>void) | undefined;
  function stop(){
    cancel?.();
    cancel = undefined;
    fx.stop();
  }
  return {
    prepare: () => fx.prepare(),
    stop,
    play(id, trigger) {
      cancel?.();
      cancel = undefined;
      if (id !== "check" && id !== "star") return fx.play(id, trigger);
      fx.stop();
      const en = /^\/en(?:\/|$)/.test(location.pathname);
      cancel = id === "star" ? playWish(hero,en,trigger) : playKanban(hero,en);
      return true;
    }
  };
}
