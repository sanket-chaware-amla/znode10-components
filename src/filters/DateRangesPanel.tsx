import { ArrowRightOutlined } from "@ant-design/icons";
import { DatePicker, Select } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { SCHEDULE_DAY_FORMAT, SchedulePicker } from "../forms/SchedulePicker";
import { PHONE_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import { cx } from "../utils/cx";
import {
  ANY_DATE,
  DATE_PRESETS,
  DEFAULT_DATE_FORMAT,
  FORWARD_DATE_PRESETS,
  dateRangeLabels,
  dayToDate,
  presetRange,
  rangeText,
  toDay,
  type DatePreset,
  type DateRangeField,
  type DateRangeLabels,
  type DateRanges,
  type DateRangeValue,
} from "./date-range";

interface CustomRangeProps {
  id: string;
  value: DateRangeValue;
  onPick: (v: DateRangeValue) => void;
  problem: "empty" | "order" | null;
  compact: boolean;
  format: string;
  labels: DateRangeLabels;
}

/** The From and To of a Custom Range, read from the draft (never kept apart from it), so Clear All or a reopen shows what the draft holds. */
function CustomRange({ id, value, onPick, problem, compact, format, labels }: CustomRangeProps) {
  const phone = useMediaQuery(PHONE_QUERY);
  const from: Dayjs | null = value.from ? dayjs(dayToDate(value.from)) : null;
  const to: Dayjs | null = value.to ? dayjs(dayToDate(value.to)) : null;
  const range = (a: Dayjs | null, b: Dayjs | null): DateRangeValue => ({ preset: "custom", from: a ? toDay(a.toDate()) : null, to: b ? toDay(b.toDate()) : null });

  const picker = (label: string, role: "start" | "end") => (
    <label className="znc-date-field">
      {label}
      {compact ? (
        <SchedulePicker
          id={`${id}-${role}`}
          role={role}
          valueFormat={SCHEDULE_DAY_FORMAT}
          format={format}
          value={role === "start" ? (value.from ?? "") : (value.to ?? "")}
          other={role === "start" ? (value.to ?? "") : (value.from ?? "")}
          aria-label={label}
          // A backwards range cannot be picked: To greys the days before From, From the days after To.
          disabledDate={(d) => (role === "end" ? !!from && d.isBefore(from, "day") : !!to && d.isAfter(to, "day"))}
          getPopupContainer={(node) => node.parentElement ?? document.body}
          labels={{ apply: labels.apply }}
          onChange={(day) => {
            const d = day ? dayjs(dayToDate(day)) : null;
            onPick(role === "start" ? range(d, to) : range(from, d));
          }}
        />
      ) : (
        <DatePicker
          aria-label={label}
          value={role === "start" ? from : to}
          onChange={(d) => onPick(role === "start" ? range(d, to) : range(from, d))}
          format={format}
          placeholder={format}
          allowClear
          getPopupContainer={(node) => node.parentElement ?? document.body}
        />
      )}
    </label>
  );

  return (
    <div className="znc-date-range-custom">
      <div className={cx("znc-date-range-pair", compact && !phone && "znc-date-range-pair--compact", compact && phone && "znc-date-range-pair--stacked")}>
        {picker(labels.from, "start")}
        {compact && !phone && <ArrowRightOutlined aria-hidden className="znc-date-range-arrow" />}
        {picker(labels.to, "end")}
      </div>
      {problem && (
        <div role="alert" className="znc-date-error">
          {problem === "empty" ? labels.errorEmpty : labels.errorOrder}
        </div>
      )}
    </div>
  );
}

export interface DateRangesPanelProps {
  id: string;
  fields: DateRangeField[];
  value: DateRanges;
  onChange: (next: DateRanges) => void;
  /** The checks of the last Apply, by field key (see `dateProblems`). */
  problems?: Record<string, "empty" | "order" | null>;
  /** From and To side by side under the select with the schedule calendar; a backwards range cannot be picked. */
  compact?: boolean;
  /** dayjs display format; default DD-MMM-YYYY. */
  format?: string;
  labels?: Partial<DateRangeLabels>;
}

/**
 * One row per date column ("Created Date: Last 7 Days"), with the Custom Range under its row (the date rows of the Admin's Filters panel).
 * Every choice only changes the draft passed in `value`; the owner applies it and passes back the `problems` of that Apply.
 */
export function DateRangesPanel({ id, fields, value, onChange, problems = {}, compact = false, format = DEFAULT_DATE_FORMAT, labels }: DateRangesPanelProps) {
  const l = dateRangeLabels(labels);
  const phone = useMediaQuery(PHONE_QUERY);
  const set = (key: string, v: DateRangeValue) => onChange({ ...value, [key]: v });
  return (
    <div role="group" aria-label={l.dates} className="znc-date-ranges">
      {fields.map((f) => {
        const v = value[f.key] ?? ANY_DATE;
        const presets: Exclude<DatePreset, "custom">[] = f.forward ? [...DATE_PRESETS, ...FORWARD_DATE_PRESETS] : DATE_PRESETS;
        return (
          <div key={f.key}>
            <div className="znc-date-ranges-row">
              <span id={`${id}-dates-${f.key}`} className="znc-date-ranges-label">
                {f.label}
              </span>
              <Select
                aria-labelledby={`${id}-dates-${f.key}`}
                value={v.preset}
                onChange={(p: DatePreset) => {
                  if (p === v.preset) return;
                  // A Custom Range starts empty (Apply then says "Choose at least one date.").
                  set(f.key, p === "custom" ? { preset: "custom", from: null, to: null } : presetRange(p));
                }}
                options={[...presets.map((p) => ({ value: p, label: l.presets[p] })), { value: "custom", label: l.presets.custom }]}
                labelRender={() => (!compact && v.preset === "custom" && (v.from || v.to) ? rangeText(l, v, format) : l.presets[v.preset])}
                getPopupContainer={(node) => node.parentElement ?? document.body}
              />
            </div>
            {v.preset === "custom" && (
              <div className={compact && !phone ? "znc-date-ranges-indent" : undefined}>
                <CustomRange id={`${id}-${f.key}`} value={v} onPick={(r) => set(f.key, r)} problem={problems[f.key] ?? null} compact={compact} format={format} labels={l} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
