import type { CSSProperties, ReactElement, ReactNode } from "react";
import { version as antdVersion } from "antd";

/**
 * The few props whose names changed between antd 5 and 6 (internal, not exported). Each helper returns the right name for the antd the
 * app has installed, spread into the component: `<Popover {...popoverBodyStyle({ padding: 0 })} />`.
 */
export const ANTD_6 = Number.parseInt(antdVersion, 10) >= 6;

type Props = Record<string, unknown>;

/** The inner box of a Popover or Tooltip: `styles.body` (antd 6), `overlayInnerStyle` (antd 5). */
export const popoverBodyStyle = (style: CSSProperties): Props => (ANTD_6 ? { styles: { body: style } } : { overlayInnerStyle: style });

/** A Select's list wrapper and open callback: `popupRender` / `onOpenChange` (antd 6), `dropdownRender` / `onDropdownVisibleChange` (antd 5). */
export function selectPopupProps({ render, onOpenChange }: { render?: (menu: ReactElement) => ReactNode; onOpenChange?: (open: boolean) => void }): Props {
  if (ANTD_6) return { ...(render ? { popupRender: render } : null), ...(onOpenChange ? { onOpenChange } : null) };
  return { ...(render ? { dropdownRender: render } : null), ...(onOpenChange ? { onDropdownVisibleChange: onOpenChange } : null) };
}

/** A class on a picker's popup: `classNames.popup.root` (antd 6), `popupClassName` (antd 5). */
export const pickerPopupClass = (className: string): Props => (ANTD_6 ? { classNames: { popup: { root: className } } } : { popupClassName: className });
