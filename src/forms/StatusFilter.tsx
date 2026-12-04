import { useState } from "react";
import { CheckOutlined } from "@ant-design/icons";
import { Dropdown } from "antd";
import { QuickFilterButton } from "./QuickFilterButton";

export interface FilterOption {
  key: string;
  label: string;
  disabled?: boolean;
}

export interface StatusFilterProps {
  /** The word before the value, e.g. "Status" or "Payment Status". */
  label: string;
  options: FilterOption[];
  /** The chosen key; default the first option. */
  value?: string;
  onChange: (key: string) => void;
  /** Called when the menu opens (load a list only then). */
  onOpen?: () => void;
  id?: string;
}

/**
 * A one-choice quick filter (the Admin's grid views: "Status: All Stores ▾"): a menu with the chosen item in the brand colour and a
 * check mark. "All" is usually the first option and the default.
 */
export function StatusFilter({ label, options, value, onChange, onOpen, id }: StatusFilterProps) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.key === value) ?? options[0];
  return (
    <Dropdown
      trigger={["click"]}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) onOpen?.();
      }}
      placement="bottomLeft"
      menu={{
        selectable: true,
        selectedKeys: current ? [current.key] : [],
        style: { minWidth: 200 },
        items: options.map((o) => ({
          key: o.key,
          disabled: o.disabled,
          label: (
            <span className={o.key === current?.key ? "znc-menu-item znc-menu-item--on" : "znc-menu-item"}>
              {o.label}
              {o.key === current?.key && <CheckOutlined aria-hidden />}
            </span>
          ),
        })),
        onClick: ({ key }) => {
          setOpen(false);
          if (key !== current?.key) onChange(key);
        },
      }}
    >
      <QuickFilterButton id={id} open={open} aria-haspopup="menu" label={label} value={current?.label ?? ""} />
    </Dropdown>
  );
}
