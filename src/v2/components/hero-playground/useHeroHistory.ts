import { useCallback, useState } from "react";
import type { HeroItem } from "./types";

type HistoryState = {
  past: HeroItem[][];
  present: HeroItem[];
  future: HeroItem[][];
};

const MAX_HISTORY = 40;

/**
 * @description Undo/redo stack for hero playground items.
 */
export function useHeroHistory(initial: HeroItem[] = []) {
  const [state, setState] = useState<HistoryState>({
    past: [],
    present: initial,
    future: [],
  });

  const commit = useCallback((next: HeroItem[] | ((items: HeroItem[]) => HeroItem[])) => {
    setState((prev) => {
      const present = typeof next === "function" ? next(prev.present) : next;
      return {
        past: [...prev.past, prev.present].slice(-MAX_HISTORY),
        present,
        future: [],
      };
    });
  }, []);

  const replaceQuiet = useCallback(
    (next: HeroItem[] | ((items: HeroItem[]) => HeroItem[])) => {
      setState((prev) => ({
        ...prev,
        present: typeof next === "function" ? next(prev.present) : next,
      }));
    },
    [],
  );

  /** Commit a transition from a known baseline (drag / text edit). */
  const commitTransition = useCallback((from: HeroItem[], to: HeroItem[]) => {
    setState((prev) => ({
      past: [...prev.past, from].slice(-MAX_HISTORY),
      present: to,
      future: [],
    }));
  }, []);

  const undo = useCallback(() => {
    setState((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setState((prev) => {
      if (prev.future.length === 0) return prev;
      const [next, ...rest] = prev.future;
      return {
        past: [...prev.past, prev.present].slice(-MAX_HISTORY),
        present: next,
        future: rest,
      };
    });
  }, []);

  return {
    items: state.present,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    commit,
    replaceQuiet,
    commitTransition,
    undo,
    redo,
  };
}
