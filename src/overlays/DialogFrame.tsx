import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { Button, Modal, version as antdVersion } from "antd";
import { useZnodeTheme } from "../theme/ZnodeThemeProvider";
import { cx } from "../utils/cx";
import { SoftIcon } from "../data-display/EmptyState";

/** antd 6 takes `mask.closable` (its `maskClosable` is deprecated and warns); antd 5 only knows `maskClosable`. */
const ANTD_6 = Number.parseInt(antdVersion, 10) >= 6;
const maskProps = (closable: boolean) => (ANTD_6 ? { mask: { closable } } : { maskClosable: closable }) as Record<string, unknown>;

export interface DialogAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  danger?: boolean;
  /** Focus this button once the dialog has opened. */
  autoFocus?: boolean;
}

export interface DialogFrameProps {
  /** Default true: mount the frame when it should show. */
  open?: boolean;
  title: string;
  subtitle?: ReactNode;
  /** A soft icon badge before the title. */
  badge?: { icon: ReactNode; tone?: "brand" | "danger" };
  cancelLabel?: string;
  onCancel: () => void;
  /** The main button (right-most, filled). Leave out for a dialog with nothing to confirm. */
  primary?: DialogAction;
  /** A second choice between Cancel and the main button (bordered). */
  secondary?: DialogAction;
  /** A × at the right of the title row; this text is its accessible name. */
  closeLabel?: string;
  /** A note at the left of the footer (e.g. "3 of 5 filled"). */
  footerStart?: ReactNode;
  /** Extra parts of the footer, before Cancel. */
  footerExtra?: ReactNode;
  /** Parts at the right of the title row. */
  headerExtra?: ReactNode;
  /** px. Default 560. */
  width?: number;
  /** A click on the backdrop closes it. Default false: only Esc and Cancel do. */
  maskClosable?: boolean;
  /** Esc closes it (calls onCancel). Default true; false where Cancel is a destructive choice. */
  keyboard?: boolean;
  /** Distance from the top instead of centred. */
  top?: number;
  bodyStyle?: CSSProperties;
  getContainer?: false | (() => HTMLElement);
  zIndex?: number;
  className?: string;
  children: ReactNode;
}

/**
 * The one dialog structure of the Admin: a header with an optional badge, the title and a line under it; a divider; the body; then the footer at
 * the bottom right with Cancel (bordered) and the main button. Centred. A backdrop click does not close it. On close, focus goes back to the
 * element that opened it. The theme's variables are repeated inside, because the dialog renders outside the page.
 */
export function DialogFrame({
  open = true,
  title,
  subtitle,
  badge,
  cancelLabel = "Cancel",
  onCancel,
  primary,
  secondary,
  closeLabel,
  footerStart,
  footerExtra,
  headerExtra,
  width = 560,
  maskClosable = false,
  keyboard = true,
  top,
  bodyStyle,
  getContainer,
  zIndex,
  className,
  children,
}: DialogFrameProps) {
  const theme = useZnodeTheme();
  const titleId = useId();
  const primaryRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    opener.current = typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      const target = opener.current;
      window.setTimeout(() => {
        if (target?.isConnected && !target.hasAttribute("disabled")) target.focus();
      }, 0);
    };
  }, [open]);

  const button = (action: DialogAction, filled: boolean) => (
    <Button
      type={filled ? "primary" : "default"}
      danger={action.danger}
      disabled={action.disabled}
      loading={action.loading}
      ref={filled ? primaryRef : undefined}
      onClick={action.onClick}
    >
      {action.label}
    </Button>
  );

  return (
    <Modal
      open={open}
      title={title}
      width={width}
      centered={top === undefined}
      style={top === undefined ? undefined : { top }}
      {...maskProps(maskClosable)}
      closable={false}
      keyboard={keyboard}
      footer={null}
      getContainer={getContainer}
      zIndex={zIndex}
      onCancel={onCancel}
      afterOpenChange={(opened) => {
        if (opened && primary?.autoFocus) primaryRef.current?.focus();
      }}
      // The frame draws its own header, body and footer; styles.css clears antd's padding and header (works in antd 5 and 6).
      wrapClassName="znc-modal-wrap"
    >
      <div className={cx("znc-root", "znc-dialog", className)} style={theme.vars as CSSProperties} aria-labelledby={titleId}>
        <header className="znc-dialog-header">
          <div className="znc-dialog-heading">
            {badge && (
              <SoftIcon size={36} iconSize={18} tone={badge.tone}>
                {badge.icon}
              </SoftIcon>
            )}
            <div className="znc-dialog-titles">
              <h2 id={titleId} className="znc-dialog-title">
                {title}
              </h2>
              {subtitle && <p className="znc-dialog-subtitle">{subtitle}</p>}
            </div>
          </div>
          <div className="znc-dialog-header-extra">
            {headerExtra}
            {closeLabel && <Button type="text" aria-label={closeLabel} title={closeLabel} icon={<CloseOutlined aria-hidden />} onClick={onCancel} />}
          </div>
        </header>
        <div className="znc-dialog-body" style={bodyStyle}>
          {children}
        </div>
        <footer className={cx("znc-dialog-footer", !!footerStart && "znc-dialog-footer--split")}>
          {footerStart}
          <div className="znc-dialog-actions">
            {footerExtra}
            <Button type={primary ? "default" : "primary"} onClick={onCancel}>
              {cancelLabel}
            </Button>
            {secondary && button(secondary, false)}
            {primary && button(primary, true)}
          </div>
        </footer>
      </div>
    </Modal>
  );
}
