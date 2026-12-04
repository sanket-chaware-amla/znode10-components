import { useState } from "react";
import { initialsOf } from "../utils/a11y";
import { cx } from "../utils/cx";

export interface AvatarProps {
  /** The name; initials come from it and it is the image's alt text. */
  name: string;
  /** Picture; falls back to the initials if it does not load. */
  src?: string;
  /** px. Default 28 (grid rows). */
  size?: number;
  /** Background behind the initials. Default the brand Primary. */
  color?: string;
  shape?: "square" | "circle";
  className?: string;
}

/** The initials tile of grid rows and lists (the Admin's grid avatar): white initials on the brand colour, or a picture. */
export function Avatar({ name, src, size = 28, color, shape = "square", className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.42)), background: color };
  if (src && !failed)
    return <img src={src} alt={name} className={cx("znc-avatar", `znc-avatar--${shape}`, className)} style={style} onError={() => setFailed(true)} />;
  return (
    <span className={cx("znc-avatar", `znc-avatar--${shape}`, className)} style={style} aria-hidden="true">
      {initialsOf(name)}
    </span>
  );
}

/** A muted dash for a missing value; `label` is what a screen reader hears ("No customer"). */
export function EmptyValue({ label }: { label: string }) {
  return (
    <span className="znc-empty-value" title={label}>
      <span aria-hidden="true">–</span>
      <span className="znc-sr-only">{label}</span>
    </span>
  );
}
