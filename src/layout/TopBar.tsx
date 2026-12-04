import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { DownOutlined, MenuOutlined } from "@ant-design/icons";
import { cx } from "../utils/cx";
import { initialsOf } from "../utils/a11y";

export interface TopBarProps {
  /** The logo (an <img> or an svg). */
  logo?: ReactNode;
  /** Small text beside the logo, e.g. "Admin" or "Commerce Portal". */
  product?: string;
  homeHref?: string;
  homeLabel?: string;
  /** Usually ShellSearch. */
  center?: ReactNode;
  /** Buttons at the right (Create, Help); ProfileButton last. */
  actions?: ReactNode;
  /** Shows the menu button at the left (phone) and calls this. */
  onMenuClick?: () => void;
  menuLabel?: string;
  className?: string;
}

/** The dark, full-width 50 px top bar of the Admin shell: logo and product, the search in the middle, actions and the profile at the right. */
export function TopBar({ logo, product, homeHref = "/", homeLabel = "Home", center, actions, onMenuClick, menuLabel = "Menu", className }: TopBarProps) {
  return (
    <header className={cx("znc-top-bar", className)}>
      {onMenuClick && (
        <button type="button" className="znc-shell-icon-btn" aria-label={menuLabel} onClick={onMenuClick}>
          <MenuOutlined aria-hidden />
        </button>
      )}
      <a href={homeHref} className="znc-top-logo" aria-label={homeLabel}>
        {logo}
        {product && <span className="znc-top-product">{product}</span>}
      </a>
      <div className="znc-top-center">{center}</div>
      {actions && <div className="znc-top-actions">{actions}</div>}
    </header>
  );
}

export interface ProfileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  name: string;
  /** The line under the name (role, store). */
  role?: string;
  /** Default: from the name. */
  initials?: string;
}

/** The profile button of the top bar: initials circle, name and role, ▾. Use it as a Dropdown trigger. */
export const ProfileButton = forwardRef<HTMLButtonElement, ProfileButtonProps>(function ProfileButton(
  { name, role, initials, className, ...rest },
  ref,
) {
  return (
    <button ref={ref} type="button" aria-haspopup="menu" {...rest} className={cx("znc-profile-btn", className)}>
      <span className="znc-profile-avatar" aria-hidden>
        {initials ?? initialsOf(name)}
      </span>
      <span className="znc-profile-text">
        <span className="znc-profile-name">{name}</span>
        {role && <span className="znc-profile-role">{role}</span>}
      </span>
      <DownOutlined aria-hidden className="znc-profile-chevron" />
    </button>
  );
});

/** A square icon button for the dark top bar (Help, notifications); give it an aria-label. */
export const ShellIconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function ShellIconButton(
  { className, ...rest },
  ref,
) {
  return <button ref={ref} type="button" {...rest} className={cx("znc-shell-icon-btn", className)} />;
});
