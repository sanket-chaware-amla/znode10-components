/**
 * The rules of the Filters panel (the Admin's grids): the kinds of column, their conditions and how a row matches. Pure functions, so a
 * list that holds every row can filter in the browser with `applyFilters`; a server list sends the applied filters instead.
 */

/** `number`: a text box whose value must be a number (checked on Apply Filters). */
export type FilterKind = "text" | "choice" | "date" | "number";

export type FilterOp =
  | "contains" | "ncontains" | "is" | "isnot" | "begins" | "nbegins" | "ends" | "nends" | "empty" | "nempty"
  | "on" | "after" | "before" | "onorafter" | "onorbefore" | "noton"
  | "eq" | "gt" | "ge" | "lt" | "le";

export const TEXT_OPS: FilterOp[] = ["contains", "ncontains", "is", "isnot", "begins", "nbegins", "ends", "nends", "empty", "nempty"];
export const CHOICE_OPS: FilterOp[] = ["is", "isnot"];
/** The value of a date condition is a day, yyyy-MM-dd. */
export const DATE_OPS: FilterOp[] = ["on", "after", "before", "onorafter", "onorbefore", "noton"];
export const NUMBER_OPS: FilterOp[] = ["eq", "gt", "ge", "lt", "le"];

/** One applied filter: the column key, the condition and the value ("" where the condition needs none). */
export interface AppliedFilter {
  column: string;
  op: FilterOp;
  value: string;
}

/** A column the Filters panel offers. */
export interface FilterField {
  key: string;
  title: string;
  /** Default "text". */
  kind?: FilterKind;
  /** The values of a "choice" column. */
  options?: string[];
  /** The conditions on offer; default by kind (a server list offers only those its server answers). */
  ops?: FilterOp[];
}

/** The English names of the conditions. Pass your own through the FilterBuilder `labels.ops`. */
export const DEFAULT_FILTER_OP_LABELS: Record<FilterOp, string> = {
  contains: "Contains",
  ncontains: "Does Not Contain",
  is: "Is",
  isnot: "Is Not",
  begins: "Begins With",
  nbegins: "Does Not Begin With",
  ends: "Ends With",
  nends: "Does Not End With",
  empty: "Is Empty",
  nempty: "Is Not Empty",
  on: "On",
  after: "After",
  before: "Before",
  onorafter: "On or After",
  onorbefore: "On or Before",
  noton: "Not On",
  eq: "Equals",
  gt: "Greater Than",
  ge: "Greater or Equal",
  lt: "Less Than",
  le: "Less or Equal",
};

export const needsValue = (op: FilterOp) => op !== "empty" && op !== "nempty";

/** The conditions of a field: its own list, or the default of its kind. */
export function opsOf(field: FilterField | undefined): FilterOp[] {
  if (field?.ops?.length) return field.ops;
  if (field?.kind === "choice") return CHOICE_OPS;
  if (field?.kind === "date") return DATE_OPS;
  if (field?.kind === "number") return NUMBER_OPS;
  return TEXT_OPS;
}

const text = (v: unknown) => (v === null || v === undefined ? "" : String(v)).trim().toLowerCase();

/** Whether one value matches one filter (text compared without case; dates as yyyy-MM-dd text, which sorts like the days). */
export function matchesFilter(raw: unknown, f: AppliedFilter): boolean {
  const v = text(raw);
  const q = text(f.value);
  switch (f.op) {
    case "contains": return v.includes(q);
    case "ncontains": return !v.includes(q);
    case "is": case "on": return v === q;
    case "isnot": case "noton": return v !== q;
    case "begins": return v.startsWith(q);
    case "nbegins": return !v.startsWith(q);
    case "ends": return v.endsWith(q);
    case "nends": return !v.endsWith(q);
    case "empty": return v === "";
    case "nempty": return v !== "";
    case "after": return v > q;
    case "before": return v < q;
    case "onorafter": return v >= q;
    case "onorbefore": return v <= q;
    case "eq": return v !== "" && Number(v) === Number(q);
    case "gt": return v !== "" && Number(v) > Number(q);
    case "ge": return v !== "" && Number(v) >= Number(q);
    case "lt": return v !== "" && Number(v) < Number(q);
    case "le": return v !== "" && Number(v) <= Number(q);
  }
}

/** The rows that match every filter. A filter with no value where one is needed is ignored. */
export function applyFilters<Row>(rows: Row[], filters: AppliedFilter[], valueOf: (row: Row, column: string) => unknown): Row[] {
  const active = filters.filter((f) => !needsValue(f.op) || f.value.trim() !== "");
  if (active.length === 0) return rows;
  return rows.filter((row) => active.every((f) => matchesFilter(valueOf(row, f.column), f)));
}
