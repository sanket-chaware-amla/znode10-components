import { forwardRef, type ButtonHTMLAttributes } from "react";
import { DownOutlined } from "@ant-design/icons";
import { cx } from "../utils/cx";

export interface QuickFilterButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  /** The current choice, in bold. */
  value: string;
  /** The menu it opens is open (brand-coloured border). */
  open?: boolean;
}

/**
 * The look of every quick filter (the Admin's Dashboard and grid filters): a grey-bordered 32 px button, "Label: **Value** ▾".
 * It shows a current choice, so it looks like a value you can change. Use it as the trigger of a Dropdown or Popover.
 */
export const QuickFilterButton = forwardRef<HTMLButtonElement, QuickFilterButtonProps>(function QuickFilterButton(
  { label, value, open, className, ...rest },
  ref,
) {
  return (
    <button ref={ref} type="button" aria-expanded={open} {...rest} className={cx("znc-quick-filter", open && "znc-quick-filter--open", className)}>
      <span className="znc-quick-filter-label">{label}:</span>
      <b className="znc-quick-filter-value">{value}</b>
      <DownOutlined aria-hidden className="znc-quick-filter-caret" />
    </button>
  );
});
