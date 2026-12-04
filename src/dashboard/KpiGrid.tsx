import { Children, type ReactNode } from "react";
import { useElementWidth } from "../hooks/useElementWidth";
import { cx } from "../utils/cx";
import { kpiColumns } from "../utils/format";

export interface KpiGridProps {
  children: ReactNode;
  /** Fixed number of columns instead of the balanced rule. */
  columns?: number;
  className?: string;
}

/**
 * The row of KPI cards: the columns follow the grid's own width (not the screen's), so no card is left alone on a last row
 * (6 in a row from 1,100 px, 3 x 2 from 700 px, 2 x 3 below; 4 cards are 2 x 2, 5 are 3 + 2).
 */
export function KpiGrid({ children, columns, className }: KpiGridProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const count = Children.toArray(children).filter(Boolean).length;
  const cols = columns ?? (width === null ? null : kpiColumns(count, width));
  return (
    <div
      ref={ref}
      className={cx("znc-kpi-grid", className)}
      style={{ gridTemplateColumns: cols === null ? "repeat(auto-fit, minmax(170px, 1fr))" : `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {children}
    </div>
  );
}
