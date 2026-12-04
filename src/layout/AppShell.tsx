import type { CSSProperties, ReactNode } from "react";
import { tokens } from "../tokens";
import { PHONE_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import { cx } from "../utils/cx";

export interface AppShellProps {
  /** Usually TopBar. */
  topBar: ReactNode;
  /** Usually Sidebar. */
  sidebar?: ReactNode;
  /** The sidebar is the 72 px icon rail. */
  collapsed?: boolean;
  /** Width of the open sidebar. Default 280 px. */
  sidebarWidth?: number;
  /** Phone: the sidebar is a drawer over the page, shown while this is true. */
  drawerOpen?: boolean;
  onDrawerClose?: () => void;
  /** The drawer backdrop's accessible name. */
  closeDrawerLabel?: string;
  /** Label of the skip link to the content. Default "Skip to content". */
  skipLabel?: string;
  className?: string;
  children: ReactNode;
}

/**
 * The page frame of the Admin: the fixed 50 px top bar, the fixed sidebar under it (280 px, or a 72 px rail), and the content on the page
 * background with 24 px padding. On a phone the sidebar becomes a drawer. A skip link leads to the content.
 */
export function AppShell({
  topBar,
  sidebar,
  collapsed = false,
  sidebarWidth = tokens.layout.sidebarWidth,
  drawerOpen = false,
  onDrawerClose,
  closeDrawerLabel = "Close menu",
  skipLabel = "Skip to content",
  className,
  children,
}: AppShellProps) {
  const phone = useMediaQuery(PHONE_QUERY);
  const width = !sidebar || phone ? 0 : collapsed ? tokens.layout.railWidth : sidebarWidth;
  return (
    <div className={cx("znc-shell", className)} style={{ "--znc-shell-side": `${width}px`, "--znc-shell-side-open": `${sidebarWidth}px` } as CSSProperties}>
      <a href="#znc-main" className="znc-skip">
        {skipLabel}
      </a>
      {topBar}
      {sidebar && (!phone || drawerOpen) && (
        <div className={cx("znc-shell-side", phone && "znc-shell-side--drawer")}>{sidebar}</div>
      )}
      {phone && drawerOpen && <button type="button" className="znc-shell-backdrop" aria-label={closeDrawerLabel} onClick={onDrawerClose} />}
      <main id="znc-main" className="znc-shell-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
