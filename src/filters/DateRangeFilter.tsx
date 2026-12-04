import { useState } from "react";
import { Button, DatePicker, Popover } from "antd";
import { CheckOutlined } from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";
import { QuickFilterButton } from "../forms/QuickFilterButton";
import { PopupScope } from "../theme/popup-scope";
import { cx } from "../utils/cx";
import {
  DATE_PRESETS,
  DEFAULT_DATE_FORMAT,
  dateRangeLabels,
  dayToDate,
  presetRange,
  problemText,
  rangeProblem,
  rangeText,
  toDay,
  type DateBounds,
  type DatePreset,
  type DateRangeLabels,
  type DateRangeValue,
  type RangeProblem,
} from "./date-range";

export interface DateRangeFilterProps {
  id: string;
  /** The word before the value ("Sign Up Date"). */
  label: string;
  value: DateRangeValue;
  onChange: (next: DateRangeValue) => void;
  /** The presets on offer; default Any Time, Today, Last 7 Days, Last 30 Days, This Month. */
  presets?: Exclude<DatePreset, "custom">[];
  bounds?: DateBounds;
  /** dayjs display format; default DD-MMM-YYYY. */
  format?: string;
  labels?: Partial<DateRangeLabels>;
}

/**
 * A date range as one quick filter, "Sign Up Date: Last 30 Days ▾" (the Admin's grids). Presets plus a Custom Range of two days (either end
 * may stay open). Send the two days as `from` and `to` (yyyy-MM-dd); use `currentRange` before asking the server, so a preset is counted
 * again from today.
 */
export function DateRangeFilter({ id, label, value, onChange, presets = DATE_PRESETS, bounds, format = DEFAULT_DATE_FORMAT, labels }: DateRangeFilterProps) {
  const l = dateRangeLabels(labels);
  const [open, setOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(value.preset === "custom");
  const [from, setFrom] = useState<Dayjs | null>(value.from ? dayjs(dayToDate(value.from)) : null);
  const [to, setTo] = useState<Dayjs | null>(value.to ? dayjs(dayToDate(value.to)) : null);
  const [problem, setProblem] = useState<RangeProblem | null>(null);

  const pick = (preset: Exclude<DatePreset, "custom">) => {
    setOpen(false);
    setCustomOpen(false);
    setProblem(null);
    if (preset !== value.preset) onChange(presetRange(preset));
  };

  const apply = () => {
    const a = from ? toDay(from.toDate()) : null;
    const b = to ? toDay(to.toDate()) : null;
    const bad = rangeProblem(a, b, bounds);
    setProblem(bad);
    if (bad) return;
    setOpen(false);
    onChange({ preset: "custom", from: a, to: b });
  };

  const box = (name: string, current: Dayjs | null, set: (d: Dayjs | null) => void) => (
    <label className="znc-date-field">
      {name}
      <DatePicker
        aria-label={name}
        value={current}
        onChange={(d) => {
          set(d);
          setProblem(null);
        }}
        format={format}
        placeholder={format}
        allowClear
        getPopupContainer={(node) => node.parentElement ?? document.body}
      />
    </label>
  );

  const content = (
    <PopupScope>
      <div role="group" aria-label={label} className="znc-date-menu">
        {presets.map((p) => {
          const on = p === value.preset && !customOpen;
          return (
            <button key={p} type="button" aria-pressed={on} onClick={() => pick(p)} className={cx("znc-date-menu-item", on && "znc-date-menu-item--on")}>
              {l.presets[p]}
              {on && <CheckOutlined aria-hidden />}
            </button>
          );
        })}
        <button
          type="button"
          aria-pressed={customOpen}
          aria-expanded={customOpen}
          onClick={() => setCustomOpen((v) => !v)}
          className={cx("znc-date-menu-item", (customOpen || value.preset === "custom") && "znc-date-menu-item--on")}
        >
          {l.presets.custom}
          {value.preset === "custom" && <CheckOutlined aria-hidden />}
        </button>
        {customOpen && (
          <div className="znc-date-custom">
            {box(l.from, from, setFrom)}
            {box(l.to, to, setTo)}
            {problem && (
              <div role="alert" className="znc-date-error">
                {problemText(l, problem, bounds)}
              </div>
            )}
            <Button type="primary" onClick={apply}>
              {l.apply}
            </Button>
          </div>
        )}
      </div>
    </PopupScope>
  );

  return (
    <Popover trigger="click" open={open} onOpenChange={setOpen} placement="bottomRight" arrow={false} content={content}>
      <QuickFilterButton id={id} open={open} aria-haspopup="dialog" label={label} value={rangeText(l, value, format)} />
    </Popover>
  );
}
