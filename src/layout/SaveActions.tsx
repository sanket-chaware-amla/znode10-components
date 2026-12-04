import { DownOutlined, LoadingOutlined } from "@ant-design/icons";
import { Button, Dropdown, Space, Tooltip, type MenuProps } from "antd";
import { PHONE_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import { cx } from "../utils/cx";

/** Which save action is running: Save, Save & Close, or another button of the page (Save & Publish). */
export type SaveBusy = "save" | "close" | "other" | null;

export interface SaveActionsLabels {
  save: string;
  saveClose: string;
  saving: string;
  saveNote: string;
  saveCloseNote: string;
  options: string;
}

export const DEFAULT_SAVE_ACTIONS_LABELS: SaveActionsLabels = {
  save: "Save",
  saveClose: "Save & Close",
  saving: "Saving…",
  saveNote: "Keeps this page open.",
  saveCloseNote: "Goes back to the list.",
  options: "Save options",
};

export interface SaveActionsProps {
  /** Runs the save; `close` is true for Save & Close (the page leaves after a successful save). */
  onSave: (close: boolean) => void;
  /** The running action: only the clicked one shows progress, the others wait. */
  busy?: SaveBusy;
  /** Nothing to save (the page failed to load, or no write access). */
  disabled?: boolean;
  /** The tooltip while disabled ("The current role has no access to this action."). */
  disabledReason?: string;
  /** More actions listed after Save and Save & Close in the same menu (Print, Cancel Order). Their own onClick runs. */
  extraItems?: MenuProps["items"];
  labels?: Partial<SaveActionsLabels>;
}

function MenuItem({ title, note, busy }: { title: string; note: string; busy: boolean }) {
  return (
    <span className="znc-save-item">
      <span className="znc-save-item-title">
        {busy && <LoadingOutlined aria-hidden className="znc-save-item-spin" />}
        {title}
      </span>
      {/* Hidden from the item's name, so the items are still named "Save" and "Save & Close". */}
      <span aria-hidden="true" className="znc-save-item-note">
        {note}
      </span>
    </span>
  );
}

/**
 * The save control of an Add or Manage page header (the Admin's split button): Save & Close is the main button and Save sits in the arrow menu
 * beside it. On a phone it fills the row with 44 px targets. The page decides whether to show it (write access, anything to save).
 */
export function SaveActions({ onSave, busy = null, disabled = false, disabledReason, extraItems = [], labels }: SaveActionsProps) {
  const l = { ...DEFAULT_SAVE_ACTIONS_LABELS, ...labels };
  const phone = useMediaQuery(PHONE_QUERY);
  return (
    // A disabled button fires no hover events, so the reason is a Tooltip on the wrapper.
    <Tooltip title={disabled && disabledReason ? disabledReason : undefined}>
      <span className={cx("znc-save-actions", phone && "znc-save-actions--phone")}>
        <Space.Compact block={phone}>
          <Button type="primary" className="znc-save-main" disabled={disabled || (busy !== null && busy !== "close")} loading={busy === "close"} onClick={() => onSave(true)}>
            {busy === "close" ? l.saving : l.saveClose}
          </Button>
          <Dropdown
            trigger={["click"]}
            disabled={disabled || busy !== null}
            menu={{
              items: [
                { key: "save", label: <MenuItem title={busy === "save" ? l.saving : l.save} note={l.saveNote} busy={busy === "save"} /> },
                { key: "close", label: <MenuItem title={l.saveClose} note={l.saveCloseNote} busy={false} /> },
                ...(extraItems.length ? [{ type: "divider" as const }, ...extraItems] : []),
              ],
              style: { minWidth: 220 },
              onClick: ({ key }) => {
                if (key === "save" || key === "close") onSave(key === "close");
              },
            }}
          >
            <Button type="primary" title={l.options} aria-label={l.options} className="znc-save-more" icon={<DownOutlined />} loading={busy === "save"} disabled={disabled || busy !== null} />
          </Dropdown>
        </Space.Compact>
      </span>
    </Tooltip>
  );
}
