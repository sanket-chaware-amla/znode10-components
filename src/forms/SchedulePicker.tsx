import { cloneElement, isValidElement, useRef, useState, type ReactElement } from "react";
import { Button, DatePicker } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { DEFAULT_DATE_FORMAT } from "../filters/date-range";
import { usePopupVarsCss } from "../theme/popup-scope";
import { pickerPopupClass } from "../utils/antd-compat";

/** The value a schedule keeps and sends by default: a day and a time, no zone. */
export const SCHEDULE_VALUE_FORMAT = "YYYY-MM-DDTHH:mm";
/** The value of a date-only schedule. */
export const SCHEDULE_DAY_FORMAT = "YYYY-MM-DD";

const POPUP = "znc-schedule-popup";

/** Reads a value in an ISO-like format (the value formats above); anything else is no value. */
const parse = (value: string, format: string = SCHEDULE_VALUE_FORMAT): Dayjs | null => {
  if (!value) return null;
  const d = dayjs(value);
  return d.isValid() && d.format(format) === value ? d : null;
};

/** A 'YYYY-MM-DD' day as a schedule value: a Start at 00:00, an End at 23:59. */
export const dayToSchedule = (day: string, role: "start" | "end"): string => (day ? `${day}T${role === "start" ? "00:00" : "23:59"}` : "");
/** The 'YYYY-MM-DD' of a schedule value ("" for none). */
export const scheduleToDay = (value: string): string => (value ? value.slice(0, 10) : "");
/** For `disabledDate`: no day before today. */
export const beforeToday = (d: Dayjs): boolean => d.isBefore(dayjs().startOf("day"));

/** The days from the start to the end, both counted (08 to 20 December is 13); null when a date is missing or the end is before the start. */
export function scheduleDays(start: string, end: string, format: string = SCHEDULE_VALUE_FORMAT): number | null {
  const a = parse(start, format);
  const b = parse(end, format);
  if (!a || !b || b.startOf("day").isBefore(a.startOf("day"))) return null;
  return b.startOf("day").diff(a.startOf("day"), "day") + 1;
}

export interface SchedulePickerLabels {
  cancel: string;
  apply: string;
}

export interface SchedulePickerProps {
  id: string;
  /** Which end of the schedule this box is; the other end is shaded to show the span. */
  role: "start" | "end";
  /** In the value format, or "" for none. */
  value: string;
  /** The other end's value, for the shading. */
  other: string;
  /** The format the form keeps (ISO-like): SCHEDULE_VALUE_FORMAT (default) or SCHEDULE_DAY_FORMAT (no time is added). */
  valueFormat?: string;
  /** How the box shows and reads a typed date (dayjs format). Default DD-MMM-YYYY. */
  format?: string;
  onChange: (value: string) => void;
  disabledDate?: (d: Dayjs) => boolean;
  /** False for a read-only box: no × to clear it. */
  allowClear?: boolean;
  status?: "error";
  placeholder?: string;
  labels?: Partial<SchedulePickerLabels>;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-label"?: string;
  getPopupContainer?: (node: HTMLElement) => HTMLElement;
}

/**
 * One Start or End Date box of a schedule (the Admin's Promotions and Vouchers): its calendar shades the days from the Start to the End,
 * shows the picked day in the footer with Cancel and Apply, and changes nothing until Apply (a typed date applies with Enter or on leaving the
 * box). A picked day keeps the time the value already has (a Start 00:00, an End 23:59 when there is none).
 */
export function SchedulePicker({
  id,
  role,
  value,
  other,
  valueFormat = SCHEDULE_VALUE_FORMAT,
  format = DEFAULT_DATE_FORMAT,
  onChange,
  disabledDate,
  allowClear = true,
  status,
  placeholder,
  labels,
  getPopupContainer,
  ...aria
}: SchedulePickerProps) {
  const varsCss = usePopupVarsCss(`.${POPUP}`);
  const dayOnly = !valueFormat.includes("H");
  const saved = parse(value, valueFormat);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<Dayjs | null>(null);
  // The picker asks to close after every day it takes; only a click outside or Escape should close. A clicked day waits for Apply.
  const picked = useRef(false);

  const defaultTime = role === "start" ? { h: 0, m: 0 } : { h: 23, m: 59 };
  const shown = open && pending ? pending : saved;
  const otherDay = parse(other, valueFormat);
  const start = role === "start" ? shown : otherDay;
  const end = role === "end" ? shown : otherDay;

  const finish = (apply: boolean) => {
    if (apply && pending) onChange(pending.format(valueFormat));
    setOpen(false);
    setPending(null);
  };

  const withTime = (d: Dayjs, from: Dayjs | null) => {
    if (dayOnly) return d.startOf("day");
    const base = from ?? saved;
    return d.hour(base ? base.hour() : defaultTime.h).minute(base ? base.minute() : defaultTime.m).second(0).millisecond(0);
  };

  const footer = (
    <div className="znc-schedule-footer">
      <span className="znc-schedule-footer-day">{shown ? shown.format(format) : ""}</span>
      <Button size="small" onClick={() => finish(false)}>
        {labels?.cancel ?? "Cancel"}
      </Button>
      <Button size="small" type="primary" disabled={!pending} onClick={() => finish(true)}>
        {labels?.apply ?? "Apply"}
      </Button>
    </div>
  );

  return (
    <div
      className="znc-schedule"
      onMouseDown={(e) => {
        if ((e.target as HTMLElement).closest(".ant-picker-cell")) picked.current = true;
      }}
    >
      <style>{varsCss}</style>
      <DatePicker
        id={id}
        {...aria}
        {...pickerPopupClass(POPUP)}
        open={open}
        value={shown}
        format={format}
        placeholder={placeholder ?? format.toLowerCase()}
        style={{ width: "100%" }}
        status={status}
        allowClear={allowClear}
        showNow={false}
        getPopupContainer={getPopupContainer}
        disabledDate={disabledDate}
        renderExtraFooter={() => footer}
        cellRender={(current, info) => {
          if (info.type !== "date" || !isValidElement(info.originNode) || typeof current === "string" || typeof current === "number") return info.originNode;
          const node = info.originNode as ReactElement<{ className?: string }>;
          const isStart = !!start && current.isSame(start, "day");
          const isEnd = !!end && current.isSame(end, "day");
          const inside = !!start && !!end && current.isAfter(start, "day") && current.isBefore(end, "day");
          const extra = [inside && "znc-sp-in", isStart && "znc-sp-start", isEnd && "znc-sp-end"].filter(Boolean).join(" ");
          return extra ? cloneElement(node, { className: `${node.props.className ?? ""} ${extra}`.trim() }) : node;
        }}
        onOpenChange={(next) => {
          if (next) {
            setPending(saved);
            setOpen(true);
            return;
          }
          if (picked.current) {
            picked.current = false;
            return;
          }
          finish(false);
        }}
        onChange={(d) => {
          if (!d) {
            setOpen(false);
            setPending(null);
            onChange("");
            return;
          }
          const next = withTime(d, pending ?? saved);
          if (picked.current) {
            setPending(next);
            return;
          }
          onChange(next.format(valueFormat));
          setOpen(false);
          setPending(null);
        }}
      />
    </div>
  );
}

export interface ScheduleSummaryLabels {
  /** The line under the boxes; set it to undefined to leave it out. */
  hint?: (format: string, example: string) => string;
  starts: (date: string) => string;
  ends: (date: string) => string;
  duration: (days: number) => string;
}

export const DEFAULT_SCHEDULE_SUMMARY_LABELS: ScheduleSummaryLabels = {
  hint: (format, example) => `Click a field to open its calendar, or type a date as ${format} (e.g. ${example}) and press Enter.`,
  starts: (date) => `Starts: ${date}`,
  ends: (date) => `Ends: ${date}`,
  duration: (days) => `Duration: ${days} ${days === 1 ? "day" : "days"}`,
};

/** Under the two boxes: how to type a date, and the span as Starts, Ends and Duration once both dates are set and in order. */
export function ScheduleSummary({
  start,
  end,
  valueFormat = SCHEDULE_VALUE_FORMAT,
  format = DEFAULT_DATE_FORMAT,
  labels,
}: {
  start: string;
  end: string;
  valueFormat?: string;
  format?: string;
  labels?: Partial<ScheduleSummaryLabels>;
}) {
  const l = { ...DEFAULT_SCHEDULE_SUMMARY_LABELS, ...labels };
  const days = scheduleDays(start, end, valueFormat);
  const a = parse(start, valueFormat);
  const b = parse(end, valueFormat);
  return (
    <div className="znc-schedule-summary">
      {l.hint && <p className="znc-schedule-hint">{l.hint(format, dayjs(new Date(2026, 11, 8)).format(format))}</p>}
      {days != null && a && b && (
        <div role="status" className="znc-schedule-span">
          <span>{l.starts(a.format(format))}</span>
          <span>{l.ends(b.format(format))}</span>
          <span>{l.duration(days)}</span>
        </div>
      )}
    </div>
  );
}
