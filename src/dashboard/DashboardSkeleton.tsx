import type { ReactNode } from "react";
import { Skeleton } from "antd";

export interface DashboardSkeletonProps {
  /** The page title, shown for real while the rest loads. */
  title: ReactNode;
  /** The KPI titles, shown for real; only their figures shimmer. */
  kpiTitles: ReactNode[];
  /** Placeholder filters at the right of the title. Default 2. */
  filters?: number;
  /** Titles of the panels under the cards. */
  panelTitles?: ReactNode[];
  /** Read by screen readers. Default "Loading". */
  label?: string;
}

/**
 * A dashboard while its first answer is on the way (the Admin's DashboardLoading): the page's own shape with the real titles, so it looks
 * ready and nothing jumps; only the values shimmer.
 */
export function DashboardSkeleton({ title, kpiTitles, filters = 2, panelTitles = [], label = "Loading" }: DashboardSkeletonProps) {
  return (
    <div aria-busy="true" className="znc-dashboard-skeleton">
      <span className="znc-sr-only">{label}</span>
      <div className="znc-page-header">
        <div className="znc-page-header-text">
          <h1 className="znc-page-title">{title}</h1>
          <Skeleton.Input active size="small" style={{ width: 140, height: 14, minWidth: 0 }} />
        </div>
        <div className="znc-page-header-actions">
          {Array.from({ length: filters }, (_, i) => (
            <Skeleton.Button key={i} active style={{ width: 240, height: 32 }} />
          ))}
        </div>
      </div>
      <div className="znc-kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
        {kpiTitles.map((kpiTitle, i) => (
          <div key={i} className="znc-kpi">
            <span className="znc-kpi-title">{kpiTitle}</span>
            <Skeleton.Input active size="small" style={{ width: 90, height: 30, minWidth: 0 }} />
            <Skeleton.Input active size="small" style={{ width: 70, height: 12, minWidth: 0 }} />
          </div>
        ))}
      </div>
      {panelTitles.map((panelTitle, i) => (
        <div key={i} className="znc-panel znc-panel--padded">
          <span className="znc-panel-title">{panelTitle}</span>
          <Skeleton active title={false} paragraph={{ rows: 5 }} />
        </div>
      ))}
    </div>
  );
}
