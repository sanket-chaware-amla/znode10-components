import { useState } from "react";
import { AutoComplete, Button, DatePicker, Input, Popover, Select } from "antd";
import dayjs from "dayjs";
import { CloseOutlined, FilterOutlined, PlusOutlined } from "@ant-design/icons";
import { PHONE_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import { PopupScope } from "../theme/popup-scope";
import { selectPopupProps } from "../utils/antd-compat";
import { cx } from "../utils/cx";
import { DateRangesPanel } from "./DateRangesPanel";
import { activeDates, anyDates, dateProblems, DEFAULT_DATE_FORMAT, type DateRangeField, type DateRangeLabels, type DateRanges } from "./date-range";
import { DEFAULT_FILTER_OP_LABELS, needsValue, opsOf, type AppliedFilter, type FilterField, type FilterOp } from "./filter-model";

export interface FilterBuilderLabels {
  button: string;
  /** The button's name when filters are applied: "Filters (2)". */
  buttonCount: (count: number) => string;
  title: string;
  intro: string;
  column: string;
  condition: string;
  value: string;
  noValue: string;
  valueRequired: string;
  numberRequired: string;
  remove: string;
  add: string;
  clearAll: string;
  apply: string;
  ops: Record<FilterOp, string>;
}

export const DEFAULT_FILTER_BUILDER_LABELS: FilterBuilderLabels = {
  button: "Filters",
  buttonCount: (count) => `Filters (${count})`,
  title: "Filter Results",
  intro: "Add a filter for each column to narrow. All filters apply together.",
  column: "Column",
  condition: "Condition",
  value: "Value",
  noValue: "No value needed",
  valueRequired: "Enter a value.",
  numberRequired: "Enter a number.",
  remove: "Remove This Filter",
  add: "Add Filter",
  clearAll: "Clear All",
  apply: "Apply Filters",
  ops: DEFAULT_FILTER_OP_LABELS,
};

export interface FilterBuilderProps {
  /** Prefix of the ids inside (the button is `${idPrefix}-filters`). */
  idPrefix: string;
  fields: FilterField[];
  applied: AppliedFilter[];
  onApply: (filters: AppliedFilter[]) => void;
  /** Values offered while typing in a text value box (up to 8 are shown). */
  suggest?: (column: string, typed: string) => string[];
  /** Date ranges as rows of their own under the filter rows: applied with Apply Filters, counted on the button, reset by Clear All. */
  dates?: { fields: DateRangeField[]; value: DateRanges; onApply: (next: DateRanges) => void; compact?: boolean; labels?: Partial<DateRangeLabels> };
  /** The longest value a filter takes. Default 100. */
  valueMaxLength?: number;
  /** dayjs display format of date values; default DD-MMM-YYYY. */
  dateFormat?: string;
  labels?: Partial<FilterBuilderLabels>;
}

/**
 * The Filters button and panel of a list (the Admin's grids): one row per column (column, condition, value), Add Filter adds a row for a
 * column not used yet, Clear All empties the rows, Apply Filters applies them together. Nothing changes until Apply; a blank value or a
 * non-number in a number column keeps the panel open with the message under that row.
 */
export function FilterBuilder({
  idPrefix,
  fields,
  applied,
  onApply,
  suggest,
  dates,
  valueMaxLength = 100,
  dateFormat = DEFAULT_DATE_FORMAT,
  labels,
}: FilterBuilderProps) {
  const l = { ...DEFAULT_FILTER_BUILDER_LABELS, ...labels, ops: { ...DEFAULT_FILTER_OP_LABELS, ...labels?.ops } };
  const phone = useMediaQuery(PHONE_QUERY);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<AppliedFilter[]>(applied);
  const [datesDraft, setDatesDraft] = useState<DateRanges>(dates?.value ?? {});
  const [dateErrors, setDateErrors] = useState<Record<string, "empty" | "order" | null>>({});
  const [listOpen, setListOpen] = useState(false);
  // The columns whose row was blank when Apply was pressed: only those rows show a message until the next Apply.
  const [touched, setTouched] = useState<string[]>([]);
  const appliedCount = applied.length + (dates ? activeDates(dates.fields, dates.value).length : 0);

  const fieldOf = (key: string) => fields.find((f) => f.key === key);
  const firstFree = (rows: AppliedFilter[]) => fields.find((f) => !rows.some((r) => r.column === f.key));
  const newRow = (rows: AppliedFilter[]): AppliedFilter | null => {
    const f = firstFree(rows);
    if (!f) return null;
    return { column: f.key, op: opsOf(f)[0]!, value: f.kind === "choice" ? (f.options?.[0] ?? "") : "" };
  };
  // A number value: digits with an optional decimal point; a sign is refused.
  const isBadNumber = (r: AppliedFilter) =>
    needsValue(r.op) && fieldOf(r.column)?.kind === "number" && !!r.value.trim() && !/^(\d+\.?\d*|\.\d+)$/.test(r.value.trim());
  const isBlank = (r: AppliedFilter) => (needsValue(r.op) && !r.value.trim()) || isBadNumber(r);
  const showError = (r: AppliedFilter) => touched.includes(r.column) && isBlank(r);

  const submit = () => {
    const blank = draft.filter(isBlank).map((r) => r.column);
    const problems = dates ? dateProblems(dates.fields, datesDraft) : {};
    if (blank.length > 0 || Object.values(problems).some(Boolean)) {
      setTouched(blank);
      setDateErrors(problems);
      return;
    }
    setTouched([]);
    setDateErrors({});
    onApply(draft);
    if (dates) dates.onApply(datesDraft);
    setOpen(false);
  };

  const suggestions = (key: string, typed: string): { value: string }[] => {
    const text = typed.trim();
    if (!suggest || !text) return [];
    return [...new Set(suggest(key, text))]
      .filter((s) => s.toLowerCase() !== text.toLowerCase())
      .slice(0, 8)
      .map((value) => ({ value }));
  };

  const set = (i: number, patch: Partial<AppliedFilter>) => {
    if ("value" in patch || "column" in patch) setTouched((t) => t.filter((c) => c !== draft[i]?.column));
    setDraft((d) => d.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  };

  const content = (
    <PopupScope>
      <div className={cx("znc-filters", phone && "znc-filters--phone")}>
        <p className="znc-filters-intro">{l.intro}</p>
        {draft.map((r, i) => {
          const field = fieldOf(r.column);
          const errorId = `${idPrefix}-filter-error-${i}`;
          const invalid = showError(r);
          const valueProps = { "aria-label": l.value, "aria-invalid": invalid || undefined, "aria-describedby": invalid ? errorId : undefined };
          // On a phone the remove button sits right after the Column select in the code too, so Tab follows the screen.
          const remove = (
            <Button
              type="text"
              className="znc-filters-remove"
              aria-label={l.remove}
              title={l.remove}
              icon={<CloseOutlined aria-hidden />}
              // The first row cannot be removed: Clear All empties the panel.
              disabled={i === 0}
              onClick={() => setDraft((d) => d.filter((_, j) => j !== i))}
            />
          );
          return (
            <div key={`${r.column}-${i}`} className="znc-filters-row-wrap">
              <div className="znc-filters-row">
                <Select
                  aria-label={l.column}
                  className="znc-filters-column"
                  value={r.column}
                  options={fields.map((f) => ({ value: f.key, label: f.title, disabled: f.key !== r.column && draft.some((x) => x.column === f.key) }))}
                  onChange={(key: string) => {
                    const next = fieldOf(key);
                    set(i, { column: key, op: opsOf(next)[0]!, value: next?.kind === "choice" ? (next.options?.[0] ?? "") : "" });
                  }}
                />
                {phone && remove}
                <Select
                  aria-label={l.condition}
                  className="znc-filters-condition"
                  value={r.op}
                  options={opsOf(field).map((op) => ({ value: op, label: l.ops[op] }))}
                  onChange={(op: FilterOp) => set(i, { op })}
                />
                {!needsValue(r.op) ? (
                  <span className="znc-filters-value znc-filters-novalue">{l.noValue}</span>
                ) : field?.kind === "date" ? (
                  <DatePicker
                    {...valueProps}
                    className="znc-filters-value"
                    format={dateFormat}
                    placeholder={dateFormat}
                    value={r.value ? dayjs(r.value) : null}
                    status={invalid ? "error" : undefined}
                    onChange={(d) => set(i, { value: d ? d.format("YYYY-MM-DD") : "" })}
                  />
                ) : field?.kind === "choice" ? (
                  <Select
                    aria-label={l.value}
                    className="znc-filters-value"
                    value={r.value}
                    options={(field.options ?? []).map((o) => ({ value: o, label: o }))}
                    onChange={(value: string) => set(i, { value })}
                  />
                ) : suggest ? (
                  <AutoComplete
                    className="znc-filters-value"
                    value={r.value}
                    options={suggestions(r.column, r.value)}
                    onChange={(value: string) => set(i, { value })}
                    onSelect={(value: string) => set(i, { value })}
                    {...selectPopupProps({ onOpenChange: setListOpen })}
                    popupMatchSelectWidth
                  >
                    <Input
                      {...valueProps}
                      placeholder={l.value}
                      maxLength={valueMaxLength}
                      status={invalid ? "error" : undefined}
                      onPressEnter={() => {
                        // Enter picks a suggestion while the list is open; otherwise it applies.
                        if (listOpen && suggestions(r.column, r.value).length > 0) return;
                        submit();
                      }}
                    />
                  </AutoComplete>
                ) : (
                  <Input
                    {...valueProps}
                    className="znc-filters-value"
                    placeholder={l.value}
                    maxLength={valueMaxLength}
                    value={r.value}
                    status={invalid ? "error" : undefined}
                    inputMode={field?.kind === "number" ? "decimal" : undefined}
                    onChange={(e) => set(i, { value: e.target.value })}
                    onPressEnter={submit}
                  />
                )}
                {!phone && remove}
              </div>
              {invalid && (
                <span id={errorId} role="alert" className="znc-filters-error">
                  {isBadNumber(r) ? l.numberRequired : l.valueRequired}
                </span>
              )}
            </div>
          );
        })}
        {dates && (
          <div className={cx("znc-filters-dates", draft.length > 0 && "znc-filters-dates--ruled")}>
            <span className="znc-filters-dates-title">{dates.labels?.dates ?? "Dates"}</span>
            <DateRangesPanel
              id={idPrefix}
              fields={dates.fields}
              value={datesDraft}
              problems={dateErrors}
              compact={dates.compact}
              format={dateFormat}
              labels={dates.labels}
              onChange={(next) => {
                setDatesDraft(next);
                setDateErrors({});
              }}
            />
          </div>
        )}
        <div className="znc-filters-footer">
          <Button
            type="link"
            icon={<PlusOutlined aria-hidden />}
            disabled={!firstFree(draft)}
            className="znc-filters-add"
            onClick={() => {
              const row = newRow(draft);
              if (row) setDraft((d) => [...d, row]);
            }}
          >
            {l.add}
          </Button>
          <span className="znc-grow" />
          <Button
            onClick={() => {
              setDraft([]);
              if (dates) setDatesDraft(anyDates(dates.fields));
              setDateErrors({});
            }}
          >
            {l.clearAll}
          </Button>
          <Button type="primary" onClick={submit}>
            {l.apply}
          </Button>
        </div>
      </div>
    </PopupScope>
  );

  if (fields.length === 0 && !dates) return null;
  return (
    <Popover
      trigger="click"
      placement="bottomLeft"
      // Slides left to stay inside a narrow window rather than cut off Apply Filters.
      align={{ overflow: { adjustX: true, adjustY: true, shiftX: true } }}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setTouched([]);
        setDateErrors({});
        if (next) {
          // With date rows the panel opens without an empty filter row, so a date can be applied on its own.
          setDraft(applied.length || dates ? applied : [newRow([])].filter((r): r is AppliedFilter => !!r));
          if (dates) setDatesDraft(dates.value);
        }
      }}
      title={l.title}
      content={content}
    >
      <Button id={`${idPrefix}-filters`} icon={<FilterOutlined aria-hidden />} aria-expanded={open} aria-label={appliedCount ? l.buttonCount(appliedCount) : undefined}>
        {l.button}
        {appliedCount > 0 && (
          <span aria-hidden className="znc-count-badge">
            {appliedCount}
          </span>
        )}
      </Button>
    </Popover>
  );
}
