const tau = 2 * Math.PI;
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};

const DEFAULT_MESSAGES = {
  youStart: "Você começa! Escolha uma casa.",
  botPlaying: "ivy.dc está jogando…",
  yourTurn: "Sua vez! Toque em uma casa livre.",
  inking: "Sua vez",
  youWin: "Você ganhou!",
  ivyWin: "Ponto pra ivy.dc!",
  draw: "Deu velha!",
  copyWin: "Tá. Mas quero ver você facilitar um workshop com 30 stakeholders.",
  copyLose: "Vou colocar essa vitória no portfólio.",
  copyDraw: "Acho que a gente vai precisar de mais uma rodada de alinhamento.",
  rematch: "Revanche",
  backToBoard: "Voltar ao board",
  leave: "Sair do jogo",
  cursor: "ivy.dc",
  canvas: "Desenhe com o mouse ou o dedo",
  score: (you, ivy) => `Você  ${you}  ×  ${ivy}  ivy.dc`,
  cell: (row, col, mark) => `Linha ${row}, coluna ${col}, ${mark || "vazia"}`,
  soundHint: "Toque para ativar o som",
};

/**
 * Mount the freehand recognizer on a hero drawing layer.
 * Points stay in the layer's local CSS pixels, including CSS zoom/pan.
 */
export function mountTraco(root, options = {}) {
  const canvas = root.querySelector("canvas");
  const g = canvas.getContext("2d");
  const statusEl = root.querySelector(".v2-traco__status");
  const board = root.querySelector(".v2-traco__game");
  const art = root.querySelector(".v2-traco__art");
  const cellsHost = root.querySelector(".v2-traco__cells");
  const cursor = root.querySelector(".v2-traco__cursor");
  const who = root.querySelector(".v2-traco__who");
  const result = root.querySelector(".v2-traco__result");
  const copy = root.querySelector(".v2-traco__copy");
  const rematch = root.querySelector("[data-traco-rematch]");
  const back = root.querySelector("[data-traco-back]");
  const leaveBtn = root.querySelector(".v2-traco__leave");
  const scoreEl = root.querySelector(".v2-traco__score");

  const assetBase = options.assetBase || new URL("./", import.meta.url);
  const getMessages = () => ({ ...DEFAULT_MESSAGES, ...(options.getMessages?.() || {}) });
  const soundAllowed = () => options.isSoundEnabled?.() !== false;
  const notifyBusy = () => {
    const busy = !destroyed && Boolean(playing || instrument || effects.length);
    host.toggleAttribute("data-traco-active", busy);
    root.classList.toggle("is-busy", busy);
    root.classList.toggle("is-match", playing);
    options.onBusyChange?.(busy);
  };

  let messages = getMessages();
  let w = 0;
  let h = 0;
  const cobalt = !!root.closest(".ivy-home, .preview-v2");
  const ink = cobalt ? "#fff" : "#21201f";
  let width = 3;
  let live = [];
  let active = null;
  let last = 0;
  let instrument = null;
  let saved = null;
  let raf = 0;
  let pen = null;
  let drawingEnabled = false;
  let destroyed = false;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const undoStack = [];
  const redoStack = [];

  function status(text) {
    if (statusEl) statusEl.textContent = text || "";
  }

  function layerPoint(event) {
    const rect = root.getBoundingClientRect();
    const sx = w / Math.max(rect.width, 1);
    const sy = h / Math.max(rect.height, 1);
    return {
      x: (event.clientX - rect.left) * sx,
      y: (event.clientY - rect.top) * sy,
    };
  }

  function resize() {
    const nextW = Math.max(1, root.clientWidth);
    const nextH = Math.max(1, root.clientHeight);
    if (nextW === w && nextH === h && canvas.width) return;
    w = nextW;
    h = nextH;
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * d;
    canvas.height = h * d;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.lineCap = g.lineJoin = "round";
    wake();
  }

  function wake() {
    if (!raf && !destroyed) raf = requestAnimationFrame(frame);
  }

  const outline =
    "M 335 -26 Q 348 -24 347 -12 L 345 20 Q 345 28 334 27 L 268 19 L 253 14 L -43 23 C -52 88 -91 111 -132 97 C -188 75 -196 122 -256 124 C -381 131 -388 -130 -254 -126 C -199 -125 -185 -80 -132 -98 C -79 -116 -53 -83 -43 -23 L 253 -14 L 268 -19 Z";
  const guide = document.createElementNS("http://www.w3.org/2000/svg", "path");
  guide.setAttribute("d", outline);
  const N = 720;
  const total = guide.getTotalLength();
  const target = Array.from({ length: N + 1 }, (_, i) => guide.getPointAtLength((total * i) / N));
  const pitches = [82.407, 123.471, 164.814, 196, 246.942, 329.628];
  let ac;
  let enabled = true;
  let drag = false;
  let prev;
  let notes = [];
  const hits = Array(6).fill(-1e5);
  let previousHit = 0;
  let master;
  let pending;
  let unlocked = false;
  const bank = pitches.map((_, i) => {
    const url = new URL(`sons/${i}.wav`, assetBase);
    return { url, player: null };
  });

  function unlock() {
    if (!enabled || !soundAllowed()) return;
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch {
      /* Safari audio session is optional. */
    }
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain();
        master.gain.value = 0.56;
        const comp = ac.createDynamicsCompressor();
        master.connect(comp);
        comp.connect(ac.destination);
        for (const item of bank) {
          fetch(item.url)
            .then((response) => response.arrayBuffer())
            .then((buf) => ac.decodeAudioData(buf, (decoded) => {
              item.buffer = decoded;
            }, () => {}))
            .catch(() => {});
        }
      }
      if (!unlocked || ac.state !== "running") {
        const empty = ac.createBufferSource();
        empty.buffer = ac.createBuffer(1, 1, ac.sampleRate);
        empty.connect(ac.destination);
        empty.start();
        ac.resume()
          .then(() => {
            if (ac.state === "running") {
              unlocked = true;
              status("");
            }
          })
          .catch(() => status(messages.soundHint));
      }
    } catch {
      status(messages.soundHint);
    }
  }

  function sound(freq) {
    if (!enabled || !soundAllowed()) return;
    const item = bank[pitches.indexOf(freq)];
    if (!item) return;
    if (ac?.state === "running" && item.buffer) {
      const src = ac.createBufferSource();
      src.buffer = item.buffer;
      src.connect(master);
      src.start();
      pending = null;
      return;
    }
    const player = (item.player ??= new Audio(item.url.href));
    player.currentTime = 0;
    pending = { f: freq, t: performance.now() };
    player.play().then(() => {
      pending = null;
      status("");
    }).catch(() => {
      if (ac?.state !== "running") status(messages.soundHint);
    });
  }

  function activate() {
    if (!enabled || !soundAllowed()) return;
    unlock();
    if (pending && performance.now() - pending.t < 900) {
      const player = bank[pitches.indexOf(pending.f)]?.player;
      if (player?.paused) sound(pending.f);
    }
  }

  function pluck(i, t) {
    if (t - hits[i] < 75) return;
    hits[i] = t;
    previousHit = t;
    sound(pitches[i]);
    if (!motion.matches) {
      notes.push({
        i,
        t,
        dx: Math.random() * 100 - 50,
        color: cobalt ? ["#fff", "#d6fa19", "#d5c9ff"][i % 3] : ["#e7317b", "#141414", "#375fea", "#009979"][i % 4],
      });
    }
    wake();
  }

  function layout() {
    const b = instrument;
    const scale = Math.min((w - 30) / 720, (h - 115) / 390, b.size);
    const pad = Math.min(w / 2, 360 * scale + 12);
    const py = Math.min((h - 72) / 2, 182 * scale + 8);
    return {
      scale,
      x: Math.max(pad, Math.min(w - pad, b.x)),
      y: Math.max(py + Math.min(80, h * 0.16), Math.min(h - 42 - py, b.y)),
      a: b.a,
    };
  }

  function make(lines, t) {
    let pts = [];
    let L = 0;
    let sx = 0;
    let sy = 0;
    for (const line of lines) {
      for (const p of line.p) {
        const q = pts.at(-1) || p;
        L += Math.hypot(p.x - q.x, p.y - q.y);
        pts.push({ ...p, d: L, color: line.ink, width: line.width });
        sx += p.x;
        sy += p.y;
      }
    }
    const a = pts[0];
    const z = pts.at(-1);
    let j = 0;
    const src = target.map((_, i) => {
      const s = (L * i) / N;
      while (j < pts.length - 2 && pts[j + 1].d < s) j += 1;
      const p = pts[j];
      const q = pts[j + 1] || p;
      const m = (s - p.d) / (q.d - p.d || 1);
      return { ...p, x: p.x + (q.x - p.x) * m, y: p.y + (q.y - p.y) * m };
    });
    const angle = Math.atan2((z.y - a.y) * Math.sign(z.x - a.x), Math.abs(z.x - a.x));
    instrument = {
      t,
      x: sx / pts.length,
      y: sy / pts.length,
      a: -0.164 + 0.071 * Math.sin(angle),
      size: Math.min(1.34, 0.83 + L / 2100),
      src,
      chord: 0,
    };
    notifyBusy();
  }

  function local(event) {
    const point = layerPoint(event);
    const { x, y, a, scale } = layout();
    const dx = (point.x - x) / scale;
    const dy = (point.y - y) / scale;
    return {
      x: dx * Math.cos(a) + dy * Math.sin(a),
      y: -dx * Math.sin(a) + dy * Math.cos(a),
    };
  }

  function touch(event, first = false) {
    const p = local(event);
    const v = p.y / (11.7 - 0.014 * p.x);
    if (p.x >= -260 && p.x <= 258) {
      const i = Math.round(v + 2.5);
      const time = performance.now();
      if ((first || prev == null) && i >= 0 && i < 6) pluck(i, time);
      if (prev != null) {
        for (let k = 0; k < 6; k += 1) {
          const j = v > prev ? k : 5 - k;
          const r = j - 2.5;
          if ((prev < r && v >= r) || (prev > r && v <= r)) pluck(j, time);
        }
      }
    }
    prev = p.x >= -260 && p.x <= 258 ? v : null;
  }

  function snapshot() {
    return {
      live: live.map((line) => ({
        ink: line.ink,
        width: line.width,
        p: line.p.map((point) => ({ ...point })),
      })),
      saved: saved
        ? saved.map((line) => ({
            ink: line.ink,
            width: line.width,
            p: line.p.map((point) => ({ ...point })),
          }))
        : null,
      hadResult: Boolean(instrument || effects.length || playing),
    };
  }

  function restore(state) {
    effects = [];
    clearTimeout(idleTimer);
    instrument = null;
    live = state.live.map((line) => ({
      ink: line.ink,
      width: line.width,
      p: line.p.map((point) => ({ ...point })),
    }));
    saved = state.saved;
    active = null;
    drag = false;
    notes = [];
    prev = null;
    if (playing) leaveGame(false);
    if (live.length) {
      last = performance.now();
      plan();
    }
    notifyBusy();
    options.onHistoryChange?.();
    wake();
  }

  function pushUndo() {
    undoStack.push(snapshot());
    redoStack.length = 0;
  }

  function resetBoard() {
    effects = [];
    clearTimeout(idleTimer);
    instrument = null;
    live = [];
    active = null;
    drag = false;
    notes = [];
    prev = null;
    if (playing) leaveGame(false);
    notifyBusy();
    options.onHistoryChange?.();
    wake();
  }

  function add(event) {
    const p = active.p;
    const a = p.at(-1);
    const point = layerPoint(event);
    if (!a || Math.hypot(point.x - a.x, point.y - a.y) > 1.3) p.push(point);
  }

  function stroke(c, d, ...p) {
    g.strokeStyle = c;
    g.lineWidth = d;
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.stroke();
  }

  function circle(x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
  }

  let idleTimer;
  function unwind(b, progress, scale) {
    const pulled = N * progress;
    let old;
    for (let i = 0; i <= N; i += 1) {
      const p = b.src[i];
      const idx = i - pulled;
      let px;
      let py;
      if (idx >= 0) {
        const j = Math.floor(idx);
        const f = idx - j;
        const a = target[j];
        const z = target[Math.min(j + 1, N)];
        px = a.x + (z.x - a.x) * f;
        py = a.y + (z.y - a.y) * f;
      } else {
        const d = (-idx * total) / N;
        px = 335 + d - 60 * Math.sin(d / 38) * smooth(d / 85) * (1 - smooth((d - 215) / 90));
        py = -26 + 42 * Math.sin(d / 41) * smooth(d / 80) * (1 - smooth((d - 285) / 140));
      }
      if (!old || p.color !== old.color || p.width !== old.width) {
        if (old) g.stroke();
        g.beginPath();
        g.strokeStyle = ink;
        g.lineWidth = p.width / scale;
        g.moveTo(px, py);
      } else g.lineTo(px, py);
      old = p;
    }
    g.stroke();
  }

  function guitar(now) {
    const b = instrument;
    const t = motion.matches ? now - b.t + 1480 : now - b.t;
    const { x, y, a, scale } = layout();
    const life = motion.matches ? 2600 : 5800;
    const exitDur = motion.matches ? 320 : 1740;
    const elapsed = now - b.t;
    const exit = !drag ? Math.max(0, elapsed - (life - exitDur)) : 0;
    const fade = 1 - smooth(exit / 320);
    if (elapsed >= life) {
      resetBoard();
      return;
    }
    const age = now - previousHit;
    const rock = motion.matches ? 0 : 0.025 * Math.sin(age * 0.017) * Math.exp(-age / 450);
    g.save();
    g.translate(x, y);
    g.rotate(a + rock);
    g.scale(scale, scale);
    if (exit > 320 && !motion.matches) {
      b.exiting = true;
      const u = (exit - 320) / 1420;
      unwind(b, (0.25 * u + 0.75 * u * u) * (1 + (w - x) / (scale * total)), scale);
      g.restore();
      wake();
      return;
    }
    const outlineInk = ink;
    g.globalAlpha = motion.matches ? fade : 1;
    let old;
    for (let i = 0; i <= N; i += 1) {
      const p = b.src[i];
      const q = target[i];
      const f = smooth((t - (195 * i) / N) / 920);
      const dx = (p.x - x) / scale;
      const dy = (p.y - y) / scale;
      const u = dx * Math.cos(a) + dy * Math.sin(a);
      const v = -dx * Math.sin(a) + dy * Math.cos(a);
      const px = u + (q.x - u) * f + Math.sin(f * Math.PI) * v * 0.14;
      const py = v + (q.y - v) * f - Math.sin(f * Math.PI) * u * 0.14;
      if (!old || p.color !== old.color || p.width !== old.width) {
        if (old) g.stroke();
        g.beginPath();
        g.strokeStyle =
          t >= 1080
            ? outlineInk
            : `color-mix(in srgb, ${p.color} ${100 * (1 - smooth((t - 250) / 830))}%, ${outlineInk})`;
        g.lineWidth = p.width / scale;
        g.moveTo(px, py);
      } else g.lineTo(px, py);
      old = p;
    }
    g.stroke();
    g.save();
    g.globalAlpha = fade * smooth((t - 960) / 320);
    for (const r of [49, 43]) {
      g.beginPath();
      g.arc(-139, 0, r, 0, tau);
      g.strokeStyle = outlineInk;
      g.lineWidth = 2;
      g.stroke();
    }
    stroke(outlineInk, 15, -250, -47, -250, 47);
    stroke(outlineInk, 2.4, -44, -22, -44, 22);
    stroke(outlineInk, 3, 251, -14, 251, 14);
    for (let i = 0; i < 13; i += 1) {
      const u = 251 - 539 * (1 - 2 ** (-i / 12));
      const v = 14 + (251 - u) * 0.029;
      stroke(outlineInk, 1.45, u, -v, u, v);
      if ([3, 5, 7, 9, 12].includes(i)) circle(u + 10, 0, 3, outlineInk);
    }
    for (let i = 0; i < 6; i += 1) {
      const s = i < 3 ? -1 : 1;
      const tx = 282 + 20 * (i < 3 ? i : 5 - i);
      stroke(outlineInk, 3, tx, s * 19, tx, s * 33);
      circle(tx, s * 33, 5.6, outlineInk);
      circle(tx, s * 11, 4, outlineInk);
    }
    g.restore();
    for (let i = 0; i < 6; i += 1) {
      const dt = now - hits[i];
      const j = i - 2.5;
      const y0 = j * 15.2;
      const y1 = j * 8.18;
      const amp = motion.matches ? 0 : Math.sin(dt * 0.105) * 10 * Math.exp(-dt / 240);
      const c = dt < 290 ? (cobalt ? "#d6fa19" : "#f33479") : outlineInk;
      g.save();
      g.globalAlpha = fade * smooth((t - 1080 - i * 43) / 180);
      g.beginPath();
      g.rect(-270, -80, 620 * smooth((t - 1080 - i * 43) / 240), 160);
      g.clip();
      for (const [color, d] of [
        [cobalt ? "#0728eb" : "#fffdf3", 3.3],
        [c, 2.1 - 0.18 * i],
      ]) {
        g.strokeStyle = color;
        g.lineWidth = d;
        g.beginPath();
        g.moveTo(-250, y0);
        g.quadraticCurveTo(-78, j * 12.8 + amp * 2, 251, y1);
        g.lineTo(282 + 20 * (i < 3 ? i : 5 - i), i < 3 ? -11 : 11);
        g.stroke();
      }
      circle(-250, y0, 2.9, "white");
      g.restore();
    }
    g.restore();
    if (t > 1610 + b.chord * 83 && b.chord < 6) pluck(b.chord++, now);
    notes = notes.filter((n) => now - n.t < 1250);
    for (const n of notes) {
      const f = (now - n.t) / 1250;
      g.save();
      g.translate(x - 132 * scale + n.dx + 24 * Math.sin(f * 5 + n.i), y - 38 * scale - (105 + 12 * n.i) * f);
      g.rotate(0.25 * Math.sin(f * 6 + n.i));
      g.globalAlpha = Math.min(1, (1 - f) * 3) * smooth(f * 12);
      g.scale(0.75 + 0.4 * scale, 0.75 + 0.4 * scale);
      g.fillStyle = n.color;
      g.beginPath();
      g.ellipse(0, 0, 6, 4, -0.4, 0, tau);
      g.fill();
      stroke(n.color, 2.6, 5, -1, 5, -22, 13, -17);
      g.restore();
    }
    clearTimeout(idleTimer);
    if (b.chord < 6 || notes.length || age < 1500 || exit > 0) wake();
    else if (!drag) idleTimer = setTimeout(wake, Math.max(1, life - exitDur - elapsed));
  }

  let playing = false;
  let effects = [];
  let delay = 1500;
  let pattern = null;

  const game = (() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const smoothStep = (u) => {
      u = Math.min(1, Math.max(0, u));
      return u * u * (3 - 2 * u);
    };
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const combos = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    let grid = [];
    let slots = [];
    let phase;
    let run = 0;
    let first = "X";
    const wins = { X: 0, O: 0 };
    let at = [402, 15];
    const cells = Array.from({ length: 9 }, (_, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.onclick = () => human(i);
      cellsHost.append(btn);
      return btn;
    });

    function state(key, msg) {
      phase = key;
      who.textContent = msg;
      cells.forEach((btn, i) => {
        btn.disabled = key !== "user" || Boolean(slots[i]);
        btn.setAttribute(
          "aria-label",
          messages.cell(1 + Math.floor(i / 3), 1 + (i % 3), slots[i]),
        );
      });
    }

    function recognize(lines) {
      const groups = [[], []];
      for (const p of lines) {
        const a = p[0];
        const b = p.at(-1);
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const axis = Math.abs(dx) > Math.abs(dy) ? 0 : 1;
        if (Math.min(Math.abs(dx), Math.abs(dy)) > 0.76 * Math.max(Math.abs(dx), Math.abs(dy))) continue;
        const q = a[axis] > b[axis] ? [...p].reverse() : p;
        groups[axis].push({
          q,
          axis,
          mid: (a[1 - axis] + b[1 - axis]) / 2,
          lo: q[0][axis],
          hi: q.at(-1)[axis],
        });
      }
      const [rows, cols] = groups.map((group) => group.slice(-2).sort((a, b) => a.mid - b.mid));
      if (rows.length !== 2 || cols.length !== 2) return;
      for (const [a, b] of [
        [rows, cols],
        [cols, rows],
      ]) {
        if (a[1].mid - a[0].mid < 12) return;
        for (const line of a) {
          if (b.some((r) => r.mid < line.lo - 0.23 * (line.hi - line.lo) || r.mid > line.hi + 0.23 * (line.hi - line.lo))) {
            return;
          }
        }
      }
      return [...cols, ...rows];
    }

    function tween(ms, fn, token = run) {
      return new Promise((resolve) => {
        const startAt = performance.now();
        function tick(t) {
          if (token !== run || destroyed) return resolve(false);
          const f = ms === 0 ? 1 : Math.min(1, Math.max(0, (t - startAt) / ms));
          fn(f);
          if (f === 1) resolve(true);
          else requestAnimationFrame(tick);
        }
        tick(startAt);
      });
    }

    function path(d, color = ink, lineWidth = 4) {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      p.setAttribute("stroke", color);
      p.setAttribute("stroke-width", lineWidth);
      art.append(p);
      return p;
    }

    function boardBox() {
      const box = cellsHost.getBoundingClientRect();
      const rect = root.getBoundingClientRect();
      const sx = w / Math.max(rect.width, 1);
      const sy = h / Math.max(rect.height, 1);
      return {
        left: (box.left - rect.left) * sx,
        top: (box.top - rect.top) * sy,
        width: box.width * sx,
      };
    }

    async function start(nextPattern) {
      const token = ++run;
      state("forming", "");
      if (statusEl) statusEl.hidden = true;
      if (!(await tween(80, () => {}, token))) return;
      board.hidden = false;
      canvas.hidden = true;
      leaveBtn.hidden = false;
      const box = boardBox();
      const k = 360 / Math.max(box.width, 1);
      grid = nextPattern.map(({ q, axis, lo, hi }, i) => {
        const a = q[0];
        const b = q.at(-1);
        const p = path("");
        const points = q.map(([x, y], j) => {
          const f = j / (q.length - 1);
          const v = axis ? y : x;
          const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
          const residual = (axis ? x : y) - (a[1 - axis] * (1 - t) + b[1 - axis] * t);
          const cross =
            120 * (1 + (i % 2)) +
            Math.tanh((residual * 3) / (hi - lo)) * 11 +
            4 * Math.sin(t * 5 + i) +
            (i % 2 ? 1 : -1) * 6 * (f - 0.5);
          const along = t * 350 + 5;
          return [(x - box.left) * k, (y - box.top) * k, axis ? cross : along, axis ? along : cross];
        });
        return { p, points };
      });
      if (
        !(await tween(reduce.matches ? 0 : 610, (f) => {
          const a = smoothStep(f);
          for (const { p, points } of grid) {
            p.setAttribute(
              "d",
              `M${points.map(([x, y, u, v]) => [x + (u - x) * a, y + (v - y) * a].join(" ")).join("L")}`,
            );
          }
        }, token))
      ) {
        return;
      }
      round();
    }

    function resultOf(slotsNow) {
      const win = combos.find((c) => slotsNow[c[0]] && c.every((i) => slotsNow[i] === slotsNow[c[0]]));
      return win ? { winner: slotsNow[win[0]], win } : slotsNow.every(Boolean) ? { winner: "draw" } : null;
    }

    function choose(slotsNow) {
      const free = slotsNow.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      for (const s of ["X", "O"]) {
        const choices = free.filter((i) => {
          const next = slotsNow.slice();
          next[i] = s;
          return resultOf(next)?.winner === s;
        });
        if (choices.length && (s === "X" || Math.random() < 0.78)) return pick(choices);
      }
      if (!slotsNow[4] && Math.random() < 0.47) return 4;
      return pick(free);
    }

    const center = (i) => [60 + 120 * (i % 3), 60 + 120 * Math.floor(i / 3)];

    function pointer(x, y) {
      at = [x, y];
      cursor.style.left = `${x / 3.6}%`;
      cursor.style.top = `${y / 3.6}%`;
      cursor.querySelector("span").style.left = x > 268 ? "-52px" : "15px";
    }

    function glide(to, ms) {
      const [x, y] = at;
      return tween(reduce.matches ? 0 : ms, (f) => {
        const a = smoothStep(f);
        const bend = Math.sin(a * Math.PI);
        pointer(x + (to[0] - x) * a - 14 * bend, y + (to[1] - y) * a + 21 * bend);
      });
    }

    async function trace(d, color, lineWidth, ms, follow = false) {
      const p = path(d, color, lineWidth);
      const length = p.getTotalLength();
      p.setAttribute("stroke-dasharray", `${length} ${length}`);
      return tween(reduce.matches ? 0 : ms, (f) => {
        const u = smoothStep(f);
        p.setAttribute("stroke-dashoffset", String(length * (1 - u)));
        if (follow) {
          const point = p.getPointAtLength(length * u);
          pointer(point.x, point.y);
        }
      });
    }

    function paintScore() {
      if (scoreEl) scoreEl.textContent = messages.score(wins.O, wins.X);
    }

    function round() {
      run += 1;
      slots = Array(9).fill("");
      result.hidden = true;
      copy.hidden = true;
      leaveBtn.hidden = false;
      cursor.hidden = true;
      art.replaceChildren(...grid.map((line) => line.p));
      at = [354, 10];
      pointer(...at);
      paintScore();
      if (first === "X") bot();
      else state("user", messages.youStart);
    }

    async function bot() {
      const token = run;
      const i = choose(slots);
      const [x, y] = center(i);
      state("bot", messages.botPlaying);
      if (!(await tween(reduce.matches ? 200 : 410, () => {}, token))) return;
      cursor.hidden = false;
      if (slots.some(Boolean) && !reduce.matches && Math.random() < 0.42) {
        const other = slots.findIndex((v, j) => !v && j !== i);
        if (other >= 0 && !(await glide(center(other), 330))) return;
      }
      if (!(await glide([x + 17, y - 13], 450))) return;
      if (!(await glide([x - 33, y - 32], 275))) return;
      const cross = cobalt ? "#d6fa19" : "#eb3174";
      if (!(await trace(`M${x - 33} ${y - 32}q32 26 65 66`, cross, 6, 265, true))) return;
      if (!(await glide([x + 32, y - 34], 165))) return;
      if (!(await trace(`M${x + 32} ${y - 34}q-29 36 -65 68`, cross, 6, 250, true))) return;
      slots[i] = "X";
      if (!(await glide([355, 22], 340))) return;
      cursor.hidden = true;
      if (!resultOf(slots)) state("user", messages.yourTurn);
      else finish();
    }

    async function human(i) {
      if (phase !== "user" || slots[i]) return;
      slots[i] = "O";
      state("inking", messages.inking);
      const [x, y] = center(i);
      if (!(await trace(`M${x + 10} ${y - 34}c-52 -9 -62 62 -15 69c43 6 57 -62 7 -70`, cobalt ? "#d5c9ff" : "#335bec", 6, 320))) return;
      if (resultOf(slots)) finish();
      else bot();
    }

    async function finish() {
      const { win, winner } = resultOf(slots);
      const msg = winner === "O" ? messages.youWin : winner === "X" ? messages.ivyWin : messages.draw;
      state("done", msg);
      if (win) {
        const [x, y] = center(win[0]);
        const [u, v] = center(win[2]);
        const a = Math.sign(u - x) * 43;
        const b = Math.sign(v - y) * 43;
        const d = `M${x - a} ${y - b}L${u + a} ${v + b}`;
        if (!(await trace(d, cobalt ? "#ffffffdb" : "#f8cb23bb", 9, 500))) return;
        wins[winner] += 1;
      }
      paintScore();
      copy.textContent =
        winner === "O" ? messages.copyWin : winner === "X" ? messages.copyLose : messages.copyDraw;
      rematch.textContent = messages.rematch;
      back.textContent = messages.backToBoard;
      leaveBtn.hidden = true;
      copy.hidden = false;
      result.hidden = false;
    }

    function refreshCopy() {
      rematch.textContent = messages.rematch;
      back.textContent = messages.backToBoard;
      leaveBtn.textContent = messages.leave;
      cursor.querySelector("span").textContent = messages.cursor;
      canvas.setAttribute("aria-label", messages.canvas);
      paintScore();
      if (phase === "user") state("user", slots.some(Boolean) ? messages.yourTurn : messages.youStart);
      if (phase === "bot") state("bot", messages.botPlaying);
    }

    rematch.onclick = () => {
      first = first === "X" ? "O" : "X";
      round();
    };

    return {
      recognize,
      refreshCopy,
      begin(nextPattern) {
        playing = true;
        slots = Array(9).fill("");
        first = "X";
        cursor.hidden = true;
        copy.hidden = true;
        result.hidden = true;
        art.replaceChildren();
        paintScore();
        notifyBusy();
        start(nextPattern);
      },
      stop() {
        run += 1;
        playing = false;
        if (statusEl) statusEl.hidden = false;
        board.hidden = true;
        canvas.hidden = false;
        leaveBtn.hidden = true;
        notifyBusy();
      },
    };
  })();

  function leaveGame(reset = true) {
    game.stop();
    if (reset) resetBoard();
  }

  leaveBtn.onclick = () => leaveGame(true);
  back.onclick = () => leaveGame(true);

  const hay = (() => {
    function bundle(lines, start) {
      let L = 0;
      let cx = 0;
      let cy = 0;
      for (const { p } of lines) {
        for (let i = 0; i < p.length; i += 1) {
          const a = p[i];
          const b = p[i - 1] || a;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          L += d;
          cx += (d * (a.x + b.x)) / 2;
          cy += (d * (a.y + b.y)) / 2;
        }
      }
      if (!L) {
        cx = lines[0].p[0].x;
        cy = lines[0].p[0].y;
      } else {
        cx /= L;
        cy /= L;
      }
      const r = Math.min(w * 0.135, h * 0.12, Math.max(23, Math.sqrt(L) * 1.48));
      const dir = cx > w * 0.56 ? -1 : 1;
      const turns = Math.max(4.5, Math.min(12, L / (tau * r) + 3));
      const step = Math.max(1, L / 1800);
      let offset = 0;
      const paths = lines.map(({ p, ink: lineInk, width: lineWidth }, k) => {
        let d = 0;
        const src = p.map((a, i) => {
          if (i) d += Math.hypot(a.x - p[i - 1].x, a.y - p[i - 1].y);
          return { ...a, d };
        });
        const count = Math.max(16, Math.ceil(d / step), Math.ceil(54 * turns * (d / (L || 1))));
        let j = 0;
        const points = Array.from({ length: count + 1 }, (_, i) => {
          const t = i / count;
          const s = t * d;
          while (j < src.length - 2 && src[j + 1].d < s) j += 1;
          const a = src[j];
          const b = src[j + 1] || a;
          const m = (s - a.d) / (b.d - a.d || 1);
          const f = L ? (offset + s) / L : t;
          const q = tau * (turns * f + 0.055 * Math.sin(17 * f)) + k * 1.7;
          const wiggle = 0.038 * Math.sin(q * 7.31) + 0.03 * Math.sin(q * 13.7);
          const R = r * (0.72 + 0.19 * Math.cos(2.33 * q) + wiggle - 0.64 * Math.max(0, Math.sin(0.76 * q)) ** 5);
          return {
            x: a.x + (b.x - a.x) * m,
            y: a.y + (b.y - a.y) * m,
            u: R * Math.cos(q) + 0.15 * r * Math.sin(1.34 * q),
            v: R * Math.sin(q) + 0.17 * r * Math.cos(2.17 * q),
            t,
          };
        });
        offset += d;
        return { p: points, ink: lineInk, width: lineWidth };
      });
      return { start, cx, cy, r, dir, paths };
    }

    function line(path, map) {
      g.strokeStyle = path.ink;
      g.lineWidth = path.width;
      g.beginPath();
      const p = path.p;
      let [x, y] = map(p[0]);
      g.moveTo(x, y);
      for (let i = 1; i < p.length; i += 1) {
        const [u, v] = map(p[i]);
        g.quadraticCurveTo(x, y, (u + x) / 2, (v + y) / 2);
        x = u;
        y = v;
      }
      g.lineTo(x + 0.001, y);
      g.stroke();
    }

    function roll(b, now) {
      const { cx, cy, r, dir, paths } = b;
      const t = (now - b.start) / 1000;
      g.save();
      if (motion.matches) {
        g.globalAlpha = clamp(1 - t / 0.7);
        paths.forEach((p) => line(p, (a) => [a.x, a.y]));
        g.restore();
        return t < 0.7;
      }
      const s = Math.max(0, t - 1.42);
      const distance = (dir > 0 ? w - cx : cx) + r * 2;
      const u = clamp(s / (1.4 + distance / 650));
      const travel = distance * u * u * (1.68 - 0.68 * u);
      const floor = Math.min(h - r - 10, Math.max(cy, h * 0.65));
      const fall = clamp(s / 0.55);
      const hop = Math.max(0, s - 0.55);
      const phase = (hop / 0.44) % 1;
      const y =
        cy +
        (floor - cy) * fall * fall -
        4 * phase * (1 - phase) * r * (0.62 + Math.min(1, (floor - cy) / 260)) * Math.exp(-hop * 0.73);
      const spin = dir * (travel / r + 0.28 * smooth((t - 1.08) / 0.6));
      g.translate(cx + dir * travel, y);
      g.rotate(spin);
      for (const path of paths) {
        line(path, (a) => {
          const f = smooth((t - 0.35 * Math.sin(a.t * Math.PI)) / 0.76);
          const arc = Math.sin(f * Math.PI) * 0.17;
          const dx = a.x - cx;
          const dy = a.y - cy;
          return [dx * (1 - f) + a.u * f - dy * arc, dy * (1 - f) + a.v * f + dx * arc];
        });
      }
      g.restore();
      if (t > 1 && t < 2.1) {
        g.save();
        g.translate(cx, cy);
        g.scale(dir, 1);
        g.strokeStyle = cobalt ? "#d5c9ff" : "#615f5a";
        g.lineWidth = 1.6;
        for (let i = 0; i < 3; i += 1) {
          const a = clamp((t - 1 - i * 0.1) / 0.82);
          g.globalAlpha = 0.72 * Math.sin(Math.PI * a);
          g.beginPath();
          const x = -r - 132 + 123 * a;
          const v = (i - 1) * 15;
          g.moveTo(x - 24, v);
          g.bezierCurveTo(x + 2, v - 5, x + 40, v + 6, x + 50, v - 3);
          if (i !== 1) g.bezierCurveTo(x + 60, v - 15, x + 38, v - 14, x + 44, v - 5);
          g.stroke();
        }
        g.restore();
      }
      return u < 1;
    }

    return { bundle, roll, line };
  })();

  const heart = (() => {
    function line(path, map) {
      g.strokeStyle = path.ink;
      g.lineWidth = path.width;
      g.beginPath();
      const p = path.p;
      let [x, y] = map(p[0]);
      g.moveTo(x, y);
      for (let i = 1; i < p.length; i += 1) {
        const [u, v] = map(p[i]);
        g.quadraticCurveTo(x, y, (u + x) / 2, (v + y) / 2);
        x = u;
        y = v;
      }
      g.lineTo(x + 0.001, y);
      g.stroke();
    }
    const shape = [];
    for (const [a, b, c, d] of [
      [[-0.06, -0.48], [-0.65, -1.62], [-1.88, -0.56], [0.09, 0.92]],
      [[0.09, 0.92], [1.84, -0.88], [0.51, -1.67], [-0.06, -0.48]],
    ]) {
      for (let j = 0; j < 180; j += 1) {
        const t = j / 180;
        const u = 1 - t;
        shape.push([0, 1].map((k) => a[k] * u ** 3 + 3 * b[k] * u * u * t + 3 * c[k] * u * t * t + d[k] * t ** 3));
      }
    }
    const targetAt = (t) => shape[((Math.round(t * 360) % 360) + 360) % 360];

    function bundle(lines, start) {
      let totalLen = 0;
      let x0 = w;
      let x1 = 0;
      let y0 = h;
      let y1 = 0;
      const paths = lines.map((lineItem) => {
        let len = 0;
        const input = lineItem.p.map(({ x, y }, i) => {
          x0 = Math.min(x, x0);
          x1 = Math.max(x, x1);
          y0 = Math.min(y, y0);
          y1 = Math.max(y, y1);
          if (i) len += Math.hypot(x - lineItem.p[i - 1].x, y - lineItem.p[i - 1].y);
          return { x, y, len };
        });
        const n = Math.max(16, Math.min(800, Math.ceil(len / 1.6)));
        const base = totalLen;
        totalLen += len || 1;
        let j = 0;
        const p = Array.from({ length: n + 1 }, (_, i) => {
          const s = (i / n) * len;
          while (j < input.length - 2 && input[j + 1].len < s) j += 1;
          const a = input[j];
          const b = input[j + 1] || a;
          const m = (s - a.len) / (b.len - a.len || 1);
          return {
            x: a.x + (b.x - a.x) * m,
            y: a.y + (b.y - a.y) * m,
            d: base + (i / n) * (len || 1),
          };
        });
        return { ...lineItem, p };
      });
      const r = Math.min(w * 0.34, h * 0.26, Math.max(58, Math.hypot(x1 - x0, y1 - y0) * 0.39));
      const mid = (a, b, max, edge) => Math.max(edge, Math.min(max - edge, (a + b) / 2));
      const x = mid(x0, x1, w, r * 1.14);
      const y = mid(y0, y1, h - 70, r * 1.14);
      let best = Infinity;
      let dir = 1;
      let phase = 0;
      for (const sign of [-1, 1]) {
        for (let k = 0; k < 120; k += 1) {
          let cost = 0;
          for (const lineItem of paths) {
            for (let i = 0; i < lineItem.p.length; i += Math.ceil(lineItem.p.length / 50)) {
              const a = lineItem.p[i];
              const [u, v] = targetAt(k / 120 + (sign * a.d) / totalLen);
              cost += (a.x - x - r * u) ** 2 + (a.y - y - r * v) ** 2;
            }
          }
          if (cost < best) {
            best = cost;
            dir = sign;
            phase = k / 120;
          }
        }
      }
      for (const lineItem of paths) {
        for (const a of lineItem.p) {
          const f = phase + (dir * a.d) / totalLen;
          const [u, v] = targetAt(f);
          a.u = r * (u + 0.009 * Math.sin(f * tau * 7));
          a.v = r * (v + 0.007 * Math.cos(f * tau * 11));
        }
      }
      const bits = Array.from({ length: 22 }, (_, i) => {
        const lineItem = paths[i % paths.length];
        const a = lineItem.p[Math.floor(lineItem.p.length * ((i * 0.618) % 1))];
        return {
          x: a.u * 1.19,
          y: a.v * 1.19,
          angle: i * 2.4,
          s: 5 + Math.random() * 10,
          v: 50 + Math.random() * 95,
          c: i % 3 === 0 ? (cobalt ? "#d5c9ff" : "#eb3174") : lineItem.ink,
        };
      });
      return { x, y, r, start, paths, bits };
    }

    function spark(b, t) {
      const fly = 1 - Math.exp(-4 * t);
      const rise = t * t * 66 + 28 * t;
      for (const [i, p] of b.bits.entries()) {
        const f = clamp(t / (1.55 + (i % 5) * 0.23));
        if (f === 1) continue;
        g.save();
        g.translate(
          p.x + fly * p.v * Math.cos(p.angle) + 13 * Math.sin(t * 4 + i) * fly,
          p.y + fly * p.v * Math.sin(p.angle) - rise,
        );
        g.rotate(0.45 * Math.sin(i + t * 4) + 0.3 * Math.cos(i));
        const s = p.s * (0.4 + 0.6 * smooth(t / 0.23)) * (1 - smooth((f - 0.72) / 0.28));
        g.scale(s, s);
        g.globalAlpha = 1 - smooth((f - 0.6) / 0.4);
        g.fillStyle = g.strokeStyle = p.c;
        g.lineWidth = 0.19;
        g.beginPath();
        for (let j = 0; j < 360; j += 6) g.lineTo(...shape[j]);
        g.closePath();
        if (i % 3 === 0) g.fill();
        else g.stroke();
        g.restore();
      }
    }

    function roll(b, now) {
      const t = (now - b.start) / 1000;
      const quiet = motion.matches;
      if (t > 5.8 || (quiet && t > 2.6)) return false;
      g.save();
      g.translate(b.x, b.y);
      const beat = (v) =>
        v < 0 ? 0 : Math.sin(Math.min(1, v / 0.36) * Math.PI) ** 2 - 0.22 * Math.sin(Math.PI * clamp((v - 0.34) / 0.2));
      const pulse = quiet ? 0 : beat(t - 1.18) + beat(t - 2.04) + 1.4 * beat(t - 2.9);
      const burst = t - 3.08;
      if (quiet || burst < 0.18) {
        const scale = 1 + 0.145 * pulse;
        g.scale(scale, scale);
        g.globalAlpha = quiet ? 1 - smooth(t - 1.6) : 1 - smooth(burst / 0.18);
        for (const lineItem of b.paths) {
          line(lineItem, (a) => {
            const f = quiet ? 1 : smooth((t - 0.1 * (1 + a.v / b.r)) / 0.94);
            return [(a.x - b.x) * (1 - f) + a.u * f, (a.y - b.y) * (1 - f) + a.v * f];
          });
        }
      }
      g.restore();
      if (!quiet && burst > 0) {
        g.save();
        g.translate(b.x, b.y);
        spark(b, burst);
        g.restore();
      }
      return true;
    }

    return { bundle, roll, line };
  })();

  function features(line) {
    let length = 0;
    let area = 0;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const p = line.p;
    for (let i = 0; i < p.length; i += 1) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      if (i + 1 < p.length) length += Math.hypot(a.x - b.x, a.y - b.y);
      area += a.x * b.y - b.x * a.y;
      minX = Math.min(minX, a.x);
      minY = Math.min(minY, a.y);
      maxX = Math.max(maxX, a.x);
      maxY = Math.max(maxY, a.y);
    }
    const span = Math.hypot(maxX - minX, maxY - minY) || 1;
    const gap = Math.hypot(p[0].x - p.at(-1).x, p[0].y - p.at(-1).y);
    const closed =
      gap / span < 0.27 &&
      length / span < 3.6 &&
      Math.abs(area) / 2 > 0.23 * (maxX - minX) * (maxY - minY) &&
      span > 18;
    return { length, span, closed, straight: length >= 22 && gap / length > 0.88 };
  }

  function plan() {
    const f = live.map(features);
    const candidates = live.filter((_, i) => f[i].straight);
    pattern = candidates.length === 4 ? game.recognize(candidates.map((line) => line.p.map((p) => [p.x, p.y]))) : null;
    delay =
      pattern
        ? 400
        : candidates.length === live.length && live.length < 4
          ? live.length === 1
            ? 2000
            : 2550
          : 1500;
  }

  function detect(lines) {
    const parts = lines.map(features);
    const big = parts.reduce((a, b) => (a.length > b.length ? a : b));
    const totalLen = parts.reduce((n, f) => n + f.length, 0);
    if (big.closed && big.length > 0.85 * totalLen) return "heart";
    if (lines.length > 1) {
      const merged = features({ p: lines.flatMap((line) => line.p) });
      if (merged.closed && merged.length < totalLen * 1.14) return "heart";
    }
    if (big.span >= Math.min(92, w * 0.19) && big.length / big.span < 2.22 && big.length >= totalLen * 0.75) {
      return "guitar";
    }
    return "hay";
  }

  function frame(now) {
    raf = 0;
    if (destroyed) return;
    if (playing) return;
    g.clearRect(0, 0, w, h);
    if (!active && live.length && now - last >= delay) {
      pushUndo();
      saved = live;
      live = [];
      if (pattern) {
        effects = [];
        saved.forEach((line) => hay.line(line, (a) => [a.x, a.y]));
        game.begin(pattern);
        return;
      }
      const type = detect(saved);
      if (type === "guitar") make(saved, now);
      else {
        const engine = type === "heart" ? heart : hay;
        effects.push({ engine, b: engine.bundle(saved, now) });
        notifyBusy();
      }
    }
    if (effects.length) {
      effects = effects.filter(({ engine, b }) => engine.roll(b, now));
      if (!effects.length) notifyBusy();
    }
    if (instrument) guitar(now);
    live.forEach((line) => hay.line(line, (a) => [a.x, a.y]));
    if (effects.length || (live.length && !active)) wake();
  }

  function onPointerDown(event) {
    if (playing || effects.length) return;
    if (active || !event.isPrimary || event.button !== 0) return;
    if (!drawingEnabled && !instrument) return;
    unlock();
    host.setPointerCapture((pen = event.pointerId));
    if (instrument) {
      const p = local(event);
      if (!instrument.exiting && Math.abs(p.x) < 360 && Math.abs(p.y) < 139) {
        drag = true;
        prev = null;
        touch(event, true);
        return;
      }
      pushUndo();
      resetBoard();
    }
    if (!drawingEnabled) return;
    pushUndo();
    active = { ink, width, p: [] };
    live.push(active);
    add(event);
    wake();
  }

  function onPointerMove(event) {
    if (!event.isPrimary) return;
    if (instrument && !instrument.exiting && (drag || event.pointerType === "mouse") && performance.now() - instrument.t > 1500) {
      touch(event);
      return;
    }
    if (!active || event.pointerId !== pen) return;
    for (const extra of event.getCoalescedEvents?.() || []) add(extra);
    add(event);
    wake();
  }

  function onPointerUp(event) {
    if (pen !== event.pointerId) return;
    if (drag && instrument) {
      instrument.released = performance.now();
      wake();
    }
    drag = false;
    prev = null;
    if (active) {
      if (event.type === "pointerup") add(event);
      active = null;
      last = performance.now();
      plan();
      options.onHistoryChange?.();
      wake();
    }
    pen = null;
  }

  function onKey(event) {
    if (instrument && /^[1-6]$/.test(event.key)) {
      unlock();
      pluck(Number(event.key) - 1, performance.now());
    }
  }

  const host = root.parentElement || root;
  const acPointer = { passive: true };

  function isPassThrough(target) {
    if (!(target instanceof Element)) return false;
    if (target.closest(".ivy-pet")) return true;
    if ((drawingEnabled || instrument) && target.closest("[data-hero-item]")) return false;
    return Boolean(target.closest("a, button, input, textarea, select, label"));
  }

  function onHostPointerDown(event) {
    if (playing || isPassThrough(event.target)) return;
    if (!drawingEnabled && !instrument) return;
    event.stopPropagation();
    if (event.cancelable) event.preventDefault();
    onPointerDown(event);
  }

  host.addEventListener("pointerdown", onHostPointerDown, true);
  host.addEventListener("pointermove", onPointerMove);
  host.addEventListener("pointerup", onPointerUp);
  host.addEventListener("pointercancel", onPointerUp);
  host.addEventListener("lostpointercapture", onPointerUp);
  host.addEventListener("touchend", activate, acPointer);
  host.addEventListener("pointerup", activate, acPointer);
  root.addEventListener("keydown", onKey);

  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  game.refreshCopy();
  leaveBtn.hidden = true;
  board.hidden = true;
  root.tabIndex = -1;

  return {
    setDrawingEnabled(next) {
      drawingEnabled = Boolean(next);
      root.classList.toggle("is-drawing", drawingEnabled);
    },
    setMessages() {
      messages = getMessages();
      game.refreshCopy();
    },
    canUndo() {
      return undoStack.length > 0 || live.length > 0 || Boolean(instrument || effects.length || playing);
    },
    canRedo() {
      return redoStack.length > 0;
    },
    canClear() {
      return live.length > 0 || Boolean(saved || instrument || effects.length || playing || active);
    },
    undo() {
      if (active) return false;
      if (!undoStack.length) {
        if (live.length || instrument || effects.length || playing) {
          resetBoard();
          return true;
        }
        return false;
      }
      redoStack.push(snapshot());
      restore(undoStack.pop());
      return true;
    },
    redo() {
      if (!redoStack.length) return false;
      undoStack.push(snapshot());
      restore(redoStack.pop());
      return true;
    },
    clear() {
      if (!this.canClear() && !live.length) return false;
      pushUndo();
      saved = null;
      resetBoard();
      return true;
    },
    leave() {
      if (playing) leaveGame(true);
      else if (instrument || effects.length) resetBoard();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(idleTimer);
      observer.disconnect();
      host.removeEventListener("pointerdown", onHostPointerDown, true);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("pointercancel", onPointerUp);
      host.removeEventListener("lostpointercapture", onPointerUp);
      host.removeEventListener("touchend", activate);
      host.removeEventListener("pointerup", activate);
      root.removeEventListener("keydown", onKey);
      for (const item of bank) {
        if (!item.player) continue;
        item.player.pause();
        item.player.src = "";
      }
      if (ac) {
        ac.close().catch(() => {});
        ac = null;
      }
      game.stop();
      cellsHost.replaceChildren();
      g.clearRect(0, 0, w, h);
    },
  };
}
