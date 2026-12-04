import type { ReactNode } from "react";
import { InboxOutlined } from "@ant-design/icons";
import { cx } from "../utils/cx";

export interface SoftIconProps {
  /** Square size in px. Default 44. */
  size?: number;
  /** Icon size in px. Default half the size. */
  iconSize?: number;
  /** `brand` (light brand tint) or `danger`. */
  tone?: "brand" | "danger";
  className?: string;
  children: ReactNode;
}

/** The soft icon tile of the Admin: a square with an 8 px radius on a light brand tint (empty states, dialog badges). Decorative. */
export function SoftIcon({ size = 44, iconSize, tone = "brand", className, children }: SoftIconProps) {
  return (
    <span aria-hidden="true" className={cx("znc-soft-icon", tone === "danger" && "znc-soft-icon--danger", className)} style={{ width: size, height: size, fontSize: iconSize ?? Math.round(size / 2) }}>
      {children}
    </span>
  );
}

export interface EmptyStateProps {
  icon?: ReactNode;
  /** "No Accounts Yet." */
  title: ReactNode;
  /** One line: what is missing and where it will appear. */
  text?: ReactNode;
  /** The next step (an Add button), only when the user may take it. */
  children?: ReactNode;
  /** `inline`: icon at the left, text beside it (a banner in place of a row of cards). */
  layout?: "stacked" | "inline";
  className?: string;
}

/** Nothing exists yet (the Admin's empty state): a soft icon tile, a title, one line, and optionally the next step. Not an error. */
export function EmptyState({ icon = <InboxOutlined />, title, text, children, layout = "stacked", className }: EmptyStateProps) {
  if (layout === "inline")
    return (
      <div role="status" className={cx("znc-empty", "znc-empty--inline", className)}>
        <SoftIcon size={36} iconSize={18}>
          {icon}
        </SoftIcon>
        <div className="znc-empty-text">
          <strong className="znc-empty-title">{title}</strong>
          {text && <span className="znc-empty-line">{text}</span>}
        </div>
        {children}
      </div>
    );
  return (
    <div className={cx("znc-empty", className)}>
      <SoftIcon>{icon}</SoftIcon>
      <strong className="znc-empty-title">{title}</strong>
      {text && <span className="znc-empty-line">{text}</span>}
      {children && <div className="znc-empty-actions">{children}</div>}
    </div>
  );
}
