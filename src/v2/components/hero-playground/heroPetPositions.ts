type Box = { l: number; t: number; r: number; b: number; kind: string };

function overlapArea(a: Box, b: Box) {
  const w = Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l));
  const h = Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  return w * h;
}

function localRect(layer: DOMRect, rect: DOMRect, kind: string): Box {
  return {
    kind,
    l: rect.left - layer.left,
    t: rect.top - layer.top,
    r: rect.right - layer.left,
    b: rect.bottom - layer.top,
  };
}

function union(boxes: Box[]): Box | null {
  if (!boxes.length) return null;
  return boxes.reduce((acc, box) => ({
    kind: "letters",
    l: Math.min(acc.l, box.l),
    t: Math.min(acc.t, box.t),
    r: Math.max(acc.r, box.r),
    b: Math.max(acc.b, box.b),
  }));
}

const HARD_SELECTORS: Array<[string, string]> = [
  [".v2-hero-roles", "roles"],
  [".v2-hero-tool-rail", "toolbar"],
  [".v2-hero-scroll-slot", "scroll"],
  [".v2-site-header__menu-btn", "nav"],
  [".v2-site-header__lang", "nav"],
  [".v2-site-header__brand", "nav"],
  [".v2-hero-sticker-hit", "sticker"],
  [".v2-hero-sticker-label", "sticker"],
  [".v2-depo-plane__heading", "depo"],
  [".v2-depo-plane__notes", "depo"],
  [".ivy-home__header", "nav"],
  [".ivy-home__rail-slot", "toolbar"],
  [".ivy-home__down", "scroll"],
];

function collectObstacles(layerEl: HTMLElement): Box[] {
  const origin = layerEl.getBoundingClientRect();
  const hard: Box[] = [];
  const push = (node: Element | null, kind: string) => {
    if (!(node instanceof HTMLElement)) return;
    const rect = node.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    hard.push(localRect(origin, rect, kind));
  };

  for (const [selector, kind] of HARD_SELECTORS) {
    document.querySelectorAll(selector).forEach((node) => push(node, kind));
  }

  const letterBoxes: Box[] = [];
  document.querySelectorAll('button[aria-label^="Post-it "]').forEach((node) => {
    const label = node.getAttribute("aria-label") ?? "";
    if (!/^Post-it [ivyDC.]$/.test(label) || !(node instanceof HTMLElement)) return;
    const rect = node.getBoundingClientRect();
    letterBoxes.push(localRect(origin, rect, "letters"));
  });
  document.querySelectorAll(".ivy-home__paper").forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    const rect = node.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    letterBoxes.push(localRect(origin, rect, "letters"));
  });
  const letters = union(letterBoxes);
  if (letters) hard.push(letters);

  document.querySelectorAll(".ivy-pet").forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    const rect = node.getBoundingClientRect();
    hard.push({
      kind: "pet",
      l: rect.left - origin.left - 8,
      t: rect.top - origin.top - 64,
      r: rect.right - origin.left + 16,
      b: rect.top - origin.top + rect.height * 1.25 + 78,
    });
  });

  return hard;
}

function squareBox(x: number, y: number, size: number): Box {
  return { kind: "square", l: x, t: y, r: x + size, b: y + size };
}

function pawsBox(x: number, y: number, size: number): Box {
  return { kind: "paws", l: x, t: y + size, r: x + size, b: y + size * 1.25 };
}

function chromeBox(x: number, y: number, size: number): Box {
  return {
    kind: "chrome",
    l: x - 10,
    t: y - 64,
    r: x + size + 18,
    b: y + size * 1.25 + 78,
  };
}

function kindWeight(kind: string, region: "square" | "paws" | "chrome") {
  if (kind === "letters") return region === "square" ? 1200 : region === "paws" ? 80 : 12;
  if (kind === "pet") return region === "square" ? 900 : 200;
  if (kind === "toolbar" || kind === "nav") return region === "square" ? 400 : 80;
  if (kind === "sticker" || kind === "depo") return region === "square" ? 220 : 50;
  if (kind === "roles" || kind === "scroll") return region === "square" ? 180 : 40;
  return 20;
}

function placementCost(
  x: number,
  y: number,
  size: number,
  obstacles: Box[],
) {
  const square = squareBox(x, y, size);
  const paws = pawsBox(x, y, size);
  const chrome = chromeBox(x, y, size);
  let cost = 0;
  for (const obstacle of obstacles) {
    cost += overlapArea(square, obstacle) * kindWeight(obstacle.kind, "square");
    cost += overlapArea(paws, obstacle) * kindWeight(obstacle.kind, "paws");
    cost += overlapArea(chrome, obstacle) * kindWeight(obstacle.kind, "chrome");
  }
  const letters = obstacles.find((obstacle) => obstacle.kind === "letters");
  if (letters && y + size * 1.25 > letters.t + 4) {
    cost += 12000;
  }
  return cost;
}

function inBounds(x: number, y: number, size: number, w: number, h: number) {
  return (
    x >= 16 &&
    y >= 62 &&
    x + size <= w - 18 &&
    y + size * 1.25 + 82 <= h
  );
}

function scanBest(
  i: number,
  size: number,
  w: number,
  h: number,
  obstacles: Box[],
) {
  const maxY = h - size * 1.25 - 82;
  const maxX = w - size - 18;
  let best: { x: number; y: number; cost: number; side: number } | null = null;
  for (let y = 62; y <= maxY; y += 6) {
    for (let x = 16; x <= maxX; x += 6) {
      if (!inBounds(x, y, size, w, h)) continue;
      const cost = placementCost(x, y, size, obstacles);
      const side = i ? w - (x + size) : x;
      if (
        !best ||
        cost < best.cost - 0.5 ||
        (Math.abs(cost - best.cost) <= 0.5 && side < best.side)
      ) {
        best = { x, y, cost, side };
      }
    }
  }
  return best;
}

/**
 * Place pet i in a free band of the hero layer, avoiding name letters, Sobre,
 * Contato, Depoimentos, subtitle, nav and toolbar. Shrinks or stacks when tight.
 */
export function heroPetPositions(
  layer: HTMLElement,
  i: number,
  w: number,
  h: number,
  size: number,
): { x: number; y: number; size: number } {
  const obstacles = collectObstacles(layer);
  const maxFit = Math.min(210, Math.max(120, h * 0.32), size);
  let nextSize = maxFit;
  let fallback: { x: number; y: number; size: number; cost: number } | null = null;

  while (nextSize >= 120) {
    const best = scanBest(i, nextSize, w, h, obstacles);
    if (best) {
      if (!fallback || best.cost < fallback.cost) {
        fallback = { x: best.x, y: best.y, size: nextSize, cost: best.cost };
      }
      if (best.cost === 0) {
        return { x: best.x, y: best.y, size: nextSize };
      }
    }
    nextSize -= 10;
  }

  if (fallback) {
    return { x: fallback.x, y: fallback.y, size: fallback.size };
  }

  const fallbackSize = 120;
  return {
    x: i ? Math.max(16, w - fallbackSize - 24) : 24,
    y: 66,
    size: fallbackSize,
  };
}
