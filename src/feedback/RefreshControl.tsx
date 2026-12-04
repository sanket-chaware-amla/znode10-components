import { CheckOutlined, ReloadOutlined } from "@ant-design/icons";
import type { RefreshPhase } from "../hooks/useRefreshCycle";

export interface RefreshControlProps {
  /** From `useRefreshCycle`. */
  phase: RefreshPhase;
  onRefresh: () => void;
  /** The idle line before the button ("Updated 03:56:35 PM"); none before the first read. */
  updatedText?: string | null;
  /** The button's words. Default "Refresh". */
  refreshLabel?: string;
  /** Default "Refreshing…". */
  workingText?: string;
  /** Default "Updated just now". */
  doneText?: string;
}

/**
 * "Updated 03:56:35 PM · Refresh" and its two other states (the Admin's shared Refresh): while the data is read again a spinner and
 * "Refreshing…", afterwards a green tick and "Updated just now" for a moment. A screen reader hears each state (polite live region).
 */
export function RefreshControl({ phase, onRefresh, updatedText, refreshLabel = "Refresh", workingText = "Refreshing…", doneText = "Updated just now" }: RefreshControlProps) {
  return (
    <span data-refresh-phase={phase} aria-live="polite" className="znc-refresh">
      {phase === "refreshing" ? (
        <>
          <span className="znc-refresh-spin" aria-hidden="true" />
          <span>{workingText}</span>
        </>
      ) : phase === "done" ? (
        <>
          <span className="znc-refresh-tick" aria-hidden="true">
            <CheckOutlined />
          </span>
          <span className="znc-refresh-done">{doneText}</span>
        </>
      ) : (
        <>
          {updatedText && <span>{updatedText} ·</span>}
          <button type="button" className="znc-refresh-button" onClick={onRefresh}>
            <ReloadOutlined aria-hidden="true" />
            {refreshLabel}
          </button>
        </>
      )}
    </span>
  );
}

/** The thin line that runs under a title row while the data is read again. Decorative: RefreshControl's words carry the state. */
export function RefreshProgress({ active }: { active: boolean }) {
  return (
    <div aria-hidden="true" className="znc-refresh-bar" data-active={active ? "true" : "false"}>
      <i />
    </div>
  );
}
