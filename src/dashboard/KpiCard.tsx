import { useRef, type MouseEvent, type ReactNode } from "react";
import { Skeleton } from "antd";
import { cx } from "../utils/cx";
import { defaultRenderLink, type RenderLink } from "../navigation/link";

export interface KpiCardProps {
  title: ReactNode;
  /** The figure, already formatted ("1,240", "$12.5K"). */
  value?: ReactNode;
  /** The full value for screen readers and the hover title ("Total Sales: $12,465.20"), when `value` is shortened. */
  fullValue?: string;
  /** A small line under the value (the period, "Last 7 Days"). */
  description?: ReactNode;
  /** An icon tile at the top right. */
  icon?: ReactNode;
  /** Colour of the icon tile and the top accent: `default` (brand) or a status colour. */
  tone?: "default" | "success" | "warning" | "danger" | "info";
  /** The whole card opens this (the link inside stays for keyboards). */
  href?: string;
  /** The link's text ("View Orders"). Default: no visible link, the card is still clickable. */
  linkLabel?: ReactNode;
  /** Instead of `href`: a click on the card. */
  onClick?: () => void;
  /** Use your router's Link for `href`. */
  renderLink?: RenderLink;
  /** The figure is loading: a shimmer in its place. */
  loading?: boolean;
  /** This figure could not be loaded: a dash and `failedText`. */
  failed?: boolean;
  failedText?: ReactNode;
  /** A small chip at the top right ("+3 since last refresh"). Announced politely. */
  delta?: ReactNode;
  /** Buttons at the top right (a menu, an info tip). */
  actions?: ReactNode;
  /** Your own content under the value (a sparkline, a breakdown). */
  children?: ReactNode;
  /** Heading level of the title. Default 2. */
  headingLevel?: 2 | 3 | 4;
  id?: string;
  className?: string;
}

/**
 * A KPI card of the Admin Dashboard: the title (13/18 semibold, secondary text), the figure (26 px semibold, tabular digits), a caption and a link.
 * The whole card opens its list; it gets the brand border on hover. Loading shows a shimmer; a failed figure a dash and why.
 * Nothing in it knows what the number means: the app passes the words, the number and the link.
 */
export function KpiCard({
  title,
  value,
  fullValue,
  description,
  icon,
  tone = "default",
  href,
  linkLabel,
  onClick,
  renderLink = defaultRenderLink,
  loading = false,
  failed = false,
  failedText = "Could not load this figure.",
  delta,
  actions,
  children,
  headingLevel = 2,
  id,
  className,
}: KpiCardProps) {
  const Heading = `h${headingLevel}` as const;
  const titleId = id ? `${id}-title` : undefined;
  const linkWrap = useRef<HTMLSpanElement>(null);
  const clickable = !loading && !failed && (!!href || !!onClick);

  const open = (event: MouseEvent<HTMLElement>) => {
    if (!clickable || (event.target as HTMLElement).closest("a, button")) return;
    if (onClick) onClick();
    else linkWrap.current?.querySelector("a")?.click();
  };

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cx("znc-kpi", `znc-kpi--${tone}`, clickable && "znc-kpi--link", className)}
      onClick={open}
    >
      <div className="znc-kpi-top">
        <Heading id={titleId} className="znc-kpi-title">
          {title}
        </Heading>
        {(icon || actions) && (
          <div className="znc-kpi-top-end">
            {actions}
            {icon && (
              <span className="znc-kpi-icon" aria-hidden>
                {icon}
              </span>
            )}
          </div>
        )}
      </div>
      {failed && !loading ? (
        <>
          <span className="znc-kpi-value znc-kpi-value--failed" aria-hidden>
            —
          </span>
          <span role="status" className="znc-kpi-caption">
            {failedText}
          </span>
        </>
      ) : loading || value === undefined ? (
        <Skeleton.Input active size="small" style={{ width: 120, height: 34, minWidth: 0 }} />
      ) : (
        <>
          <span className="znc-kpi-value" title={fullValue} aria-hidden={fullValue ? true : undefined}>
            {value}
          </span>
          {fullValue && <span className="znc-sr-only">{fullValue}</span>}
          {delta && (
            <span className="znc-kpi-chip" role="status">
              {delta}
            </span>
          )}
          {description && <span className="znc-kpi-caption">{description}</span>}
          {children}
          {href && (
            <span ref={linkWrap} className="znc-kpi-more">
              {renderLink({ href, children: linkLabel ?? <span className="znc-sr-only">{title}</span> })}
            </span>
          )}
          {!href && onClick && linkLabel && (
            <button type="button" className="znc-kpi-more znc-link-button" onClick={onClick}>
              {linkLabel}
            </button>
          )}
        </>
      )}
    </section>
  );
}
