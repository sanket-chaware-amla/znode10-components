import { DownOutlined, GlobalOutlined } from "@ant-design/icons";
import { Button, Dropdown, Popover } from "antd";
import { PopupScope } from "../theme/popup-scope";

export interface LocaleOption {
  value: string;
  label: string;
}

export interface LocaleControlProps {
  /** The Locale shown when it cannot be changed (or before the options load). */
  name?: string | null;
  /** Number of active Locales; fewer than two (or unknown) hides the read-only control. */
  count?: number | null;
  /** The sentence the read-only popover shows ("The Locale can be changed once the Product exists."). */
  note?: string;
  /** With `onChange`: the Locales to switch between. */
  options?: LocaleOption[];
  value?: string;
  onChange?: (value: string) => void;
  /** The button's accessible name; default "Locale: {name}". */
  chipLabel?: (name: string) => string;
  /** The read-only popover's title; default "Locale: {name}". */
  noteTitle?: (name: string) => string;
}

/**
 * The Locale of a page header (the Admin's Add and Manage pages): a globe and the Locale name in bold, with no box.
 *  - With `options` and `onChange` a chevron opens the list of Locales.
 *  - Otherwise the same look without the chevron, hidden when fewer than two Locales are active; a click opens a small popover with `note`.
 */
export function LocaleControl({ name, count, note, options, value, onChange, chipLabel = (n) => `Locale: ${n}`, noteTitle = (n) => `Locale: ${n}` }: LocaleControlProps) {
  if (options && onChange) {
    if (options.length === 0) return null;
    const current = options.find((o) => o.value === value)?.label ?? name?.trim() ?? "";
    return (
      <Dropdown
        trigger={["click"]}
        menu={{ items: options.map((o) => ({ key: o.value, label: o.label })), selectable: true, selectedKeys: value ? [value] : [], onClick: ({ key }) => onChange(String(key)) }}
      >
        <Button type="text" icon={<GlobalOutlined aria-hidden />} aria-label={chipLabel(current)} className="znc-locale">
          {current} <DownOutlined aria-hidden />
        </Button>
      </Dropdown>
    );
  }

  const shown = name?.trim();
  if (!shown || count == null || count < 2) return null;
  return (
    <Popover trigger="click" placement="bottomRight" title={noteTitle(shown)} content={<PopupScope className="znc-locale-note">{note}</PopupScope>}>
      <Button type="text" icon={<GlobalOutlined aria-hidden />} aria-label={chipLabel(shown)} className="znc-locale">
        {shown}
      </Button>
    </Popover>
  );
}
