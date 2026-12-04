/** Meanings a status pill can have; the label always carries the meaning, the colour only supports it. */
export type Tone =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "pending"
  | "ai"
  | "subtle"
  | "secondary"
  | "tertiary";

/**
 * A tone guessed from a status code or name (statuses are configurable per installation). Unknown statuses are neutral.
 * A generic helper: an app with fixed statuses should map them itself.
 */
export function statusTone(code: string | null | undefined, name?: string | null): Tone {
  const text = `${code ?? ""} ${name ?? ""}`.toUpperCase().replace(/[^A-Z]+/g, " ");
  if (/\b(PENDING ?APPROVAL|PENDINGAPPROVAL|PENDING|HOLD|ON ?HOLD|AWAITING)\b/.test(text)) return "warning";
  if (/\b(CANCEL+ED|REJECTED|DECLINED|FAILED|EXPIRED|VOID)\b/.test(text)) return "danger";
  if (/\b(IN ?REVIEW|INREVIEW|REVIEW)\b/.test(text)) return "ai";
  if (/\b(APPROVED|SHIPPED|DELIVERED|COMPLETE|COMPLETED|RECEIVED|ORDERED|REFUNDED|CLOSED|ACTIVE)\b/.test(text)) return "success";
  if (/\b(SUBMITTED|PROCESSING|NEW|OPEN|DRAFT|IN ?PROGRESS)\b/.test(text)) return "info";
  return "neutral";
}

/** "PENDING_APPROVAL" -> "Pending approval"; mixed-case text is returned as it is. */
export function formatStatus(status: string): string {
  if (status !== status.toUpperCase()) return status;
  const words = status.replace(/_/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
