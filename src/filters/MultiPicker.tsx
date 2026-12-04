import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { Button, Input, Popover, Spin, type InputRef } from "antd";
import { DownOutlined, RightOutlined, SearchOutlined } from "@ant-design/icons";
import { QuickFilterButton } from "../forms/QuickFilterButton";
import { PopupScope } from "../theme/popup-scope";
import { popoverBodyStyle } from "../utils/antd-compat";
import { cx } from "../utils/cx";
import { formatCount } from "../utils/format";

/** One row of the tree. A row whose parent is missing (or empty) is a top row. */
export interface PickerNode {
  id: string;
  label: string;
  /** Shown on the second line ("Code: AMLA-D"). */
  code?: string | null;
  parentId?: string | null;
}

/** One chosen row: the id and the name to show without loading the row. */
export interface PickerChoice {
  id: string;
  label: string;
}

type Mark = "on" | "part" | "off";

export interface MultiPickerLabels {
  /** The panel's accessible name. */
  choose: (title: string) => string;
  total: (total: string, title: string) => string;
  chosenTotal: (count: number, total: string, title: string) => string;
  chosenCount: (count: number) => string;
  show: string;
  all: string;
  selected: (count: number) => string;
  failed: (title: string) => string;
  nothingChosen: string;
  noMatch: string;
  showAll: (count: number, name: string) => string;
  loadMore: string;
  cap: (cap: number) => string;
  capShort: (cap: number) => string;
  clearAll: string;
  cancel: string;
  apply: string;
  applyCount: (count: number) => string;
  collapse: (name: string) => string;
  expand: (name: string) => string;
  kids: (count: number) => string;
  kidsChosen: (chosen: number, count: number) => string;
  code: (code: string) => string;
}

export const DEFAULT_MULTI_PICKER_LABELS: MultiPickerLabels = {
  choose: (title) => `Choose ${title}`,
  total: (total, title) => `${total} ${title}`,
  chosenTotal: (count, total, title) => `${count} chosen · ${total} ${title}`,
  chosenCount: (count) => `${count} chosen`,
  show: "Show",
  all: "All",
  selected: (count) => `Chosen (${count})`,
  failed: (title) => `${title} couldn't be loaded. Try again.`,
  nothingChosen: "Nothing chosen yet.",
  noMatch: "Nothing matches the search.",
  showAll: (count, name) => `Show all ${count} under ${name}`,
  loadMore: "Show More",
  cap: (cap) => `Up to ${cap} can be chosen. Remove one to choose another.`,
  capShort: (cap) => `Up to ${cap} can be chosen.`,
  clearAll: "Clear All",
  cancel: "Cancel",
  apply: "Apply",
  applyCount: (count) => `Apply (${count})`,
  collapse: (name) => `Collapse ${name}`,
  expand: (name) => `Expand ${name}`,
  kids: (count) => `${count} under it`,
  kidsChosen: (chosen, count) => `${chosen} of ${count}`,
  code: (code) => `Code: ${code}`,
};

export interface MultiPickerProps {
  id: string;
  /** The word before the button value ("Store"). */
  label: string;
  /** The panel title ("Stores"). */
  title: string;
  /** The button value when nothing is chosen ("All Stores"). */
  allLabel: string;
  /** The search box's placeholder and name ("Search Stores"). */
  placeholder: string;
  /** What the search matches, under the box ("Searches name and code."). */
  hint: string;
  nodes: PickerNode[];
  selected: PickerChoice[];
  /** The most rows that can be chosen. */
  cap: number;
  onApply: (choices: PickerChoice[]) => void;
  loading?: boolean;
  failed?: boolean;
  /** More rows can be loaded: shows Show More. */
  hasMore?: boolean;
  onMore?: () => void;
  /** Server search (debounced 300 ms); without it the search filters `nodes` in the browser. */
  onSearch?: (q: string) => void;
  /** Loads the children of a row that has them but are not in `nodes` yet. */
  childrenOf?: (id: string) => Promise<PickerNode[]>;
  /** Called when the panel opens, so its data is read only then. */
  onOpen?: () => void;
  /** Rows that only group others: ticking one ticks its children; they are not counted or capped. */
  isGroup?: (id: string) => boolean;
  /** The word for a child row on its second line ("B Store"). */
  childKind?: string;
  /** Children shown under a big parent before "Show all". Default 5. */
  firstChildren?: number;
  /** Panel width in px. Default 460. */
  width?: number;
  locale?: string;
  labels?: Partial<MultiPickerLabels>;
}

/**
 * A multi-select quick filter with a tree (the Admin's Dashboard Store and Account filters): "Store: Acme +2 ▾" opens a panel with the
 * title and count, a search, an All / Chosen switch, a tree with three-state boxes (a parent takes its children too), a cap, and Clear All,
 * Cancel and Apply. Nothing changes until Apply.
 *
 * Keyboard: the panel opens with the focus in the search; Arrow Down enters the tree, which is one Tab stop (Up, Down, Home, End move;
 * Right expands, Left collapses or goes to the parent; Space or Enter ticks); Tab stays inside the panel; Escape, Cancel and Apply close it
 * and give the focus back to the button.
 */
export function MultiPicker({
  id,
  label,
  title,
  allLabel,
  placeholder,
  hint,
  nodes,
  selected,
  cap,
  onApply,
  loading,
  failed,
  hasMore,
  onMore,
  onSearch,
  childrenOf,
  onOpen,
  isGroup,
  childKind,
  firstChildren = 5,
  width = 460,
  locale,
  labels,
}: MultiPickerProps) {
  const l = { ...DEFAULT_MULTI_PICKER_LABELS, ...labels };
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<PickerChoice[]>(selected);
  const [q, setQ] = useState("");
  const [view, setView] = useState<"all" | "selected">("all");
  const [expanded, setExpanded] = useState<string[]>([]);
  const [showAll, setShowAll] = useState<string[]>([]);
  const [extra, setExtra] = useState<PickerNode[]>([]);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<InputRef>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef(new Map<string, HTMLDivElement>());
  const pendingFocus = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;
    onOpen?.();
    setDraft(selected);
    setView("all");
    // Only on opening: `onOpen` and `selected` may be new objects on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  // The panel renders in a portal once it opens: put the focus in its search as soon as it is there.
  useEffect(() => {
    if (!open) return;
    let tries = 0;
    let timer = 0;
    const focusSearch = () => {
      if (searchRef.current?.input) searchRef.current.focus();
      else if (tries++ < 20) timer = window.setTimeout(focusSearch, 25);
    };
    focusSearch();
    return () => window.clearTimeout(timer);
  }, [open]);
  // A row asked for the focus before it was rendered (after expanding, or a child loaded): focus it now.
  useEffect(() => {
    const key = pendingFocus.current;
    const el = key ? itemRefs.current.get(key) : undefined;
    if (el) {
      el.focus();
      pendingFocus.current = null;
    }
  });
  useEffect(() => {
    if (!onSearch) return;
    const timer = window.setTimeout(() => onSearch(q.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [q, onSearch]);

  const close = () => {
    setOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  };

  const all = useMemo(() => {
    const byId = new Map<string, PickerNode>();
    for (const n of [...nodes, ...extra]) byId.set(n.id, n);
    return [...byId.values()];
  }, [nodes, extra]);
  const ids = useMemo(() => new Set(all.map((n) => n.id)), [all]);
  const kids = useMemo(() => {
    const m = new Map<string, PickerNode[]>();
    for (const n of all) if (n.parentId && ids.has(n.parentId)) m.set(n.parentId, [...(m.get(n.parentId) ?? []), n]);
    return m;
  }, [all, ids]);
  const descendants = (nodeId: string): string[] => (kids.get(nodeId) ?? []).flatMap((k) => [k.id, ...descendants(k.id)]);
  const chosen = new Set(draft.map((c) => c.id));
  const mark = (nodeId: string): Mark => {
    const d = descendants(nodeId);
    const some = d.filter((x) => chosen.has(x)).length;
    if (!d.length) return chosen.has(nodeId) ? "on" : "off";
    if (chosen.has(nodeId) && some === d.length) return "on";
    return chosen.has(nodeId) || some ? "part" : "off";
  };
  const real = (list: PickerChoice[]) => (isGroup ? list.filter((c) => !isGroup(c.id)) : list);
  const counted = real(draft);
  const full = counted.length >= cap;

  const loadKids = async (node: PickerNode): Promise<PickerNode[] | null> => {
    if (!childrenOf || kids.has(node.id)) return null;
    setBusy(true);
    try {
      const loaded = await childrenOf(node.id);
      setExtra((e) => [...e, ...loaded]);
      return loaded;
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (node: PickerNode) => {
    if (mark(node.id) === "on") {
      const drop = new Set([node.id, ...descendants(node.id)]);
      setDraft((d) => d.filter((c) => !drop.has(c.id)));
      return;
    }
    if (full) return;
    let family = [node, ...descendants(node.id).map((x) => all.find((n) => n.id === x)!)].filter(Boolean);
    const loaded = await loadKids(node);
    if (loaded) family = [node, ...loaded];
    setDraft((d) => {
      const next = [...d];
      for (const n of family) if ((isGroup?.(n.id) || real(next).length < cap) && !next.some((c) => c.id === n.id)) next.push({ id: n.id, label: n.label });
      return next;
    });
  };
  const toggleOpen = async (node: PickerNode) => {
    if (expanded.includes(node.id)) return setExpanded((e) => e.filter((x) => x !== node.id));
    await loadKids(node);
    setExpanded((e) => [...e, node.id]);
  };

  // The rows: the tree, the matches of a search, or only the chosen ones.
  const needle = onSearch ? "" : q.trim().toLowerCase();
  type TreeRow = { node: PickerNode; depth: number } | { more: string; count: number; depth: number };
  const rows: TreeRow[] = [];
  const visit = (node: PickerNode, depth: number) => {
    rows.push({ node, depth });
    if (!expanded.includes(node.id)) return;
    const children = kids.get(node.id) ?? [];
    const shown = showAll.includes(node.id) || children.length <= firstChildren + 1 ? children : children.slice(0, firstChildren);
    for (const c of shown) visit(c, depth + 1);
    if (shown.length < children.length) rows.push({ more: node.id, count: children.length, depth: depth + 1 });
  };
  if (view === "selected") for (const c of draft) rows.push({ node: all.find((n) => n.id === c.id) ?? { id: c.id, label: c.label }, depth: 0 });
  else if (needle) for (const n of all.filter((x) => `${x.label} ${x.code ?? ""}`.toLowerCase().includes(needle))) rows.push({ node: n, depth: 0 });
  else for (const r of all.filter((n) => !n.parentId || !ids.has(n.parentId))) visit(r, 0);

  // Keyboard (WAI-ARIA tree): one Tab stop on the active row, arrows move it.
  const keyOf = (r: TreeRow) => ("more" in r ? `more-${r.more}` : `n-${r.node.id}`);
  const keys = rows.map(keyOf);
  const activeKey = active && keys.includes(active) ? active : (keys[0] ?? null);
  const hasKidsOf = (node: PickerNode) => !!childrenOf || (kids.get(node.id)?.length ?? 0) > 0;
  const focusRow = (key: string | undefined) => {
    if (!key) return;
    setActive(key);
    const el = itemRefs.current.get(key);
    if (el) el.focus();
    else pendingFocus.current = key;
  };
  const onTreeKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!activeKey) return;
    const i = keys.indexOf(activeKey);
    const row = rows[i];
    if (!row) return;
    const handled = () => {
      e.preventDefault();
      e.stopPropagation();
    };
    switch (e.key) {
      case "ArrowDown":
        handled();
        return focusRow(keys[Math.min(i + 1, keys.length - 1)]);
      case "ArrowUp":
        handled();
        return focusRow(keys[Math.max(i - 1, 0)]);
      case "Home":
        handled();
        return focusRow(keys[0]);
      case "End":
        handled();
        return focusRow(keys[keys.length - 1]);
      case "ArrowRight":
        handled();
        if ("more" in row || !hasKidsOf(row.node)) return;
        if (!expanded.includes(row.node.id)) return void toggleOpen(row.node);
        return focusRow(keys[i + 1]);
      case "ArrowLeft": {
        handled();
        if (!("more" in row) && expanded.includes(row.node.id)) return void toggleOpen(row.node);
        const parentId = "more" in row ? row.more : row.node.parentId;
        if (parentId && keys.includes(`n-${parentId}`)) focusRow(`n-${parentId}`);
        return;
      }
      case " ":
      case "Enter":
        handled();
        if ("more" in row) return setShowAll((s) => [...s, row.more]);
        if (!(full && mark(row.node.id) === "off")) void toggle(row.node);
        return;
    }
  };
  // Tab and Shift+Tab stay inside the open panel; Escape closes it without applying.
  const onPanelKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const stops = Array.from(panelRef.current.querySelectorAll<HTMLElement>('input, button:not([disabled]), [tabindex="0"]')).filter((el) => el.tabIndex >= 0);
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  // The number of rows to choose from, when the list is whole (a server-searched or paged list has none).
  const total = onSearch || hasMore || loading || failed ? null : all.filter((n) => !isGroup?.(n.id)).length;
  const totalText = total === null ? "" : formatCount(total, locale);
  const shownSelected = real(selected);
  const buttonValue =
    shownSelected.length === 0 ? allLabel : shownSelected.length === 1 ? shownSelected[0]!.label : `${shownSelected[0]!.label} +${shownSelected.length - 1}`;
  const nameOf = (nodeId: string) => all.find((n) => n.id === nodeId)?.label ?? "";

  const content = (
    <PopupScope>
      <div ref={panelRef} className="znc-picker" style={{ width }} role="dialog" aria-modal="true" aria-label={l.choose(title)} onKeyDown={onPanelKey}>
        <div className="znc-picker-head">
          <span className="znc-picker-title">{title}</span>
          <span role="status" className="znc-picker-count">
            {total === null
              ? counted.length
                ? l.chosenCount(counted.length)
                : ""
              : counted.length
                ? l.chosenTotal(counted.length, totalText, title)
                : l.total(totalText, title)}
          </span>
        </div>
        <div className="znc-picker-search">
          <Input
            ref={searchRef}
            allowClear
            onKeyDown={(e) => {
              // Arrow Down goes from the search into the tree.
              if (e.key === "ArrowDown" && activeKey) {
                e.preventDefault();
                focusRow(activeKey);
              }
            }}
            aria-label={placeholder}
            aria-describedby={`${id}-hint`}
            placeholder={placeholder}
            prefix={<SearchOutlined aria-hidden className="znc-muted" />}
            value={q}
            maxLength={100}
            onChange={(e) => setQ(e.target.value)}
          />
          <span id={`${id}-hint`} className="znc-picker-hint">
            {hint}
          </span>
          <span role="group" aria-label={l.show} className="znc-segmented">
            {(["all", "selected"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cx("znc-segmented-item", view === v && "znc-segmented-item--on")}>
                {v === "all" ? l.all : l.selected(counted.length)}
              </button>
            ))}
          </span>
        </div>
        <div className="znc-picker-list">
          {/* Messages, the spinner and Show More sit outside role="tree": a tree holds tree items only. */}
          {failed ? (
            <p role="alert" className="znc-picker-message znc-picker-message--error">
              {l.failed(title)}
            </p>
          ) : loading ? (
            <div className="znc-picker-message">
              <Spin size="small" />
            </div>
          ) : rows.length === 0 ? (
            <p className="znc-picker-message">{view === "selected" ? l.nothingChosen : l.noMatch}</p>
          ) : (
            <div role="tree" aria-multiselectable="true" aria-label={title} onKeyDown={onTreeKey}>
              {rows.map((r) => {
                const key = keyOf(r);
                const register = (el: HTMLDivElement | null) => {
                  if (el) itemRefs.current.set(key, el);
                  else itemRefs.current.delete(key);
                };
                if ("more" in r)
                  return (
                    <div
                      key={key}
                      ref={register}
                      role="treeitem"
                      aria-level={r.depth + 1}
                      tabIndex={key === activeKey ? 0 : -1}
                      onFocus={() => setActive(key)}
                      onClick={() => setShowAll((s) => [...s, r.more])}
                      className="znc-picker-more"
                      style={{ paddingLeft: 12 + r.depth * 26 }}
                    >
                      {l.showAll(r.count, nameOf(r.more))}
                    </div>
                  );
                const state = mark(r.node.id);
                const kidCount = kids.get(r.node.id)?.length ?? 0;
                const chosenKids = descendants(r.node.id).filter((x) => chosen.has(x)).length;
                return (
                  <PickerRow
                    key={key}
                    itemRef={register}
                    active={key === activeKey}
                    onFocus={() => setActive(key)}
                    node={r.node}
                    depth={r.depth}
                    state={state}
                    disabled={full && state === "off"}
                    disabledTitle={l.capShort(cap)}
                    hasKids={hasKidsOf(r.node)}
                    open={expanded.includes(r.node.id)}
                    line={[
                      r.depth > 0 ? childKind : null,
                      r.node.code ? l.code(r.node.code) : null,
                      kidCount > 0 ? (chosenKids ? l.kidsChosen(chosenKids, kidCount) : l.kids(kidCount)) : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    strong={kidCount > 0}
                    highlightLine={chosenKids > 0}
                    chevronTitle={(expanded.includes(r.node.id) ? l.collapse : l.expand)(r.node.label)}
                    onToggle={() => void toggle(r.node)}
                    onOpen={() => void toggleOpen(r.node)}
                  />
                );
              })}
            </div>
          )}
          {hasMore && view === "all" && !loading && (
            <Button type="link" onClick={onMore} className="znc-picker-load-more">
              {l.loadMore}
            </Button>
          )}
        </div>
        {full && (
          <p role="status" className="znc-picker-cap">
            {l.cap(cap)}
          </p>
        )}
        <div className="znc-picker-footer">
          <Button type="link" className="znc-picker-clear" onClick={() => setDraft([])} disabled={!draft.length}>
            {l.clearAll}
          </Button>
          {busy && <Spin size="small" />}
          <span className="znc-grow" />
          <Button onClick={close}>{l.cancel}</Button>
          <Button
            type="primary"
            onClick={() => {
              onApply(draft);
              close();
            }}
          >
            {counted.length ? l.applyCount(counted.length) : l.apply}
          </Button>
        </div>
      </div>
    </PopupScope>
  );

  return (
    <Popover trigger="click" placement="bottomRight" open={open} onOpenChange={setOpen} content={content} arrow={false} {...popoverBodyStyle({ padding: 0 })}>
      <QuickFilterButton
        ref={triggerRef}
        id={id}
        open={open}
        aria-haspopup="dialog"
        title={shownSelected.map((s) => s.label).join(", ") || allLabel}
        label={label}
        value={buttonValue}
      />
    </Popover>
  );
}

interface PickerRowProps {
  node: PickerNode;
  depth: number;
  state: Mark;
  disabled: boolean;
  disabledTitle: string;
  itemRef: (el: HTMLDivElement | null) => void;
  active: boolean;
  onFocus: () => void;
  hasKids: boolean;
  open: boolean;
  line: string;
  strong: boolean;
  highlightLine: boolean;
  chevronTitle: string;
  onToggle: () => void;
  onOpen: () => void;
}

function PickerRow({ node, depth, state, disabled, disabledTitle, itemRef, active, onFocus, hasKids, open, line, strong, highlightLine, chevronTitle, onToggle, onOpen }: PickerRowProps) {
  const indent = 8 + Math.min(depth, 3) * 26;
  return (
    <div
      role="treeitem"
      aria-checked={state === "on" ? true : state === "part" ? "mixed" : false}
      aria-disabled={disabled}
      aria-expanded={hasKids ? open : undefined}
      aria-level={depth + 1}
      ref={itemRef}
      tabIndex={active ? 0 : -1}
      onFocus={onFocus}
      title={disabled ? disabledTitle : node.label}
      onClick={() => !disabled && onToggle()}
      className={cx("znc-picker-row", state !== "off" && "znc-picker-row--on", disabled && "znc-picker-row--disabled")}
      style={{ paddingLeft: indent }}
    >
      {depth > 0 && <span aria-hidden className="znc-picker-guide" style={{ left: indent - 13 }} />}
      {/* The chevron is for the mouse; keyboard users expand with Right and collapse with Left. */}
      <span
        aria-hidden
        title={hasKids ? chevronTitle : undefined}
        className={cx("znc-picker-chevron", !hasKids && "znc-picker-chevron--none")}
        onClick={(e: MouseEvent) => {
          e.stopPropagation();
          if (hasKids) onOpen();
        }}
      >
        {open ? <DownOutlined aria-hidden /> : <RightOutlined aria-hidden />}
      </span>
      <span aria-hidden className={cx("znc-picker-box", state !== "off" && "znc-picker-box--on")}>
        {state === "on" ? "✓" : state === "part" ? "–" : ""}
      </span>
      <span className={cx("znc-picker-text", line && "znc-picker-text--two")}>
        <span className={cx("znc-picker-name", strong && "znc-picker-name--strong")}>{node.label}</span>
        {line && <span className={cx("znc-picker-line", highlightLine && "znc-picker-line--on")}>{line}</span>}
      </span>
    </div>
  );
}
