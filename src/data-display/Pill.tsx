import type { ReactNode } from "react";
import { isHex } from "../theme/color";
import { cx } from "../utils/cx";
import type { Tone } from "../utils/status";

export interface PillProps {
  tone?: Tone;
  /** Exact colours (for example configured per status); both must be #rrggbb, else the tone is used. */
  colors?: { background: string; text: string } | null;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * The status pill of the Admin: text on a light tint of the status colour, 22 px high, 12 px semibold, fully rounded, no dot (the words carry
 * the status, so it reads without colour). `success`, `info`, `secondary`, `tertiary` and `subtle` follow the brand.
 */
export function Pill({ tone = "neutral", colors, icon, className, children }: PillProps) {
  const custom = colors && isHex(colors.background) && isHex(colors.text) ? { background: colors.background, color: colors.text } : undefined;
  return (
    <span className={cx("znc-pill", `znc-pill--${tone}`, className)} style={custom}>
      {icon && <span aria-hidden>{icon}</span>}
      {children}
    </span>
  );
}
