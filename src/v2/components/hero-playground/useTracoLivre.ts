import { useEffect, useState, useRef, type RefObject } from "react";

export type TracoMessages = {
  youStart: string;
  botPlaying: string;
  yourTurn: string;
  inking: string;
  youWin: string;
  ivyWin: string;
  draw: string;
  copyWin: string;
  copyLose: string;
  copyDraw: string;
  rematch: string;
  backToBoard: string;
  leave: string;
  cursor: string;
  canvas: string;
  score: (you: number, ivy: number) => string;
  cell: (row: number, col: number, mark: string) => string;
  soundHint: string;
};

type TracoHandle = {
  setDrawingEnabled: (next: boolean) => void;
  setMessages: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  canClear: () => boolean;
  undo: () => boolean;
  redo: () => boolean;
  clear: () => boolean;
  leave: () => void;
  destroy: () => void;
};

type UseTracoLivreArgs = {
  layerRef: RefObject<HTMLElement | null>;
  drawingEnabled: boolean;
  messages: TracoMessages;
  soundEnabled: boolean;
  layerReady: boolean;
  onBusyChange: (busy: boolean) => void;
  onHistoryChange: () => void;
};

const TRACO_ASSET = "v=5";

function ensureStylesheet() {
  const id = "ivy-traco-css";
  const href = `/traco/traco.css?${TRACO_ASSET}`;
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
}

function buildLayer(host: HTMLElement) {
  host.classList.add("v2-traco");
  host.replaceChildren();

  const canvas = document.createElement("canvas");
  const status = document.createElement("output");
  status.className = "v2-traco__status";
  status.setAttribute("aria-live", "polite");

  const game = document.createElement("section");
  game.className = "v2-traco__game";
  game.hidden = true;

  const who = document.createElement("div");
  who.className = "v2-traco__who";
  who.setAttribute("aria-live", "polite");

  const art = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  art.setAttribute("class", "v2-traco__art");
  art.setAttribute("viewBox", "0 0 360 360");

  const cells = document.createElement("div");
  cells.className = "v2-traco__cells";

  const cursor = document.createElement("div");
  cursor.className = "v2-traco__cursor";
  cursor.hidden = true;
  cursor.innerHTML =
    '<svg viewBox="0 0 25 29" aria-hidden="true"><path d="M1 1L23 14L13 16L8 27Z"/></svg><span>ivy.dc</span>';

  const result = document.createElement("div");
  result.className = "v2-traco__result";
  result.hidden = true;
  const copy = document.createElement("div");
  copy.className = "v2-traco__copy";
  copy.setAttribute("role", "status");
  const rematch = document.createElement("button");
  rematch.type = "button";
  rematch.dataset.tracoRematch = "";
  const back = document.createElement("button");
  back.type = "button";
  back.dataset.tracoBack = "";
  result.append(rematch, back);
  copy.hidden = true;
  const field = document.createElement("div");
  field.className = "v2-traco__field";
  field.append(art, cells, cursor);

  const score = document.createElement("div");
  score.className = "v2-traco__score";

  game.append(who, field, copy, score, result);

  const leave = document.createElement("button");
  leave.type = "button";
  leave.className = "v2-traco__leave";
  leave.hidden = true;

  game.append(leave);
  host.append(canvas, status, game);
}

/**
 * Mounts the freehand recognizer on the hero drawing layer and tears it down with the page.
 */
export function useTracoLivre({
  layerRef,
  drawingEnabled,
  messages,
  soundEnabled,
  layerReady,
  onBusyChange,
  onHistoryChange,
}: UseTracoLivreArgs) {
  const handleRef = useRef<TracoHandle | null>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const busyRef = useRef(onBusyChange);
  busyRef.current = onBusyChange;
  const drawingRef = useRef(drawingEnabled);
  drawingRef.current = drawingEnabled;
  const historyRef = useRef(onHistoryChange);
  historyRef.current = onHistoryChange;

  // Keep the drawing history after the first activation.
  const [requested, setRequested] = useState(false);
  useEffect(() => {
    if (drawingEnabled) setRequested(true);
  }, [drawingEnabled]);

  useEffect(() => {
    if (!requested) return;
    const host = layerRef.current;
    if (!layerReady || !host) return;
    let cancelled = false;
    ensureStylesheet();
    buildLayer(host);

    const href = `${window.location.origin}/traco/traco.js?${TRACO_ASSET}`;
    void import(/* @vite-ignore */ href).then((mod: { mountTraco: (root: HTMLElement, options: object) => TracoHandle }) => {
      if (cancelled || !layerRef.current) return;
      handleRef.current = mod.mountTraco(layerRef.current, {
        assetBase: `${window.location.origin}/traco/`,
        getMessages: () => messagesRef.current,
        isSoundEnabled: () => soundRef.current,
        onBusyChange: (busy: boolean) => busyRef.current(busy),
        onHistoryChange: () => historyRef.current(),
      });
      handleRef.current.setDrawingEnabled(drawingRef.current);
      handleRef.current.setMessages();
    });

    return () => {
      cancelled = true;
      handleRef.current?.destroy();
      handleRef.current = null;
      host.replaceChildren();
      host.classList.remove("v2-traco", "is-drawing", "is-busy", "is-match");
    };
  }, [layerReady, layerRef, requested]);

  useEffect(() => {
    handleRef.current?.setDrawingEnabled(drawingEnabled);
  }, [drawingEnabled]);

  useEffect(() => {
    handleRef.current?.setMessages();
  }, [messages]);

  return handleRef;
}
