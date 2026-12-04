import { Skeleton } from "antd";
import { cx } from "../utils/cx";

export interface LoadingBlockProps {
  /** Skeleton lines. Default 4. */
  rows?: number;
  /** 16 px around it (inside a card). Default true. */
  padded?: boolean;
  /** Read by screen readers. Default "Loading". */
  label?: string;
  className?: string;
}

/** A loading placeholder: grey shimmer lines (antd Skeleton honours reduced motion). Use where the content will appear, so nothing jumps. */
export function LoadingBlock({ rows = 4, padded = true, label = "Loading", className }: LoadingBlockProps) {
  return (
    <div aria-busy="true" className={cx("znc-loading", padded && "znc-loading--padded", className)}>
      <span className="znc-sr-only">{label}</span>
      <Skeleton active title={false} paragraph={{ rows }} />
    </div>
  );
}
