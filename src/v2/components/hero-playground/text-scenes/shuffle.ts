import type { SceneId } from "./coords";

const ALL: SceneId[] = ["stakeholder", "designer", "juridico"];

function shuffleInPlace<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Bag shuffle: consume without repeat until exhausted.
 * On reshuffle, avoid repeating the last played when possible.
 */
export function createSceneBag() {
  let bag: SceneId[] = [];
  let last: SceneId | null = null;

  const refill = () => {
    bag = shuffleInPlace([...ALL]);
    if (last && bag.length > 1 && bag[0] === last) {
      const swap = bag.findIndex((id) => id !== last);
      if (swap > 0) [bag[0], bag[swap]] = [bag[swap], bag[0]];
    }
  };

  return {
    next(): SceneId {
      if (bag.length === 0) refill();
      const id = bag.shift()!;
      last = id;
      return id;
    },
    peekBag: () => [...bag],
    reset() {
      bag = [];
      last = null;
    },
  };
}

export function parseDebugParams(search = window.location.search): {
  scene: SceneId | null;
  t: number | null;
} {
  if (!import.meta.env.DEV) return { scene: null, t: null };
  const params = new URLSearchParams(search);
  const raw = params.get("scene");
  const scene =
    raw === "stakeholder" || raw === "designer" || raw === "juridico"
      ? raw
      : null;
  const tRaw = params.get("t");
  const t = tRaw == null || tRaw === "" ? null : Number(tRaw);
  return { scene, t: t != null && Number.isFinite(t) ? t : null };
}
