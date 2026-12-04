import { forwardRef, type ComponentProps, type ComponentRef } from "react";
import { Button as AntButton } from "antd";
import { cx } from "../utils/cx";

export type ButtonKind = "primary" | "secondary" | "tertiary" | "link" | "danger";

export type ButtonProps = Omit<ComponentProps<typeof AntButton>, "type" | "danger" | "variant"> & {
  /**
   * The Admin's three button roles: `primary` (filled, the one main action), `secondary` (outlined, supporting actions, the default),
   * `tertiary` (text button), plus `link` and `danger` (filled red, destructive confirm).
   */
  kind?: ButtonKind;
};

const TYPE: Record<ButtonKind, "primary" | "default" | "text" | "link"> = {
  primary: "primary",
  secondary: "default",
  tertiary: "text",
  link: "link",
  danger: "primary",
};

/** A button in the brand colours (antd Button themed by createAntdTheme); `htmlType`, `icon`, `loading`, `href` all work. */
export const Button = forwardRef<ComponentRef<typeof AntButton>, ButtonProps>(function Button({ kind = "secondary", className, ...props }, ref) {
  return <AntButton ref={ref} {...props} type={TYPE[kind]} danger={kind === "danger"} className={cx("znc-button", `znc-button--${kind}`, className)} />;
});
