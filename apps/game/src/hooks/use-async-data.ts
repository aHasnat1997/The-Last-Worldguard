import { useCallback, useEffect, useState } from "react";

/**
 * The state of a request. A failed one can be retried; a finished one can
 * replace its data after the player changes something.
 */
export type AsyncState<T> =
  | { status: "loading" }
  | { status: "success"; data: T; replace: (data: T) => void }
  | { status: "error"; retry: () => void };

interface Outcome<T> {
  /** The loader this outcome belongs to. */
  loader: () => Promise<T>;
  /** The attempt this outcome belongs to. */
  attempt: number;
  /** The loaded value, or null when loading failed. */
  result: { data: T } | null;
}

/**
 * Loads data when a component appears and tracks loading, success and failure.
 *
 * @param loader - Fetches the data. Must keep the same identity between renders
 *   (a module function or `useCallback`), because a new function loads again.
 * @returns The current state, ready for `AsyncView`.
 * @example
 * const planet = useAsyncData(fetchPlanet);
 */
export function useAsyncData<T>(loader: () => Promise<T>): AsyncState<T> {
  const [attempt, setAttempt] = useState(0);
  const [outcome, setOutcome] = useState<Outcome<T> | null>(null);
  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  useEffect(() => {
    let isCurrent = true;
    const settle = (result: Outcome<T>["result"]) => {
      if (isCurrent) setOutcome({ loader, attempt, result });
    };
    loader().then(
      (data) => settle({ data }),
      () => settle(null),
    );
    return () => {
      isCurrent = false;
    };
  }, [loader, attempt]);

  // An outcome of an earlier loader or attempt is stale: still loading.
  if (outcome?.loader !== loader || outcome.attempt !== attempt) return { status: "loading" };
  return outcome.result
    ? {
        status: "success",
        data: outcome.result.data,
        replace: (data) => setOutcome({ loader, attempt, result: { data } }),
      }
    : { status: "error", retry };
}
