import type { ReactNode } from "react";
import { cx } from "../utils/cx";

export interface CalloutProps {
  /** `brand` (the Admin's one callout, a light brand tint), `warning` or `danger`. */
  tone?: "brand" | "warning" | "danger";
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** A short fact the page cannot show in a field, led by "Important:" or "Note:" in the text. Not an error look by default. */
export function Callout({ tone = "brand", icon, className, children }: CalloutProps) {
  return (
    <div role="note" className={cx("znc-callout", `znc-callout--${tone}`, className)}>
      {icon && <span aria-hidden className="znc-callout-icon">{icon}</span>}
      <div className="znc-grow">{children}</div>
    </div>
  );
}
