import type { ReactNode } from "react";
import { CloseCircleFilled } from "@ant-design/icons";
import { Button } from "antd";
import { cx } from "../utils/cx";

export interface ErrorBannerProps {
  /** What happened and what to do next; never raw server text. */
  message: ReactNode;
  /** Shows a Try Again button. */
  onRetry?: () => void;
  retryLabel?: string;
  /** Another action instead of (or beside) Try Again. */
  action?: ReactNode;
  className?: string;
}

/** A load error with a retry (the Admin's widget and grid error): red icon, the message, Try Again at the right. Announced as an alert. */
export function ErrorBanner({ message, onRetry, retryLabel = "Try Again", action, className }: ErrorBannerProps) {
  return (
    <div role="alert" className={cx("znc-error-banner", className)}>
      <CloseCircleFilled aria-hidden className="znc-error-banner-icon" />
      <div className="znc-grow">{message}</div>
      {action}
      {onRetry && (
        <Button size="small" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
