import type { ReactNode } from "react";
import { CheckCircleFilled } from "@ant-design/icons";
import { cx } from "../utils/cx";
import { useField } from "./field-context";

export interface ChoiceTile {
  value: string;
  label: string;
  /** One short line under the label. */
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface ChoiceTilesProps {
  /** The radio group's name. */
  name: string;
  value: string;
  options: ChoiceTile[];
  onChange: (value: string) => void;
  /** The id of the element that names the group; inside a FormField its label is used. */
  labelledBy?: string;
  describedBy?: string;
  /** The narrowest a tile gets before the row wraps. Default 150 px. */
  minTileWidth?: number;
  className?: string;
}

/**
 * One choice out of a few as tiles (the Admin's Add Account: Address Type). Still a radio group: each tile holds a real radio input, so
 * the arrow keys, the group name and the focus work as for plain radios. The chosen tile has a brand border, a tint and a tick, so the
 * choice never rests on colour alone. Inside a FormField pass `labelFor={false}` on the field.
 */
export function ChoiceTiles({ name, value, options, onChange, labelledBy, describedBy, minTileWidth = 150, className }: ChoiceTilesProps) {
  const field = useField();
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy ?? (field ? `${field.id}-label` : undefined)}
      aria-describedby={[field?.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
      aria-invalid={field?.invalid || undefined}
      aria-required={field?.required || undefined}
      className={cx("znc-choice-tiles", className)}
      style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${minTileWidth}px, 1fr))` }}
    >
      {options.map((o) => {
        const on = value === o.value;
        return (
          <label key={o.value} className={cx("znc-choice-tile", on && "znc-choice-tile--on", o.disabled && "znc-choice-tile--disabled")}>
            {/* The real radio covers the whole tile (invisible), so the target is the tile, never a 1 px input. */}
            <input type="radio" name={name} value={o.value} checked={on} disabled={o.disabled} onChange={() => onChange(o.value)} className="znc-choice-tile-input" />
            {o.icon && (
              <span aria-hidden="true" className="znc-choice-tile-icon">
                {o.icon}
              </span>
            )}
            <span className="znc-choice-tile-text">
              <span className="znc-choice-tile-label">{o.label}</span>
              {o.description && <span className="znc-choice-tile-description">{o.description}</span>}
            </span>
            {on && <CheckCircleFilled aria-hidden="true" className="znc-choice-tile-tick" />}
          </label>
        );
      })}
    </div>
  );
}
