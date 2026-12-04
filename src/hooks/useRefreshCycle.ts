import { useCallback, useEffect, useRef, useState } from "react";

/** `idle`: nothing going on. `refreshing`: the data is being read again. `done`: it arrived; "Updated just now" shows for a moment. */
export type RefreshPhase = "idle" | "refreshing" | "done";

/** The refresh shows for at least this long, so a fast answer from a cache is still seen. */
export const REFRESH_MIN_MS = 700;
/** How long "Updated just now" stays before the time and the Refresh button come back. */
export const REFRESH_DONE_MS = 2600;

/**
 * The state of a Refresh button (with RefreshControl): `run(work)` starts the cycle, waits for `work`, keeps "refreshing" for at least
 * REFRESH_MIN_MS, then shows "done" and goes back to idle. `work` answers `false` when the read failed: no "Updated just now" is claimed and
 * the screen shows its own error. A second click while a cycle runs is ignored. `completed` counts the finished refreshes.
 */
export function useRefreshCycle() {
  const [phase, setPhase] = useState<RefreshPhase>("idle");
  const [completed, setCompleted] = useState(0);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const run = useCallback(async (work: () => Promise<boolean | void> | boolean | void) => {
    if (busy.current) return;
    busy.current = true;
    if (timer.current) clearTimeout(timer.current);
    setPhase("refreshing");
    const started = Date.now();
    let ok = true;
    try {
      ok = (await work()) !== false;
    } catch {
      ok = false;
    }
    const wait = Math.max(0, REFRESH_MIN_MS - (Date.now() - started));
    await new Promise<void>((resolve) => {
      timer.current = setTimeout(resolve, wait);
    });
    if (!alive.current) return;
    if (!ok) {
      busy.current = false;
      setPhase("idle");
      return;
    }
    setPhase("done");
    setCompleted((n) => n + 1);
    timer.current = setTimeout(() => {
      busy.current = false;
      if (alive.current) setPhase("idle");
    }, REFRESH_DONE_MS);
  }, []);

  return { phase, run, completed, refreshing: phase === "refreshing" };
}
