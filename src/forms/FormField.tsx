import { useMemo, type CSSProperties, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { FieldContext, type FieldState } from "./field-context";
import { HelpTip } from "./HelpTip";
import { Hint } from "./Hint";

export interface FormFieldProps {
  /** The control's id; the label points at it and the control inside picks it up. */
  id: string;
  label: ReactNode;
  required?: boolean;
  /** The required star's accessible name. Default "Required". */
  requiredLabel?: string;
  /** Help text behind an ⓘ beside the label. */
  help?: string;
  helpLabel?: string;
  /** One line under the label (stacked) or under the control (rows). */
  hint?: ReactNode;
  /** The error under the control; the field turns red and the control gets aria-invalid. */
  error?: ReactNode;
  /** `stacked` (label above, the default) or `rows` (label on the left, the control beside it). */
  layout?: "stacked" | "rows";
  /** Width of the label column in `rows` layout. Default 180 px, with a 12 px gap to the control. */
  labelWidth?: number;
  /** Spans both columns of a two-column form grid. */
  wide?: boolean;
  /** False for groups (radios, checkboxes) that name themselves: the label is a span with id `{id}-label`. */
  labelFor?: boolean;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * One form field as in the Admin: the label (14/20 semibold) with the required star in the brand text colour and an optional ⓘ,
 * the hint, the control, then the error (13/18, danger). Hint and error describe the control (aria-describedby), never name it.
 * Works with any control; the package's inputs read the field's id, description and state by themselves.
 */
export function FormField({
  id,
  label,
  required = false,
  requiredLabel = "Required",
  help,
  helpLabel,
  hint,
  error,
  layout = "stacked",
  labelWidth = 180,
  wide,
  labelFor = true,
  disabled,
  className,
  children,
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const state = useMemo<FieldState>(
    () => ({ id, describedBy: [errorId, hintId].filter(Boolean).join(" ") || undefined, invalid: !!error, required, disabled }),
    [id, errorId, hintId, error, required, disabled],
  );

  const labelRow = (
    <div className="znc-field-label-row">
      {labelFor ? (
        <label htmlFor={id} className="znc-field-label">
          {label}
        </label>
      ) : (
        <span id={`${id}-label`} className="znc-field-label">
          {label}
        </span>
      )}
      {required && (
        <span className="znc-field-required" role="img" aria-label={requiredLabel} title={requiredLabel}>
          *
        </span>
      )}
      {help && <HelpTip text={help} label={helpLabel} />}
    </div>
  );
  const hintLine = hint && (
    <Hint id={hintId} className="znc-field-hint">
      {hint}
    </Hint>
  );
  const errorLine = error && (
    <p id={errorId} className="znc-field-error">
      {error}
    </p>
  );

  return (
    <FieldContext.Provider value={state}>
      {layout === "rows" ? (
        <div
          className={cx("znc-field", "znc-field--rows", wide && "znc-field--wide", className)}
          style={{ "--znc-field-label-width": `${labelWidth}px` } as CSSProperties}
        >
          {labelRow}
          <div className="znc-field-control">
            {children}
            {errorLine}
            {hintLine}
          </div>
        </div>
      ) : (
        <div className={cx("znc-field", wide && "znc-field--wide", className)}>
          <div className="znc-field-head">
            {labelRow}
            {hintLine}
          </div>
          {children}
          {errorLine}
        </div>
      )}
    </FieldContext.Provider>
  );
}

/** A two-column grid of fields (one column on a phone); a `wide` field spans both. */
export function FormGrid({ columns = 2, children, className }: { columns?: 1 | 2 | 3; children: ReactNode; className?: string }) {
  return <div className={cx("znc-form-grid", `znc-form-grid--${columns}`, className)}>{children}</div>;
}
