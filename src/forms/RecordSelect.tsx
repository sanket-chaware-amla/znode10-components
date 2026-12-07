import { useMemo, useRef, type ReactNode } from "react";
import { Select as AntSelect, Spin } from "antd";
import { AppstoreOutlined, CheckOutlined } from "@ant-design/icons";
import { pickerPopupClass, selectPopupProps } from "../utils/antd-compat";
import { cx } from "../utils/cx";
import { useFieldControl } from "./field-context";
import { DEFAULT_LOOKUP_LABELS, LookupPopup, useLookup, type LookupSelectLabels } from "./LookupSelect";

/** One record in a RecordSelect list. */
export interface RecordOption {
  value: string;
  /** The name: the row's title and the text shown in the box once chosen. */
  label: string;
  /** The line under the name ("Code: alpha01"). */
  description?: ReactNode;
  /** A short outlined tag on the right ("B Store", the account's Store). */
  tag?: string;
  /** Records listed under this one, indented with a connector (a Store's B Stores). */
  children?: RecordOption[];
  /** Replaces the initials tile; `false` shows none. */
  avatar?: ReactNode | false;
  disabled?: boolean;
}

/** One page of a RecordSelect: `load(q, page, pageSize)` answers the matches and whether more pages follow. */
export interface RecordPage {
  items: RecordOption[];
  hasMore: boolean;
}

/** The entry listed first while not searching ("All Stores"), with an icon tile instead of initials. */
export interface RecordAllOption {
  value: string;
  label: string;
  /** Default an apps icon. */
  icon?: ReactNode;
}

export interface RecordSelectProps {
  value: string | null;
  /** Labels of values already known (an earlier choice, a default), so they show without loading their page. */
  knownLabels?: Record<string, string>;
  load: (q: string, page: number, pageSize: number) => Promise<RecordPage>;
  /** The new value, its label and the chosen record (null for the All entry or a clear). */
  onChange: (value: string | null, label: string | null, record: RecordOption | null) => void;
  /** A label inside the box before the value ("Store:"). */
  prefix?: ReactNode;
  allOption?: RecordAllOption;
  /** A note under the list ("Search by Store Name or Store Code."). */
  footerHint?: ReactNode;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  /** Shown in the box while the list is open, in place of the value ("Search Stores"). Default the placeholder. */
  searchPlaceholder?: string;
  /** Default 20. */
  pageSize?: number;
  /** Wait after the last key before searching, in ms. Default 300. */
  searchDelay?: number;
  /** Change it to drop the kept pages (the list behind it changed, such as the Store of an Account picker). */
  cacheKey?: unknown;
  /** Width of the box. Default 100%. */
  width?: number | string;
  /** Width of the list in px; default the box's width. */
  popupWidth?: number;
  allowClear?: boolean;
  id?: string;
  disabled?: boolean;
  status?: "error";
  "aria-label"?: string;
  "aria-describedby"?: string;
  className?: string;
  labels?: Partial<LookupSelectLabels>;
}

interface Row {
  value: string;
  label: string;
  record: RecordOption | null;
  depth: number;
  all?: RecordAllOption;
  disabled?: boolean;
}

/** Initials of a record: the first letters of its first two words, or the first two letters of a one-word name. */
export function recordInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return (words[0]![0]! + words[1]![0]!).toUpperCase();
}

function flatten(items: RecordOption[], depth = 0, out: Row[] = []): Row[] {
  for (const record of items) {
    out.push({ value: record.value, label: record.label, record, depth, disabled: record.disabled });
    if (record.children?.length) flatten(record.children, depth + 1, out);
  }
  return out;
}

function RecordRow({ row, selected }: { row: Row; selected: boolean }) {
  const { record, all } = row;
  const lead = all ? (
    <span className="znc-record-tile znc-record-tile--all" aria-hidden="true">
      {all.icon ?? <AppstoreOutlined />}
    </span>
  ) : record?.avatar === false ? null : (
    (record?.avatar ?? (
      <span className="znc-record-tile" aria-hidden="true">
        {recordInitials(row.label)}
      </span>
    ))
  );
  return (
    <div className={cx("znc-record-row", all && "znc-record-row--all", selected && "znc-record-row--on")} style={row.depth ? { paddingInlineStart: (row.depth - 1) * 28 + 28 } : undefined}>
      {row.depth > 0 && <span className="znc-record-branch" aria-hidden="true" />}
      {lead}
      <span className="znc-record-text">
        <span className="znc-record-name">{row.label}</span>
        {record?.description != null && <span className="znc-record-desc">{record.description}</span>}
      </span>
      {record?.tag && <span className="znc-record-tag">{record.tag}</span>}
      {selected && <CheckOutlined className="znc-record-check" aria-hidden="true" />}
    </div>
  );
}

/**
 * Picks one record from a long server list with rich rows (the Commerce Portal's Store and Account pickers): an initials tile, the name, a
 * line under it, an optional tag and nested records (a Store's B Stores). A label can sit inside the box ("Store:"), an All entry comes first
 * and a note sits under the list. Type-ahead with server search; nothing loads until the list opens, then the next page loads as the list is
 * scrolled to the end.
 */
export function RecordSelect({
  value,
  knownLabels = {},
  load,
  onChange,
  prefix,
  allOption,
  footerHint,
  placeholder,
  searchPlaceholder = placeholder,
  pageSize = 20,
  searchDelay = 300,
  cacheKey,
  width = "100%",
  popupWidth,
  allowClear = false,
  className,
  labels,
  "aria-label": ariaLabel,
  ...own
}: RecordSelectProps) {
  const l = { ...DEFAULT_LOOKUP_LABELS, ...labels };
  const field = useFieldControl(own);
  const lookup = useLookup(load as (q: string, page: number, pageSize: number) => Promise<RecordPage>, pageSize, searchDelay, cacheKey);
  // Labels of records picked here, so a choice keeps its name after the search is cleared and its page is no longer loaded.
  const picked = useRef<Record<string, string>>({});
  const labelOf = (v: string) => (allOption?.value === v ? allOption.label : (knownLabels[v] ?? picked.current[v] ?? v));

  const rows = useMemo(() => {
    const list = flatten(lookup.loaded as RecordOption[]);
    if (lookup.searching) return list;
    const all: Row[] = allOption ? [{ value: allOption.value, label: allOption.label, record: null, depth: 0, all: allOption }] : [];
    const rest = list.filter((r) => r.value !== allOption?.value);
    if (value != null && value !== allOption?.value && !rest.some((r) => r.value === value)) rest.push({ value, label: labelOf(value), record: { value, label: labelOf(value) }, depth: 0 });
    return [...all, ...rest];
  }, [lookup.loaded, lookup.searching, allOption, value, knownLabels]);

  const byValue = useMemo(() => new Map(rows.map((r) => [r.value, r])), [rows]);
  const options = rows.map((r) => ({ value: r.value, label: r.label, disabled: r.disabled }));

  return (
    <AntSelect<string | null>
      {...field}
      showSearch
      allowClear={allowClear && !field.disabled}
      // While open the box is a search box: the value steps aside for the search placeholder (the chosen row keeps its tick).
      value={lookup.open ? null : value}
      prefix={prefix != null ? <span className="znc-record-prefix">{prefix}</span> : undefined}
      placeholder={lookup.open ? searchPlaceholder : placeholder}
      aria-label={ariaLabel}
      className={cx("znc-select znc-lookup znc-record-select", className)}
      {...pickerPopupClass("znc-record-popup")}
      style={{ width }}
      popupMatchSelectWidth={popupWidth ?? true}
      filterOption={false}
      searchValue={lookup.search}
      onSearch={lookup.setSearch}
      onPopupScroll={lookup.onScroll}
      loading={lookup.loading}
      listItemHeight={44}
      listHeight={312}
      notFoundContent={lookup.loading ? <Spin size="small" /> : lookup.failed ? l.failed : l.noMatches}
      options={options}
      optionRender={(option) => {
        const row = byValue.get(String(option.value));
        return row ? <RecordRow row={row} selected={row.value === value} /> : option.label;
      }}
      {...selectPopupProps({
        onOpenChange: lookup.onOpenChange,
        render: (menu) => (
          <LookupPopup
            menu={menu}
            footer={footerHint}
            fetchingMore={lookup.fetchingMore}
            loadingMoreText={l.loadingMore}
            wantsMore={lookup.open && lookup.hasMore && !lookup.loading && !lookup.fetchingMore}
            onNeedMore={lookup.next}
          />
        ),
      })}
      onChange={(next) => {
        const v = next ?? null;
        const row = v == null ? undefined : byValue.get(v);
        const label = v == null ? null : (row?.label ?? labelOf(v));
        if (v != null && label != null) picked.current[v] = label;
        onChange(v, label, row?.record ?? null);
        lookup.setSearch("");
      }}
    />
  );
}
