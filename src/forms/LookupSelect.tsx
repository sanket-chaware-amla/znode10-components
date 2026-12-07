import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode, type UIEvent } from "react";
import { Select as AntSelect, Spin } from "antd";
import { selectPopupProps } from "../utils/antd-compat";
import { cx } from "../utils/cx";
import { useFieldControl } from "./field-context";

export interface LookupOption {
  value: string;
  label: string;
}

/** One page of a lookup: `load(q, page, pageSize)` answers the matches and whether more pages follow. */
export interface LookupPage {
  items: LookupOption[];
  hasMore: boolean;
}

export interface LookupSelectLabels {
  noMatches: string;
  loadingMore: string;
  failed: string;
}

export const DEFAULT_LOOKUP_LABELS: LookupSelectLabels = {
  noMatches: "Nothing matches the search.",
  loadingMore: "Loading more…",
  failed: "The list couldn't be loaded. Try again.",
};

interface Loaded {
  items: LookupOption[];
  page: number;
  hasMore: boolean;
}

/**
 * (Internal, shared with RecordSelect.) Paging, debounced search and lazy loading: nothing loads until the list opens; the first page then, the next when the list is scrolled to
 * the end (or does not fill the list yet). Answers to an older search are dropped. Pages are kept per search until `cacheKey` changes.
 */
export function useLookup(load: (q: string, page: number, pageSize: number) => Promise<LookupPage>, pageSize: number, delay: number, cacheKey: unknown) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [state, setState] = useState<{ q: string; loaded: Loaded | null; loading: boolean; more: boolean; failed: boolean }>({ q: "", loaded: null, loading: false, more: false, failed: false });
  const cache = useRef(new Map<string, Loaded>());
  const ticket = useRef(0);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    cache.current.clear();
  }, [cacheKey]);
  useEffect(() => {
    const id = setTimeout(() => setQ(search.trim()), delay);
    return () => clearTimeout(id);
  }, [search, delay]);

  const fetchPage = useCallback(
    async (query: string, page: number, before: Loaded | null) => {
      const mine = ++ticket.current;
      setState((s) => ({ ...s, q: query, loading: page === 1, more: page > 1, failed: false }));
      try {
        const res = await loadRef.current(query, page, pageSize);
        if (mine !== ticket.current) return;
        const loaded = { items: [...(before?.items ?? []), ...res.items], page, hasMore: res.hasMore };
        cache.current.set(query, loaded);
        setState({ q: query, loaded, loading: false, more: false, failed: false });
      } catch {
        if (mine !== ticket.current) return;
        setState((s) => ({ ...s, loading: false, more: false, failed: true }));
      }
    },
    [pageSize],
  );

  // The first page of the current search, once the list is open.
  useEffect(() => {
    if (!open) return;
    const hit = cache.current.get(q);
    if (hit) setState({ q, loaded: hit, loading: false, more: false, failed: false });
    else void fetchPage(q, 1, null);
  }, [open, q, fetchPage]);

  const current = state.q === q ? state.loaded : null;
  const busy = state.loading || state.more;
  const next = useCallback(() => {
    if (current?.hasMore && !busy) void fetchPage(q, current.page + 1, current);
  }, [current, busy, fetchPage, q]);

  return {
    open,
    loaded: current?.items ?? [],
    searching: search.trim() !== "",
    loading: state.loading,
    fetchingMore: state.more,
    failed: state.failed,
    hasMore: !!current?.hasMore,
    next,
    search,
    setSearch,
    onScroll: (event: UIEvent<HTMLDivElement>) => {
      const el = event.currentTarget;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) next();
    },
    onOpenChange: (value: boolean) => {
      setOpen(value);
      if (!value) setSearch("");
    },
  };
}

/**
 * (Internal, shared with RecordSelect.) The list under the select. antd paints each visible row as a plain div with `aria-selected` but no role (the real listbox is a hidden
 * twin for screen readers); the state is taken off the visible rows so they pass axe's aria-allowed-attr. It also asks for the next page
 * while a short page does not fill the list.
 */
export function LookupPopup({
  menu,
  hint,
  footer,
  fetchingMore,
  loadingMoreText,
  wantsMore,
  onNeedMore,
}: {
  menu: ReactElement;
  hint?: string;
  footer?: ReactNode;
  fetchingMore: boolean;
  loadingMoreText: string;
  wantsMore: boolean;
  onNeedMore: () => void;
}) {
  const holder = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const root = holder.current;
    if (!root) return;
    const strip = () => root.querySelectorAll(".ant-select-item-option[aria-selected]").forEach((row) => row.removeAttribute("aria-selected"));
    strip();
    const observer = new MutationObserver(strip);
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-selected"] });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!wantsMore) return;
    // The scroll box: `rc-virtual-list-holder` (antd 5), `<prefix>-select-dropdown-list-holder` (antd 6).
    const list = holder.current?.querySelector<HTMLElement>(".rc-virtual-list-holder, [class$='-list-holder']");
    if (list && list.clientHeight > 0 && list.scrollHeight <= list.clientHeight) onNeedMore();
  });
  return (
    <div ref={holder}>
      {hint && <div className="znc-lookup-hint">{hint}</div>}
      {menu}
      {fetchingMore && (
        <div role="status" className="znc-lookup-more">
          {loadingMoreText}
        </div>
      )}
      {footer && <div className="znc-lookup-footer">{footer}</div>}
    </div>
  );
}

export interface LookupSelectProps {
  /** One value, several (`multiple`), or null. */
  value: string | string[] | null;
  /** Labels of values already known (earlier choices, defaults), so they show without loading their page. */
  knownLabels?: Record<string, string>;
  load: (q: string, page: number, pageSize: number) => Promise<LookupPage>;
  /** The new value and the labels of the chosen options. */
  onChange: (value: string | string[] | null, labels: Record<string, string>) => void;
  multiple?: boolean;
  /** An entry listed first while not searching ("All Stores"). */
  allOption?: LookupOption;
  /** What the search matches, at the top of the list ("Searches Store Name and Store Code."). */
  searchHint?: string;
  placeholder?: string;
  /** Default 10. */
  pageSize?: number;
  /** Wait after the last key before searching, in ms. Default 300. */
  searchDelay?: number;
  /** Change it to drop the kept pages (the list behind the lookup changed). */
  cacheKey?: unknown;
  /** The list is as wide as its longest name (at least the field), so long names show whole. */
  fullNames?: boolean;
  allowClear?: boolean;
  width?: number | string;
  id?: string;
  disabled?: boolean;
  status?: "error";
  "aria-label"?: string;
  "aria-describedby"?: string;
  className?: string;
  labels?: Partial<LookupSelectLabels>;
}

/**
 * Picks records from a long server list (the Admin's lookups): type-ahead with server search, the first page when opened, the next page when
 * the list is scrolled to the end. Nothing loads until the list is opened. One value or several.
 */
export function LookupSelect({
  value,
  knownLabels = {},
  load,
  onChange,
  multiple = false,
  allOption,
  searchHint,
  placeholder,
  pageSize = 10,
  searchDelay = 300,
  cacheKey,
  fullNames,
  allowClear = !multiple,
  width = "100%",
  className,
  labels,
  "aria-label": ariaLabel,
  ...own
}: LookupSelectProps) {
  const l = { ...DEFAULT_LOOKUP_LABELS, ...labels };
  const field = useFieldControl(own);
  const lookup = useLookup(load, pageSize, searchDelay, cacheKey);
  const selected = useMemo(() => (value == null ? [] : Array.isArray(value) ? value : [value]), [value]);
  // Labels of options picked here, so a choice keeps its name after the search is cleared and its page is no longer loaded.
  const picked = useRef<Record<string, string>>({});
  const labelOf = (v: string) => knownLabels[v] ?? picked.current[v] ?? v;

  const options = useMemo(() => {
    // While searching only matches are listed; otherwise the "All" entry comes first and the chosen values are always present.
    if (lookup.searching) return lookup.loaded;
    const list = allOption ? [allOption, ...lookup.loaded.filter((o) => o.value !== allOption.value)] : [...lookup.loaded];
    for (const v of selected) if (!list.some((o) => o.value === v)) list.push({ value: v, label: labelOf(v) });
    return list;
  }, [lookup.loaded, lookup.searching, allOption, selected, knownLabels]);

  const labelsOf = (vals: string[]) => Object.fromEntries(vals.map((v) => [v, options.find((o) => o.value === v)?.label ?? labelOf(v)]));

  return (
    <AntSelect<string | string[] | null>
      {...field}
      mode={multiple ? "multiple" : undefined}
      showSearch
      allowClear={allowClear && !field.disabled}
      value={multiple ? selected : (selected[0] ?? null)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={cx("znc-select znc-lookup", className)}
      style={{ width }}
      popupMatchSelectWidth={fullNames ? false : undefined}
      filterOption={false}
      searchValue={lookup.search}
      onSearch={lookup.setSearch}
      onPopupScroll={lookup.onScroll}
      loading={lookup.loading}
      notFoundContent={lookup.loading ? <Spin size="small" /> : lookup.failed ? l.failed : l.noMatches}
      options={options}
      {...selectPopupProps({
        onOpenChange: lookup.onOpenChange,
        render: (menu) => (
          <LookupPopup menu={menu} hint={searchHint} fetchingMore={lookup.fetchingMore} loadingMoreText={l.loadingMore} wantsMore={lookup.open && lookup.hasMore && !lookup.loading && !lookup.fetchingMore} onNeedMore={lookup.next} />
        ),
      })}
      onChange={(next) => {
        const vals = next == null ? [] : Array.isArray(next) ? next : [next];
        const chosen = labelsOf(vals);
        Object.assign(picked.current, chosen);
        onChange(multiple ? vals : (vals[0] ?? null), chosen);
        lookup.setSearch("");
      }}
    />
  );
}
