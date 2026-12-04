import { createContext, useContext } from "react";

/** What a FormField tells the control inside it: the id its label points at, the ids that describe it, and its state. */
export interface FieldState {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
  disabled?: boolean;
}

export const FieldContext = createContext<FieldState | null>(null);

/** The surrounding FormField, if any. */
export const useField = () => useContext(FieldContext);

/**
 * The accessibility props a control takes from its FormField; a prop the control sets itself wins.
 * Returns `status: "error"` for antd controls while the field shows an error.
 */
export function useFieldControl<S extends string = never>(own: { id?: string; "aria-describedby"?: string; disabled?: boolean; status?: S }) {
  const field = useField();
  const describedBy = [field?.describedBy, own["aria-describedby"]].filter(Boolean).join(" ") || undefined;
  return {
    id: own.id ?? field?.id,
    "aria-describedby": describedBy,
    "aria-invalid": field?.invalid ? (true as const) : undefined,
    "aria-required": field?.required ? (true as const) : undefined,
    disabled: own.disabled ?? field?.disabled,
    status: own.status ?? (field?.invalid ? ("error" as const) : undefined),
  };
}
