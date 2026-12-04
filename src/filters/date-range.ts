import dayjs from "dayjs";

/**
 * The rules of the date range filters (DateRangeFilter, DateRangeInputs, DateRangesPanel): the chosen value, the presets, the day text
 * and the checks. A day is kept as yyyy-MM-dd text (no time, no time zone).
 */

export type Day = string;

export type DatePreset = "any" | "today" | "last7" | "last30" | "thisMonth" | "next7" | "next30" | "custom";

/** The chosen range: the preset (for the label) and its two days; a day is null when that end is open. */
export interface DateRangeValue {
  preset: DatePreset;
  from: Day | null;
  to: Day | null;
}

export const ANY_DATE: DateRangeValue = { preset: "any", from: null, to: null };

/** The presets that look back. */
export const DATE_PRESETS: Exclude<DatePreset, "custom">[] = ["any", "today", "last7", "last30", "thisMonth"];
/** The presets that look ahead (a Start or End Date). */
export const FORWARD_DATE_PRESETS: Exclude<DatePreset, "custom">[] = ["next7", "next30"];

/** How a day is typed and shown by default: 30-Sep-2026 (the Admin's date format). */
export const DEFAULT_DATE_FORMAT = "DD-MMM-YYYY";

export interface DateRangeLabels {
  presets: Record<DatePreset, string>;
  from: string;
  to: string;
  apply: string;
  /** The heading of the date rows in the Filters panel. */
  dates: string;
  errorEmpty: string;
  errorOrder: string;
  errorBounds: string;
  /** "Choose a range of at most 5 years." */
  errorSpan: (years: number) => string;
}

export const DEFAULT_DATE_RANGE_LABELS: DateRangeLabels = {
  presets: {
    any: "Any Time",
    today: "Today",
    last7: "Last 7 Days",
    last30: "Last 30 Days",
    thisMonth: "This Month",
    next7: "Next 7 Days",
    next30: "Next 30 Days",
    custom: "Custom Range",
  },
  from: "From",
  to: "To",
  apply: "Apply",
  dates: "Dates",
  errorEmpty: "Choose at least one date.",
  errorOrder: "The first date cannot be after the last date.",
  errorBounds: "Choose dates inside the allowed range.",
  errorSpan: (years) => `Choose a range of at most ${years} years.`,
};

/** Merges partial labels over the defaults (the presets one by one). */
export function dateRangeLabels(labels?: Partial<DateRangeLabels>): DateRangeLabels {
  return { ...DEFAULT_DATE_RANGE_LABELS, ...labels, presets: { ...DEFAULT_DATE_RANGE_LABELS.presets, ...labels?.presets } };
}

const pad = (n: number) => String(n).padStart(2, "0");
export const toDay = (d: Date): Day => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** A yyyy-MM-dd day as a local Date (never through UTC, which would move the day). */
export function dayToDate(day: Day): Date {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

/** The two days of a preset, counted from `today` (the last 7 days are today and the 6 before it). */
export function presetRange(preset: Exclude<DatePreset, "custom">, today: Date = new Date()): DateRangeValue {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const back = (days: number) => new Date(end.getFullYear(), end.getMonth(), end.getDate() - days);
  switch (preset) {
    case "today": return { preset, from: toDay(end), to: toDay(end) };
    case "last7": return { preset, from: toDay(back(6)), to: toDay(end) };
    case "last30": return { preset, from: toDay(back(29)), to: toDay(end) };
    case "thisMonth": return { preset, from: toDay(new Date(end.getFullYear(), end.getMonth(), 1)), to: toDay(end) };
    case "next7": return { preset, from: toDay(end), to: toDay(back(-6)) };
    case "next30": return { preset, from: toDay(end), to: toDay(back(-29)) };
    default: return ANY_DATE;
  }
}

/** The days to ask the server for: a preset is counted again from today (a page left open past midnight), a custom range is kept. */
export function currentRange(v: DateRangeValue, today: Date = new Date()): DateRangeValue {
  return v.preset === "custom" || v.preset === "any" ? v : presetRange(v.preset, today);
}

/** Optional limits of a range: the first and last day a picker offers, and the longest range in days. */
export interface DateBounds {
  min?: Day;
  max?: Day;
  maxSpanDays?: number;
}

export type RangeProblem = "empty" | "order" | "bounds" | "span";

/** Why a custom range cannot be applied, or null when it can. */
export function rangeProblem(from: Day | null, to: Day | null, bounds?: DateBounds): RangeProblem | null {
  if (!from && !to) return "empty";
  if (from && to && from > to) return "order";
  for (const day of [from, to]) if (day && ((bounds?.min && day < bounds.min) || (bounds?.max && day > bounds.max))) return "bounds";
  const end = to ?? bounds?.max;
  if (bounds?.maxSpanDays && from && end && (dayToDate(end).getTime() - dayToDate(from).getTime()) / 86_400_000 > bounds.maxSpanDays) return "span";
  return null;
}

/** The words for a problem. */
export function problemText(labels: DateRangeLabels, problem: RangeProblem, bounds?: DateBounds): string {
  if (problem === "empty") return labels.errorEmpty;
  if (problem === "order") return labels.errorOrder;
  if (problem === "bounds") return labels.errorBounds;
  return labels.errorSpan(bounds?.maxSpanDays ? Math.round(bounds.maxSpanDays / 366) : 0);
}

/** One date column of the Dates rows: its key, its name and whether it looks ahead. */
export interface DateRangeField {
  key: string;
  label: string;
  /** Offers Next 7 Days and Next 30 Days too (a Start or End Date). */
  forward?: boolean;
}

export type DateRanges = Record<string, DateRangeValue>;

/** Every date on Any Time. */
export const anyDates = (fields: DateRangeField[]): DateRanges => Object.fromEntries(fields.map((f) => [f.key, ANY_DATE]));

/** The dates that narrow the list (not Any Time), in the order of the fields. */
export const activeDates = (fields: DateRangeField[], value: DateRanges) => fields.filter((f) => (value[f.key] ?? ANY_DATE).preset !== "any");

/** A day in the display format, or "…" for an open end. */
export const formatDay = (day: Day | null, format: string = DEFAULT_DATE_FORMAT) => (day ? dayjs(dayToDate(day)).format(format) : "…");

/** The words of one range: the preset name, or the two days of a custom range ("01-Dec-2026 To 08-Dec-2026"). */
export function rangeText(labels: DateRangeLabels, v: DateRangeValue, format: string = DEFAULT_DATE_FORMAT): string {
  if (v.preset !== "custom") return labels.presets[v.preset];
  return `${formatDay(v.from, format)} ${labels.to} ${formatDay(v.to, format)}`;
}

/** The checks of the Filters panel's Apply for its dates: a custom range needs a day, the first not after the last. */
export function dateProblems(fields: DateRangeField[], value: DateRanges): Record<string, "empty" | "order" | null> {
  return Object.fromEntries(
    fields.map((f) => {
      const v = value[f.key];
      const problem = v?.preset === "custom" ? rangeProblem(v.from, v.to) : null;
      return [f.key, problem === "empty" || problem === "order" ? problem : null];
    }),
  );
}
