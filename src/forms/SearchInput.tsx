import { useId, useState } from "react";
import { CloseCircleFilled, InfoCircleOutlined, SearchOutlined } from "@ant-design/icons";
import { Input, Tooltip } from "antd";

export interface SearchInputProps {
  /** Placeholder and accessible name, e.g. "Search Accounts". */
  placeholder: string;
  /** What the search looks in; shown behind an ⓘ in the box and read as the box's description. */
  hint?: string;
  /** Controlled text; leave out for an uncontrolled box (`defaultValue`). */
  value?: string;
  defaultValue?: string;
  onChange?: (text: string) => void;
  /** Runs on Enter, on the magnifier, when the box loses focus with new text, and with "" when the box is cleared. */
  onSearch: (text: string) => void;
  maxLength?: number;
  /** Width in px. Default 320. */
  width?: number;
  runSearchLabel?: string;
  clearLabel?: string;
  id?: string;
}

/**
 * The search box of every grid (the Admin's DataGrid toolbar): the magnifier runs the search, an ⓘ explains what is searched,
 * and the clear cross empties it. The search is committed on Enter, on blur and on the magnifier, never on every key.
 */
export function SearchInput({
  placeholder,
  hint,
  value,
  defaultValue = "",
  onChange,
  onSearch,
  maxLength,
  width = 320,
  runSearchLabel = "Search",
  clearLabel = "Clear search",
  id,
}: SearchInputProps) {
  const autoId = useId();
  const hintId = `${id ?? autoId}-hint`;
  const [inner, setInner] = useState(defaultValue);
  const [committed, setCommitted] = useState(value ?? defaultValue);
  const text = value ?? inner;
  const commit = (next: string) => {
    const trimmed = next.trim();
    setCommitted(trimmed);
    onSearch(trimmed);
  };

  return (
    <span className="znc-search" style={{ width, maxWidth: "100%" }}>
      <Input
        id={id}
        value={text}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-describedby={hint ? hintId : undefined}
        maxLength={maxLength}
        allowClear={{ clearIcon: <CloseCircleFilled role="img" aria-label={clearLabel} /> }}
        prefix={
          <button type="button" className="znc-icon-plain" aria-label={runSearchLabel} onClick={() => commit(text)}>
            <SearchOutlined aria-hidden />
          </button>
        }
        suffix={
          hint ? (
            <Tooltip title={hint} placement="bottomRight">
              <span className="znc-icon-plain" role="img" aria-label={hint} tabIndex={0}>
                <InfoCircleOutlined aria-hidden />
              </span>
            </Tooltip>
          ) : undefined
        }
        onChange={(event) => {
          const next = event.target.value;
          setInner(next);
          onChange?.(next);
          if (!next) commit("");
        }}
        onPressEnter={() => commit(text)}
        onBlur={() => {
          if (text.trim() !== committed) commit(text);
        }}
      />
      {hint && (
        <span id={hintId} className="znc-sr-only">
          {hint}
        </span>
      )}
    </span>
  );
}
