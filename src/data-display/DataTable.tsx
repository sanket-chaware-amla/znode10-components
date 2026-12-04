import type { ReactNode } from "react";
import { Table, type TableProps } from "antd";
import { cx } from "../utils/cx";
import { LoadingBlock } from "../feedback/LoadingBlock";
import { ListPager, type ListPagerProps } from "../navigation/ListPager";

export interface DataTableProps<T> extends Omit<TableProps<T>, "loading" | "pagination"> {
  /** First load (no rows yet): skeleton rows. A reload keeps the rows and dims them. */
  loading?: boolean;
  /** Shown when there are no rows: usually EmptyState ("No Accounts Yet") or a "nothing matches" line. */
  empty?: ReactNode;
  /** The Admin pager under the table; leave out for no paging. */
  pager?: ListPagerProps;
  /** Toolbar above the table (SearchInput, filters, actions). */
  toolbar?: ReactNode;
  /** Applied filters row under the toolbar. */
  filters?: ReactNode;
  /** No white card around it (inside a Panel or a dialog). */
  bare?: boolean;
  /** Accessible name of the table region. */
  label?: string;
}

/**
 * A data grid in the Admin look: optional toolbar and applied filters, the antd Table (header on the page background, muted uppercase
 * titles, 40 px rows, neutral selected rows: all from the theme), skeleton rows on first load, an empty state, and the Admin pager.
 * Sorting, selection, columns and row clicks are the antd Table props. Paging is server- or client-side: you pass the page of rows.
 */
export function DataTable<T extends object>({ loading = false, empty, pager, toolbar, filters, bare, label, className, dataSource, ...table }: DataTableProps<T>) {
  const firstLoad = loading && (!dataSource || dataSource.length === 0);
  return (
    <section className={cx("znc-table", bare && "znc-table--bare", className)} aria-label={label} aria-busy={loading || undefined}>
      {toolbar && (
        <div className="znc-table-toolbar" role="search">
          {toolbar}
        </div>
      )}
      {filters}
      {firstLoad ? (
        <LoadingBlock rows={pager?.size && pager.size < 10 ? pager.size : 6} />
      ) : (
        <div className="znc-table-scroll">
          <Table<T>
            {...table}
            dataSource={dataSource}
            pagination={false}
            className={cx(loading && "znc-table-reloading")}
            locale={{ ...table.locale, emptyText: empty ?? table.locale?.emptyText }}
          />
        </div>
      )}
      {pager && (
        <div className="znc-table-footer">
          <ListPager {...pager} />
        </div>
      )}
    </section>
  );
}
