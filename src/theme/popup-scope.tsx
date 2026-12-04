import type { CSSProperties, ReactNode } from "react";
import { cx } from "../utils/cx";
import { useZnodeTheme } from "./ZnodeThemeProvider";

/**
 * Popovers and pickers render in a portal outside `.znc-root`, where the provider's brand variables do not reach. Wrapping a popup's
 * content in PopupScope puts the same `--znc-*` variables on it, so the popup follows the brand (internal).
 */
export function PopupScope({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const { vars } = useZnodeTheme();
  return (
    <div className={cx("znc-popup", className)} style={{ ...(vars as CSSProperties), ...style }}>
      {children}
    </div>
  );
}

/** The theme variables as CSS text for one selector (a picker popup whose content cannot be wrapped). Values never hold `{ } < >`. */
export function usePopupVarsCss(selector: string): string {
  const { vars } = useZnodeTheme();
  const body = Object.entries(vars)
    .map(([name, value]) => `${name}:${String(value).replace(/[{}<>;]/g, "")}`)
    .join(";");
  return `${selector}{${body}}`;
}
