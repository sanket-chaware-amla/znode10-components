import { useMemo } from "react";
import { Button, Select } from "antd";
import { formatCount } from "../utils/format";

export interface ListPagerLabels {
  /** "1–10 of 25". */
  range: (first: string, last: string, total: string) => string;
  rowsPerPage: string;
  previous: string;
  next: string;
  page: string;
  /** "of 3". */
  ofPages: (pages: number) => string;
  goToPage: string;
  /** The pager's accessible name. */
  paging: string;
}

export const DEFAULT_PAGER_LABELS: ListPagerLabels = {
  range: (first, last, total) => `${first}–${last} of ${total}`,
  rowsPerPage: "Rows per Page",
  previous: "Previous",
  next: "Next",
  page: "Page",
  ofPages: (pages) => `of ${pages}`,
  goToPage: "Go to page",
  paging: "Pages",
};

export interface ListPagerProps {
  id: string;
  /** 1-based page. */
  page: number;
  size: number;
  total: number;
  onChange: (page: number, size: number) => void;
  /** Rows per page choices. Default 10, 25, 50, 100. */
  sizes?: number[];
  labels?: Partial<ListPagerLabels>;
  locale?: string;
}

/**
 * The pager of every grid and dialog list in the Admin: "1–10 of 25" and Rows per Page at the left; Previous, "Page [n] of N" (a list you can
 * type into) and Next at the right. Text buttons, not icons.
 */
export function ListPager({ id, page, size, total, onChange, sizes = [10, 25, 50, 100], labels, locale }: ListPagerProps) {
  const l = { ...DEFAULT_PAGER_LABELS, ...labels };
  const pages = Math.max(1, Math.ceil(total / size));
  const pageOptions = useMemo(() => Array.from({ length: pages }, (_, i) => ({ value: i + 1, label: String(i + 1) })), [pages]);
  const first = total === 0 ? 0 : (page - 1) * size + 1;
  const last = Math.min(total, page * size);
  return (
    <nav className="znc-pager" aria-label={l.paging}>
      <span>{l.range(formatCount(first, locale), formatCount(last, locale), formatCount(total, locale))}</span>
      <label htmlFor={id} className="znc-pager-size-label">
        {l.rowsPerPage}
      </label>
      <Select id={id} value={size} style={{ width: 80 }} options={sizes.map((n) => ({ value: n, label: String(n) }))} onChange={(n) => onChange(1, n)} />
      <span className="znc-grow" />
      <Button disabled={page <= 1} onClick={() => onChange(page - 1, size)}>
        {l.previous}
      </Button>
      <span>{l.page}</span>
      <Select
        id={`${id}-page`}
        aria-label={l.goToPage}
        showSearch
        value={page}
        disabled={pages <= 1}
        style={{ width: 72 }}
        options={pageOptions}
        filterOption={(input, option) => String(option?.value ?? "").startsWith(input.trim())}
        onChange={(n) => onChange(n, size)}
      />
      <span>{l.ofPages(pages)}</span>
      <Button disabled={page >= pages} onClick={() => onChange(page + 1, size)}>
        {l.next}
      </Button>
    </nav>
  );
}
