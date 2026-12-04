import type { MouseEvent, ReactNode } from "react";
import { Checkbox, Select, Skeleton, Spin } from "antd";
import { cx } from "../utils/cx";

/** One labelled value on a card: the column's title and the cell the table shows for it. */
export interface GridCardField<Row> {
  key: string;
  title: string;
  render: (row: Row) => ReactNode;
}

/** One choice of the Sort control, e.g. value `name|asc`. */
export interface GridCardSortOption {
  value: string;
  label: string;
}

export interface GridCardsLabels {
  /** The list's accessible name. */
  list: string;
  selectAll: string;
  selectRow: (name: string) => string;
}

export const DEFAULT_GRID_CARDS_LABELS: GridCardsLabels = {
  list: "Records",
  selectAll: "Select all rows on this page",
  selectRow: (name) => `Select ${name}`,
};

export interface GridCardsProps<Row> {
  rows: Row[];
  rowKey: (row: Row) => string;
  /** The record's name, for the tick box's accessible name. */
  name: (row: Row) => string;
  /** The first line: the record's name as a link, its avatar, the line under it. */
  primary: (row: Row) => ReactNode;
  fields: GridCardField<Row>[];
  /** The row's action buttons and menu, in a footer row of the card. */
  actions?: (row: Row) => ReactNode;
  selectable?: boolean;
  selected?: string[];
  onToggle?: (key: string) => void;
  /** Ticks or clears every card on this page. */
  onToggleAll?: (checked: boolean) => void;
  /** Why a card cannot be ticked, or null: its box shows disabled with the reason. */
  selectDisabled?: (row: Row) => string | null;
  /** A click on the card (outside links, buttons and inputs) opens the record. */
  onOpen?: (row: Row) => void;
  loading?: boolean;
  /** Shown when there are no rows (an EmptyState). */
  empty: ReactNode;
  /** A Sort control in place of the header sort buttons. */
  sort?: { options: GridCardSortOption[]; value: string | undefined; onChange: (value: string) => void; label: string };
  /** Two columns on a tablet, one on a phone. Default 1. */
  columns?: 1 | 2;
  labels?: Partial<GridCardsLabels>;
}

const isBlank = (n: ReactNode) => n === null || n === undefined || n === false || n === "";

/**
 * The phone view of a list (the Admin's grids below 768 px): one card per record showing the cells the table row shows, with a tick box,
 * the fields as label and value, and the actions in a footer row with 44 px targets. The record's name stays the link keyboard and screen
 * reader users use, so a card is not a tab stop of its own. Render it in place of the DataTable on a phone.
 */
export function GridCards<Row>({
  rows,
  rowKey,
  name,
  primary,
  fields,
  actions,
  selectable,
  selected = [],
  onToggle,
  onToggleAll,
  selectDisabled,
  onOpen,
  loading,
  empty,
  sort,
  columns = 1,
  labels,
}: GridCardsProps<Row>) {
  const l = { ...DEFAULT_GRID_CARDS_LABELS, ...labels };
  const keys = rows.filter((r) => !selectDisabled?.(r)).map(rowKey);
  const allOn = keys.length > 0 && keys.every((k) => selected.includes(k));
  const someOn = keys.some((k) => selected.includes(k));
  if (loading && rows.length === 0) return <Skeleton active paragraph={{ rows: 4 }} className="znc-cards-skeleton" />;
  return (
    <div className="znc-cards">
      {sort && sort.options.length > 1 && (
        <Select aria-label={sort.label} value={sort.value} placeholder={sort.label} options={sort.options} onChange={sort.onChange} size="large" style={{ width: "100%" }} listItemHeight={44} />
      )}
      {selectable && onToggleAll && keys.length > 0 && (
        <div className="znc-cards-select-all">
          <Checkbox checked={allOn} indeterminate={!allOn && someOn} onChange={(e) => onToggleAll(e.target.checked)}>
            <span className="znc-cards-select-all-text">{l.selectAll}</span>
          </Checkbox>
        </div>
      )}
      {rows.length === 0 && <div className="znc-cards-empty">{empty}</div>}
      <Spin spinning={!!loading && rows.length > 0}>
        <ul aria-label={l.list} aria-busy={!!loading} className={cx("znc-cards-list", columns === 2 && "znc-cards-list--two")}>
          {rows.map((row) => {
            const key = rowKey(row);
            const on = selected.includes(key);
            const why = selectable ? (selectDisabled?.(row) ?? null) : null;
            const shown = fields.map((f) => ({ ...f, node: f.render(row) })).filter((f) => !isBlank(f.node));
            return (
              <li
                key={key}
                className={cx("znc-card-row", on && "znc-card-row--on", onOpen && "znc-card-row--open")}
                onClick={
                  onOpen
                    ? (e: MouseEvent<HTMLElement>) => {
                        if ((e.target as HTMLElement).closest("a,button,input,label,.ant-dropdown,.ant-select,.ant-switch,.ant-checkbox-wrapper,[data-card-tick]")) return;
                        onOpen(row);
                      }
                    : undefined
                }
              >
                <div className="znc-card-row-head">
                  {selectable && (
                    <span
                      data-card-tick=""
                      title={why ?? undefined}
                      // The whole 44 px box ticks the card; the box inside handles its own tap.
                      onClick={(e) => {
                        if (!why && !(e.target as HTMLElement).closest(".ant-checkbox-wrapper")) onToggle?.(key);
                      }}
                      className={cx("znc-card-tick", why && "znc-card-tick--disabled")}
                    >
                      <Checkbox checked={on} disabled={!!why} onChange={() => onToggle?.(key)} aria-label={l.selectRow(name(row))} />
                    </span>
                  )}
                  <div className="znc-card-row-primary">{primary(row)}</div>
                </div>
                {shown.length > 0 && (
                  <dl className="znc-card-row-fields">
                    {shown.map((f) => (
                      <div key={f.key} className="znc-card-row-field">
                        <dt>{f.title}</dt>
                        <dd>{f.node}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {actions && <div className="znc-card-row-actions">{actions(row)}</div>}
              </li>
            );
          })}
        </ul>
      </Spin>
    </div>
  );
}
