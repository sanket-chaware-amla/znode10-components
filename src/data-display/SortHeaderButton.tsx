import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";

export interface SortHeaderButtonProps {
  title: string;
  sorted: boolean;
  desc: boolean;
  onClick: () => void;
  /** The title wraps to a second line instead of being cut. Default true. */
  wrap?: boolean;
}

/**
 * The header of a sortable column (the Admin's grids): the name, then a faint sort icon that gets a grey square on hover and focus; the sorted
 * column shows a small arrow. Put `aria-sort` on the header cell that holds it.
 */
export function SortHeaderButton({ title, sorted, desc, onClick, wrap = true }: SortHeaderButtonProps) {
  return (
    <span className="znc-sort" style={{ whiteSpace: wrap ? "normal" : "nowrap" }}>
      <span aria-hidden>{title}</span>
      <button type="button" className="znc-sort-btn" data-sorted={sorted ? "true" : undefined} onClick={onClick}>
        <span className="znc-sr-only">{title}</span>
        {sorted ? (
          <span aria-hidden className="znc-sort-arrow">
            {desc ? <ArrowDownOutlined /> : <ArrowUpOutlined />}
          </span>
        ) : (
          <span aria-hidden className="znc-sort-idle">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l4-4 4 4M7 5v14M21 15l-4 4-4-4M17 19V5" />
            </svg>
          </span>
        )}
      </button>
    </span>
  );
}
