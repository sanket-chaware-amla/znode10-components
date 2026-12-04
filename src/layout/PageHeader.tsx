import type { ReactNode } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { cx } from "../utils/cx";
import { formatCount } from "../utils/format";
import { Hint } from "../forms/Hint";

export interface PageHeaderAction {
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
}

export interface PageHeaderProps {
  title: ReactNode;
  /** Number of records: a muted line under the title ("11,206 Accounts" with `countText`), or "(24)" after it with `countInTitle`. */
  count?: number;
  countText?: (formatted: string) => string;
  countInTitle?: boolean;
  /** A line beside the title on a desktop, under it on a phone (a hint). */
  subtitle?: ReactNode;
  /** Above the title: breadcrumbs or a back link. */
  eyebrow?: ReactNode;
  /** Controls before the main action. */
  actions?: ReactNode;
  /** The one main button ("Add New Account"); left out when the user may not take it. */
  primaryAction?: PageHeaderAction | false | null;
  /** Stays under the top bar while the page scrolls. */
  sticky?: boolean;
  locale?: string;
  className?: string;
}

/**
 * The page header of the Admin (GridPage): the 22/28 bold title, the record count or a subtitle, page actions and the main button at the right.
 * It wraps on narrow screens.
 */
export function PageHeader({
  title,
  count,
  countText,
  countInTitle,
  subtitle,
  eyebrow,
  actions,
  primaryAction,
  sticky,
  locale,
  className,
}: PageHeaderProps) {
  const formatted = count === undefined ? undefined : formatCount(count, locale);
  return (
    <header className={cx("znc-page-header", sticky && "znc-page-header--sticky", className)}>
      <div className="znc-page-header-text">
        {eyebrow && <div className="znc-page-header-eyebrow">{eyebrow}</div>}
        <div className="znc-page-header-titles">
          <h1 className="znc-page-title">
            {title}
            {countInTitle && formatted !== undefined && <span className="znc-page-title-count"> ({formatted})</span>}
          </h1>
          {subtitle && (
            <Hint as="p" className="znc-page-subtitle">
              {subtitle}
            </Hint>
          )}
          {!countInTitle && formatted !== undefined && <p className="znc-page-subtitle">{countText ? countText(formatted) : formatted}</p>}
        </div>
      </div>
      {(actions || primaryAction) && (
        <div className="znc-page-header-actions">
          {actions}
          {primaryAction && (
            <Button type="primary" icon={primaryAction.icon ?? <PlusOutlined aria-hidden />} href={primaryAction.href} onClick={primaryAction.onClick}>
              {primaryAction.label}
            </Button>
          )}
        </div>
      )}
    </header>
  );
}
