import type { ReactNode } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { Button } from "antd";

export interface FilterChipProps {
  /** The column, on the tinted end. */
  column: string;
  /** The condition, as quiet text ("contains", "is"). */
  condition: string;
  /** The value, in bold. */
  value?: string;
  /** The whole sentence for assistive technology, e.g. "Status is Active". */
  label: string;
  removeLabel: string;
  onRemove: () => void;
}

/** One applied filter (the Admin's grid): column on a brand tint, the condition, the value in bold, and × to remove it. */
export function FilterChip({ column, condition, value, label, removeLabel, onRemove }: FilterChipProps) {
  return (
    <span className="znc-filter-chip" role="group" aria-label={label}>
      <span className="znc-filter-chip-column">{column}</span>
      <span className="znc-filter-chip-condition">{condition}</span>
      {value && <span className="znc-filter-chip-value">{value}</span>}
      <Button type="text" size="small" aria-label={removeLabel} icon={<CloseOutlined aria-hidden />} onClick={onRemove} />
    </span>
  );
}

/** The row of applied filters with a Clear All action at the end. */
export function AppliedFilters({ label, children, clearLabel, onClear }: { label: string; children: ReactNode; clearLabel?: string; onClear?: () => void }) {
  return (
    <div className="znc-applied-filters" role="region" aria-label={label}>
      {children}
      {onClear && (
        <Button type="link" size="small" onClick={onClear}>
          {clearLabel ?? "Clear All"}
        </Button>
      )}
    </div>
  );
}
