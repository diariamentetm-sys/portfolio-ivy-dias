const clamp = (v, l, h) => Math.max(l, Math.min(v, h));

const DEFAULT_NOTES = {
  Bibi: [
    "Gostei de você. Tem alguma coisa pra comer?",
    "Mais um cafuné e eu te dou a pata.",
    "A gente já pode falar de petisco?",
  ],
  Belinha: [
    "Conheço essa profissional há oito anos. Posso dar referências.",
    "Você faz carinho bem. Vou avisar a matilha.",
    "A gente dá uma voltinha depois?",
  ],
};

const DEFAULT_UI = {
  resize: "Redimensionar",
  close: "Recolher",
  drag: "Arraste para mover",
};

/**
 * @param {HTMLElement} root
 * @param {{
 *   onEvent?: (event: object) => void,
 *   automatic?: boolean,
 *   clock?: string,
 *   positions?: (i: number, w: number, h: number, size: number) => {x:number,y:number,size:number},
 *   getMessages?: () => {
 *     notes?: { Bibi?: string[], Belinha?: string[] },
 *     ui?: Partial<typeof DEFAULT_UI>,
 *     speech?: Record<string, string>,
 *   },
 * }} [opts]
 */
export function matilha(
  root,
  { onEvent = () => {}, automatic = true, clock = "auto", positions, getMessages } = {},
) {
  const pets = new Set();
  const timeouts = [];
  let next = Math.random() < 0.5 ? "Bibi" : "Belinha";
  let z = 1;
  root.classList.add("ivy-pack");
  const W = () => root.clientWidth;
  const H = () => root.clientHeight;

  const bag = () => (typeof getMessages === "function" ? getMessages() : null);
  const ui = () => ({ ...DEFAULT_UI, ...(bag()?.ui ?? {}) });
  const notesFor = (name) => {
    const custom = bag()?.notes?.[name];
    return custom?.length ? custom : DEFAULT_NOTES[name];
  };
  const speechFor = (line) => bag()?.speech?.[line] ?? line;

  function open({
    x = 15,
    y = 65,
    size = 180,
    name = next,
    clock: mode = clock,
    delay = 0,
  } = {}) {
    next = name === "Bibi" ? "Belinha" : "Bibi";
    const labels = ui();
    const el = document.createElement("div");
    el.className = "ivy-pet";
    el.dataset.pet = name;
    el.innerHTML =
      '<iframe scrolling="no" aria-hidden="true" tabindex="-1"></iframe><span class="ip-talk" role="status" hidden></span><button class="ip-name"></button><button class="ip-close">×</button><button class="ip-resize" aria-label="Redimensionar">↘</button><div class="ip-note" role="status" hidden></div>';
    const [frame, talk, label, close, handle, note] = el.children;
    for (const b of el.querySelectorAll("button")) b.type = "button";
    frame.title = label.textContent = name;
    label.title = labels.drag;
    label.style.background = name === "Bibi" ? "#ff99c0" : "#9eead6";
    close.setAttribute("aria-label", `${labels.close} ${name}`);
    handle.setAttribute("aria-label", labels.resize);
    label.setAttribute("aria-expanded", "false");
    label.onclick = () => {
      notePlay();
      const editing = el.classList.toggle("editing");
      label.setAttribute("aria-expanded", editing ? "true" : "false");
    };
    root.append(el);
    let count = 0;
    let start = 0;
    let msgTimer;
    let idleTimer;
    let drag;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const entranceMs = quiet ? 0 : name === "Bibi" ? 4300 : 3400;
    const idleLeaveMs = 10000;
    function scheduleLeave() {
      clearTimeout(idleTimer);
      if (!start) return;
      const untilReady = Math.max(0, entranceMs - (performance.now() - start));
      idleTimer = setTimeout(() => remove(), untilReady + idleLeaveMs);
    }
    function notePlay() {
      if (!start) return;
      scheduleLeave();
    }
    function raise() {
      el.style.zIndex = ++z;
    }
    function layout() {
      size = Math.round(clamp(size, 120, Math.min(330, W() - 40, (H() - 124) / 1.25)));
      x = clamp(x, 16, W() - size - 22);
      y = clamp(y, 62, H() - size * 1.25 - 46);
      Object.assign(el.style, {
        left: `${x}px`,
        top: `${y}px`,
        width: `${size}px`,
        height: `${size}px`,
      });
      for (const bubble of [talk, note]) {
        const width = Math.min(192, W() - 24);
        bubble.style.width = `${width}px`;
        bubble.style.left = `${clamp(x + (size - width) / 2, 8, W() - width - 8) - x}px`;
        const above = y >= 122 && (bubble === talk || y + 1.25 * size + 106 > H());
        bubble.style.top = above ? "auto" : "calc(125% + 10px)";
        bubble.style.bottom = above ? "calc(100% + 26px)" : "auto";
      }
    }
    raise();
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(root);
    function emit(type) {
      onEvent({
        type,
        name,
        x,
        y,
        size,
        el,
        pet: api,
        elapsedMs: start ? Math.round(performance.now() - start) : 0,
      });
    }
    function load() {
      const u = new URL(name === "Bibi" ? "index.html" : "belinha.html", import.meta.url);
      u.search = new URLSearchParams({ board: "1", clock: mode, v: "4" });
      frame.src = u.href;
    }
    const timer = setTimeout(() => {
      load();
      start = performance.now();
      emit("apareceu");
      scheduleLeave();
    }, delay);
    function say(line) {
      if (!line) return;
      clearTimeout(msgTimer);
      note.hidden = true;
      talk.textContent = line;
      talk.hidden = false;
      msgTimer = setTimeout(() => {
        talk.hidden = true;
      }, 3200);
    }
    function message(e) {
      if (!start || e.origin !== location.origin || e.source !== frame.contentWindow) return;
      if (e.data?.type === "ivy:speech") {
        say(speechFor(String(e.data.line || "").slice(0, 100)));
        return;
      }
      if (e.data !== "ivy:pet") return;
      notePlay();
      raise();
      emit("carinho");
      if (++count % 3 === 0) {
        const lines = notesFor(name);
        note.textContent = lines[(count / 3 - 1) % lines.length];
        clearTimeout(msgTimer);
        talk.hidden = true;
        note.hidden = false;
        msgTimer = setTimeout(() => {
          note.hidden = true;
        }, 4700);
        emit("recado");
      }
    }
    window.addEventListener("message", message);
    for (const b of [label, handle]) {
      function change(dx, dy) {
        if (b === label) {
          x += dx;
          y += dy;
        } else size += Math.abs(dx) > Math.abs(dy) ? dx : dy;
        layout();
      }
      b.onpointerdown = (e) => {
        e.stopPropagation();
        notePlay();
        raise();
        b.setPointerCapture(e.pointerId);
        drag = { x: e.clientX, y: e.clientY, k: W() / root.getBoundingClientRect().width };
      };
      b.onpointermove = (e) => {
        if (!drag || !b.hasPointerCapture(e.pointerId)) return;
        notePlay();
        change((e.clientX - drag.x) * drag.k, (e.clientY - drag.y) * drag.k);
        drag.x = e.clientX;
        drag.y = e.clientY;
      };
      b.onlostpointercapture = () => {
        drag = null;
        emit(b === label ? "moveu" : "redimensionou");
      };
      b.onkeydown = (e) => {
        if (!e.key.startsWith("Arrow")) return;
        e.preventDefault();
        notePlay();
        change(
          { ArrowLeft: -10, ArrowRight: 10 }[e.key] || 0,
          { ArrowUp: -10, ArrowDown: 10 }[e.key] || 0,
        );
      };
      b.onkeyup = (e) => {
        if (!e.key.startsWith("Arrow")) return;
        emit(b === label ? "moveu" : "redimensionou");
      };
    }
    el.onpointerdown = (e) => {
      e.stopPropagation();
      notePlay();
      raise();
    };
    function track(e) {
      if (!start || e.isPrimary === false) return;
      const r = el.getBoundingClientRect();
      const u = (e.clientX - r.left) / r.width;
      const v = (e.clientY - r.top) / r.width;
      const inside =
        e.target === el &&
        u >= 0 &&
        u <= 1 &&
        v >= 0 &&
        v <= 1 &&
        (name === "Bibi" || Math.hypot(u - 0.5, v - 0.5) < 0.51);
      const action =
        e.type === "pointerup" || e.type === "pointercancel"
          ? "release"
          : inside
            ? e.type === "pointerdown"
              ? "press"
              : "stroke"
            : "look";
      if (inside) notePlay();
      frame.contentWindow?.postMessage(
        { type: "ivy:track", u, v, action, kind: e.pointerType },
        location.origin,
      );
    }
    const events = ["pointermove", "pointerdown", "pointerup", "pointercancel"];
    for (const type of events) window.addEventListener(type, track, true);
    const moveName = label.onkeydown;
    label.onkeydown = (e) => {
      if (e.key === "Escape") {
        el.classList.remove("editing");
        label.setAttribute("aria-expanded", "false");
        return;
      }
      if (e.key === "Delete") {
        remove();
        return;
      }
      moveName?.(e);
    };
    note.onclick = () => {
      note.hidden = true;
      notePlay();
    };
    function remove(immediate = false) {
      if (!pets.delete(api)) return;
      for (const type of events) window.removeEventListener(type, track, true);
      clearTimeout(timer);
      clearTimeout(msgTimer);
      clearTimeout(idleTimer);
      observer.disconnect();
      window.removeEventListener("message", message);
      if (immediate || quiet) el.remove();
      else {
        talk.hidden = true;
        note.hidden = true;
        el.classList.add("ip-retreat");
        frame.contentWindow?.postMessage({ type: "ivy:leave" }, location.origin);
        const retreatMs = 1850;
        const shrinkMs = 520;
        setTimeout(() => {
          el.classList.add("ip-exit");
          setTimeout(() => el.remove(), shrinkMs);
        }, retreatMs);
      }
      if (!immediate) emit("fechou");
    }
    function moveTo(nx, ny) {
      x = nx;
      y = ny;
      layout();
    }
    function resize(ns) {
      size = ns;
      layout();
    }
    const api = {
      name,
      el,
      remove,
      moveTo,
      resize,
      setClock(v) {
        mode = v;
        if (start) load();
      },
    };
    close.onclick = () => remove();
    pets.add(api);
    emit("abriu");
    return api;
  }

  function show(i) {
    if (!W() || !H()) {
      timeouts.push(setTimeout(() => show(i), 250));
      return;
    }
    const size = Math.min(210, Math.max(120, (W() - 70) / 2), H() * 0.34);
    open(
      positions?.(i, W(), H(), size) ?? {
        x: i ? W() - size - 24 : 24,
        y: Math.max(66, (H() - size * 1.25 - 100) / 2),
        size,
      },
    );
  }
  if (automatic) [1500, 3300].forEach((ms, i) => timeouts.push(setTimeout(() => show(i), ms)));
  return {
    open,
    clock(v) {
      clock = v;
      for (const p of pets) p.setClock(v);
    },
    destroy() {
      timeouts.forEach(clearTimeout);
      for (const p of pets) p.remove(true);
      root.classList.remove("ivy-pack");
    },
  };
}
