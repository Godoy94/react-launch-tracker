import { useCallback, useEffect, useState } from "react";
import { fetchUpcomingLaunches } from "../services/launchApi";
import type { Launch } from "../types/launch";

type Status = "loading" | "success" | "error";

interface State {
  key: number;
  status: Status;
  launches: Launch[];
  error: string;
}

export function useUpcomingLaunches(limit = 30) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ key: -1, status: "loading", launches: [], error: "" });

  useEffect(() => {
    const controller = new AbortController();
    fetchUpcomingLaunches(limit, controller.signal)
      .then((launches) => {
        if (!controller.signal.aborted) setState({ key: attempt, status: "success", launches, error: "" });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const error = err instanceof Error ? err.message : "Erro inesperado ao buscar lançamentos.";
        setState({ key: attempt, status: "error", launches: [], error });
      });
    return () => controller.abort();
  }, [limit, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  const isStale = state.key !== attempt;

  return {
    status: isStale ? ("loading" as Status) : state.status,
    launches: isStale ? [] : state.launches,
    error: isStale ? "" : state.error,
    retry,
  };
}
