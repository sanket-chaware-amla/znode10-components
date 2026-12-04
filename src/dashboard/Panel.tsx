import { useId, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { HelpTip } from "../forms/HelpTip";
import { defaultRenderLink, type RenderLink } from "../navigation/link";

export interface PanelProps {
  title: ReactNode;
  /** Links or controls at the right of the title; they wrap under it when they do not fit. */
  extra?: ReactNode;
  /** What data the panel shows: an ⓘ beside the title with this text. */
  help?: { label?: string; text: string };
  /** The title sits above the panel on the page (like a section heading); the panel is still named by it. */
  titleOutside?: boolean;
  /** A footer row with a top border (PanelFooterLink). */
  footer?: ReactNode;
  headingLevel?: 2 | 3;
  className?: string;
  children: ReactNode;
}

/**
 * A dashboard widget (the Admin's Panel): a white card with the subtle border, a heading row (15 px semibold) with optional help and links,
 * then the content. Each panel loads, fails and retries on its own: put LoadingBlock, ErrorBanner (in PanelBody) or EmptyState inside.
 */
export function Panel({ title, extra, help, titleOutside = false, footer, headingLevel = 2, className, children }: PanelProps) {
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  const heading = (
    <div className="znc-panel-heading">
      <Heading id={id} className={titleOutside ? "znc-panel-title znc-panel-title--outside" : "znc-panel-title"}>
        {title}
      </Heading>
      {help && <HelpTip text={help.text} label={help.label} placement="bottom" />}
    </div>
  );
  return (
    <>
      {titleOutside && heading}
      <section aria-labelledby={id} className={cx("znc-panel", className)}>
        {titleOutside ? (
          extra && <div className="znc-panel-head znc-panel-head--end">{extra}</div>
        ) : (
          <div className="znc-panel-head">
            {heading}
            {extra}
          </div>
        )}
        {children}
        {footer && <div className="znc-panel-footer">{footer}</div>}
      </section>
    </>
  );
}

/** Content inside a Panel with its side and bottom padding. */
export function PanelBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("znc-panel-body", className)}>{children}</div>;
}

/** A short muted note at the bottom of a panel. */
export function PanelNote({ children }: { children: ReactNode }) {
  return <p className="znc-panel-note">{children}</p>;
}

/** "View All Accounts →" at the right of a panel footer. */
export function PanelFooterLink({ href, children, renderLink = defaultRenderLink }: { href: string; children: ReactNode; renderLink?: RenderLink }) {
  return renderLink({
    href,
    className: "znc-panel-link",
    children: (
      <>
        {children} <span aria-hidden="true">→</span>
      </>
    ),
  });
}
