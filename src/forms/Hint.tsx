import type { ReactNode } from "react";
import { useZnodeTheme } from "../theme/ZnodeThemeProvider";
import { cx } from "../utils/cx";

export interface HintProps {
  id?: string;
  /** Draw the hint. Default: the theme's `showHints`. When false the text stays for screen readers, so `aria-describedby` keeps working. */
  visible?: boolean;
  as?: "span" | "p" | "div";
  className?: string;
  children: ReactNode;
}

/** A hint line under a field or title (13/18, muted). Info icons and tooltips are not hints and are never hidden. */
export function Hint({ id, visible, as: Tag = "p", className, children }: HintProps) {
  const theme = useZnodeTheme();
  const show = visible ?? theme.showHints;
  return (
    <Tag id={id} className={show ? cx("znc-hint", className) : "znc-sr-only"}>
      {children}
    </Tag>
  );
}
