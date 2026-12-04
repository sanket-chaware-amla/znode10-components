import { useState } from "react";
import { CloseCircleFilled, DownOutlined, SearchOutlined } from "@ant-design/icons";
import { Dropdown } from "antd";

export interface SearchType {
  key: string;
  label: string;
}

export interface ShellSearchProps {
  placeholder: string;
  /** Run the search (Enter). */
  onSearch: (text: string, type?: string) => void;
  /** What to search in ("Orders", "Customers"); a chooser appears before the box when given. */
  types?: SearchType[];
  type?: string;
  onTypeChange?: (key: string) => void;
  clearLabel?: string;
  /** The search region's accessible name. Default "Search". */
  label?: string;
}

/** The global search in the dark top bar (the Admin's GlobalSearch): an optional type chooser, the magnifier, the box and a clear cross. */
export function ShellSearch({ placeholder, onSearch, types, type, onTypeChange, clearLabel = "Clear search", label = "Search" }: ShellSearchProps) {
  const [text, setText] = useState("");
  const current = types?.find((t) => t.key === type) ?? types?.[0];
  return (
    <form
      role="search"
      aria-label={label}
      className="znc-shell-search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(text.trim(), current?.key);
      }}
    >
      {types && types.length > 0 && (
        <>
          <Dropdown
            trigger={["click"]}
            menu={{ items: types.map((t) => ({ key: t.key, label: t.label })), selectable: true, selectedKeys: current ? [current.key] : [], onClick: ({ key }) => onTypeChange?.(key) }}
          >
            <button type="button" className="znc-shell-search-type" aria-haspopup="menu">
              {current?.label} <DownOutlined aria-hidden />
            </button>
          </Dropdown>
          <span className="znc-shell-search-divider" aria-hidden />
        </>
      )}
      <SearchOutlined aria-hidden className="znc-shell-search-icon" />
      <input type="search" className="znc-shell-search-input" value={text} placeholder={placeholder} aria-label={placeholder} onChange={(e) => setText(e.target.value)} />
      {text && (
        <button type="button" className="znc-shell-search-clear" aria-label={clearLabel} onClick={() => setText("")}>
          <CloseCircleFilled aria-hidden />
        </button>
      )}
    </form>
  );
}
