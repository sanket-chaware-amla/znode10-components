import { ColorPicker, Input } from "antd";
import { contrastRatio, isHex } from "../theme/color";
import { cx } from "../utils/cx";
import { useFieldControl } from "./field-context";

const WHITE = "#FFFFFF";

/** A typed colour made tidy: "#" added, three digits doubled ("#abc" to "#AABBCC"), upper case. Anything else is returned as typed. */
export function tidyColor(value: string): string {
  const raw = value.trim().replace(/^#?/, "#");
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(raw);
  const full = short ? `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}` : raw;
  return isHex(full) ? full.toUpperCase() : value;
}

export interface ColorFieldLabels {
  /** The hex box's placeholder. */
  placeholder: string;
  /** The heading of the preset swatches. */
  presets: string;
  /** Said under the box when the colour reads badly against `contrastWith`. */
  lowContrast: (ratio: string, min: number) => string;
}

export const DEFAULT_COLOR_FIELD_LABELS: ColorFieldLabels = {
  placeholder: "#RRGGBB",
  presets: "Suggested",
  lowContrast: (ratio, min) => `This colour has a contrast of ${ratio}:1 with its pair; at least ${min}:1 is needed to read well.`,
};

export interface ColorFieldProps {
  /** "#RRGGBB", or "" for none. */
  value: string;
  onChange: (value: string) => void;
  /** Called when the hex box loses the focus (after the value is tidied). */
  onBlur?: () => void;
  /** Swatches offered in the picker. */
  presets?: string[];
  /** The colour this one is shown with (a text colour's background, or the reverse): a contrast below `minContrast` is said under the box. */
  contrastWith?: string;
  /** Default 4.5 (WCAG AA for body text). */
  minContrast?: number;
  id?: string;
  disabled?: boolean;
  status?: "error";
  "aria-describedby"?: string;
  className?: string;
  labels?: Partial<ColorFieldLabels>;
}

/**
 * One colour (the Admin's Order Status colours): the antd colour picker and an editable hex box holding the same value. The box is the named,
 * keyboard-first control (it takes the FormField label, hint and error); the picker is the mouse shortcut. A typed value is tidied when the
 * box loses the focus.
 */
export function ColorField({
  value,
  onChange,
  onBlur,
  presets,
  contrastWith,
  minContrast = 4.5,
  className,
  labels,
  ...own
}: ColorFieldProps) {
  const l = { ...DEFAULT_COLOR_FIELD_LABELS, ...labels };
  const field = useFieldControl(own);
  const ratio = isHex(value) && isHex(contrastWith) ? contrastRatio(value, contrastWith) : null;
  const low = ratio !== null && ratio < minContrast;
  const warningId = field.id ? `${field.id}-contrast` : undefined;
  return (
    <div className={cx("znc-color-field", className)}>
      <div className="znc-color-field-row">
        <ColorPicker
          value={isHex(value) ? value : WHITE}
          disabledAlpha
          format="hex"
          disabled={field.disabled}
          presets={presets?.length ? [{ label: l.presets, colors: presets }] : undefined}
          onChange={(c) => onChange(c.toHexString().toUpperCase())}
        />
        <Input
          id={field.id}
          value={value}
          maxLength={7}
          disabled={field.disabled}
          status={field.status}
          aria-invalid={field["aria-invalid"]}
          aria-required={field["aria-required"]}
          aria-describedby={[field["aria-describedby"], low ? warningId : undefined].filter(Boolean).join(" ") || undefined}
          placeholder={l.placeholder}
          autoComplete="off"
          spellCheck={false}
          className="znc-color-field-input"
          onChange={(e) => onChange(e.target.value.replace(/\s/g, ""))}
          onBlur={() => {
            const tidy = tidyColor(value);
            if (tidy !== value) onChange(tidy);
            onBlur?.();
          }}
        />
      </div>
      {low && (
        <span id={warningId} className="znc-color-field-warning">
          {l.lowContrast(ratio.toFixed(2), minContrast)}
        </span>
      )}
    </div>
  );
}
