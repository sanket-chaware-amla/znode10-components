import { useState } from "react";
import { DatePicker } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import {
  ANY_DATE,
  DEFAULT_DATE_FORMAT,
  dateRangeLabels,
  dayToDate,
  problemText,
  rangeProblem,
  toDay,
  type DateBounds,
  type DateRangeLabels,
  type DateRangeValue,
  type RangeProblem,
} from "./date-range";

export interface DateRangeInputsProps {
  /** The group's accessible name ("Order Date"). */
  label: string;
  value: DateRangeValue;
  onChange: (next: DateRangeValue) => void;
  bounds?: DateBounds;
  /** dayjs display format; default DD-MMM-YYYY. */
  format?: string;
  labels?: Partial<DateRangeLabels>;
}

/**
 * A date range as two boxes, From and To, and nothing else (the Admin's Store Overview). Either may stay empty (an open end); both empty means
 * all time. A change is passed on only when the range is allowed (in order, inside `bounds`); otherwise the reason shows under the boxes and the
 * last good range stays.
 */
export function DateRangeInputs({ label, value, onChange, bounds, format = DEFAULT_DATE_FORMAT, labels }: DateRangeInputsProps) {
  const l = dateRangeLabels(labels);
  const [from, setFrom] = useState<Dayjs | null>(value.from ? dayjs(dayToDate(value.from)) : null);
  const [to, setTo] = useState<Dayjs | null>(value.to ? dayjs(dayToDate(value.to)) : null);
  const [problem, setProblem] = useState<Exclude<RangeProblem, "empty"> | null>(null);
  const outside = (d: Dayjs) =>
    !!bounds && ((!!bounds.min && d.isBefore(dayjs(dayToDate(bounds.min)), "day")) || (!!bounds.max && d.isAfter(dayjs(dayToDate(bounds.max)), "day")));

  const change = (nextFrom: Dayjs | null, nextTo: Dayjs | null) => {
    setFrom(nextFrom);
    setTo(nextTo);
    const a = nextFrom ? toDay(nextFrom.toDate()) : null;
    const b = nextTo ? toDay(nextTo.toDate()) : null;
    if (!a && !b) {
      setProblem(null);
      onChange(ANY_DATE);
      return;
    }
    const bad = rangeProblem(a, b, bounds);
    setProblem(bad === "empty" ? null : bad);
    if (!bad) onChange({ preset: "custom", from: a, to: b });
  };

  const box = (name: string, current: Dayjs | null, set: (d: Dayjs | null) => void) => (
    <label className="znc-date-inputs-box">
      <span className="znc-date-inputs-name">{name}</span>
      <DatePicker
        aria-label={name}
        value={current}
        onChange={set}
        format={format}
        placeholder={format}
        allowClear
        disabledDate={outside}
        status={problem ? "error" : undefined}
        style={{ minWidth: 140 }}
      />
    </label>
  );

  return (
    <div role="group" aria-label={label} className="znc-date-inputs">
      <div className="znc-date-inputs-row">
        {box(l.from, from, (d) => change(d, to))}
        {box(l.to, to, (d) => change(from, d))}
      </div>
      {problem && (
        <div role="alert" className="znc-date-error">
          {problemText(l, problem, bounds)}
        </div>
      )}
    </div>
  );
}
