import { useMemo, useState } from "react";
import {
  ANY_DATE,
  AppliedFilters,
  DateRangeFilter,
  DateRangeInputs,
  DateRangesPanel,
  DEFAULT_FILTER_OP_LABELS,
  FilterBuilder,
  FilterChip,
  MultiPicker,
  anyDates,
  applyFilters,
  dateProblems,
  presetRange,
  rangeText,
  DEFAULT_DATE_RANGE_LABELS,
  toDay,
  type AppliedFilter,
  type DateRangeField,
  type DateRanges,
  type DateRangeValue,
  type FilterField,
  type PickerChoice,
  type PickerNode,
} from "../../src";
import { Labelled, Row, Variant, type DemoGroup } from "./Variant";

interface Account {
  name: string;
  code: string;
  status: string;
  orders: number;
  created: string;
}

const accounts: Account[] = [
  { name: "Acme Corp", code: "ACME", status: "Active", orders: 124, created: "2026-11-02" },
  { name: "Globex", code: "GLBX", status: "Active", orders: 38, created: "2026-10-18" },
  { name: "Initech", code: "INIT", status: "Inactive", orders: 0, created: "2026-09-30" },
  { name: "Umbrella Supply", code: "UMBR", status: "Pending Approval", orders: 12, created: "2026-11-28" },
  { name: "Hooli", code: "HOOL", status: "Active", orders: 210, created: "2026-08-14" },
];

const fields: FilterField[] = [
  { key: "name", title: "Account Name" },
  { key: "code", title: "Account Code" },
  { key: "status", title: "Status", kind: "choice", options: ["Active", "Inactive", "Pending Approval"] },
  { key: "orders", title: "Orders", kind: "number", ops: ["eq", "gt", "ge", "lt", "le"] },
  { key: "created", title: "Created Date", kind: "date" },
];

const valueOf = (row: Account, column: string) => row[column as keyof Account];

function FilterBuilderDemo({ withDates = false }: { withDates?: boolean }) {
  const [applied, setApplied] = useState<AppliedFilter[]>([{ column: "status", op: "is", value: "Active" }]);
  const dateFields: DateRangeField[] = [{ key: "created", label: "Created Date" }];
  const [dates, setDates] = useState<DateRanges>(anyDates(dateFields));
  const rows = applyFilters(accounts, applied, valueOf);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Row>
        <FilterBuilder
          idPrefix={withDates ? "fb-dates" : "fb"}
          fields={withDates ? fields.filter((f) => f.kind !== "date") : fields}
          applied={applied}
          onApply={setApplied}
          suggest={(column, typed) => accounts.map((a) => String(valueOf(a, column))).filter((v) => v.toLowerCase().includes(typed.toLowerCase()))}
          dates={withDates ? { fields: dateFields, value: dates, onApply: setDates } : undefined}
        />
      </Row>
      {applied.length > 0 && (
        <AppliedFilters label="Applied filters" onClear={() => setApplied([])}>
          {applied.map((f) => {
            const field = fields.find((x) => x.key === f.column)!;
            const condition = DEFAULT_FILTER_OP_LABELS[f.op].toLowerCase();
            return (
              <FilterChip
                key={f.column}
                column={field.title}
                condition={condition}
                value={f.value || undefined}
                label={`${field.title} ${condition} ${f.value}`}
                removeLabel={`Remove ${field.title} filter`}
                onRemove={() => setApplied((a) => a.filter((x) => x.column !== f.column))}
              />
            );
          })}
        </AppliedFilters>
      )}
      <code style={{ fontSize: 12, color: "var(--znc-color-text-secondary)" }}>
        {rows.length} of {accounts.length} rows match: {rows.map((r) => r.name).join(", ") || "none"}
        {withDates && ` · Created Date: ${rangeText(DEFAULT_DATE_RANGE_LABELS, dates.created ?? ANY_DATE)}`}
      </code>
    </div>
  );
}

function DateRangeFilterDemo() {
  const [value, setValue] = useState<DateRangeValue>(presetRange("last30"));
  return (
    <Labelled label={`from: ${value.from ?? "none"} · to: ${value.to ?? "none"}`}>
      <DateRangeFilter id="signup" label="Sign Up Date" value={value} onChange={setValue} />
    </Labelled>
  );
}

function DateRangeInputsDemo() {
  const [value, setValue] = useState<DateRangeValue>(ANY_DATE);
  const today = toDay(new Date());
  return (
    <Labelled label={`onChange: ${value.preset === "any" ? "all time" : `${value.from ?? "…"} to ${value.to ?? "…"}`}`}>
      <DateRangeInputs label="Order Date" value={value} onChange={setValue} bounds={{ min: "2000-01-01", max: today, maxSpanDays: 1830 }} />
    </Labelled>
  );
}

function DateRangesPanelDemo({ compact = false }: { compact?: boolean }) {
  const dateFields: DateRangeField[] = [
    { key: "created", label: "Created Date" },
    { key: "start", label: "Start Date", forward: true },
  ];
  const [value, setValue] = useState<DateRanges>({ created: presetRange("last7"), start: { preset: "custom", from: null, to: null } });
  const [problems, setProblems] = useState<Record<string, "empty" | "order" | null>>({});
  return (
    <div style={{ maxWidth: 520, display: "flex", flexDirection: "column", gap: 12 }}>
      <DateRangesPanel
        id={compact ? "drp-compact" : "drp"}
        fields={dateFields}
        value={value}
        compact={compact}
        problems={problems}
        onChange={(next) => {
          setValue(next);
          setProblems({});
        }}
      />
      <div>
        <button type="button" onClick={() => setProblems(dateProblems(dateFields, value))}>
          Check like Apply Filters
        </button>
      </div>
    </div>
  );
}

const storeNodes: PickerNode[] = [
  { id: "1", label: "Maxwell's Hardware", code: "MAXW" },
  ...Array.from({ length: 9 }, (_, i) => ({ id: `1-${i + 1}`, label: `Maxwell's Branch ${i + 1}`, code: `MAXW-${i + 1}`, parentId: "1" })),
  { id: "2", label: "Fine Foods", code: "FINE" },
  { id: "2-1", label: "Fine Foods East", code: "FINE-E", parentId: "2" },
  { id: "2-2", label: "Fine Foods West", code: "FINE-W", parentId: "2" },
  { id: "3", label: "Cloud Nine Apparel", code: "CLD9" },
  { id: "4", label: "Northwind Traders", code: "NWND" },
];

function MultiPickerDemo({ state }: { state?: "loading" | "failed" }) {
  const [selected, setSelected] = useState<PickerChoice[]>(state ? [] : [{ id: "3", label: "Cloud Nine Apparel" }]);
  const nodes = useMemo(() => (state ? [] : storeNodes), [state]);
  return (
    <Labelled label={`${selected.length} chosen`}>
      <MultiPicker
        id={`picker-${state ?? "ok"}`}
        label="Store"
        title="Stores"
        allLabel="All Stores"
        placeholder="Search Stores"
        hint="Searches Store name and code."
        nodes={nodes}
        selected={selected}
        cap={5}
        childKind="B Store"
        loading={state === "loading"}
        failed={state === "failed"}
        onApply={setSelected}
      />
    </Labelled>
  );
}

export const filtersGroup: DemoGroup = {
  key: "filters",
  heading: "Filters",
  demos: [
    {
      key: "filter-builder",
      label: "FilterBuilder",
      description: "The Filters button and panel: one row per column (column, condition, value). Nothing changes until Apply Filters.",
      render: () => (
        <>
          <Variant title="Text, choice, number and date columns" note="Try a blank value or a letter in Orders, then Apply Filters. The value box suggests values as you type.">
            <FilterBuilderDemo />
          </Variant>
          <Variant title="With date range rows" note="The dates are rows of their own under the filters, counted on the button and reset by Clear All.">
            <FilterBuilderDemo withDates />
          </Variant>
        </>
      ),
    },
    {
      key: "date-range-filter",
      label: "DateRangeFilter",
      description: "A date range as one quick filter: presets plus a Custom Range.",
      render: () => (
        <Variant title="Presets and Custom Range" note="Choose Custom Range to pick two days; either end may stay open.">
          <DateRangeFilterDemo />
        </Variant>
      ),
    },
    {
      key: "date-range-inputs",
      label: "DateRangeInputs",
      description: "Two date boxes, From and To. A change is passed on only when the range is allowed.",
      render: () => (
        <Variant title="With bounds" note="Days before 2000 or after today are greyed; a range over five years, or a From after the To, says why under the boxes.">
          <DateRangeInputsDemo />
        </Variant>
      ),
    },
    {
      key: "date-ranges-panel",
      label: "DateRangesPanel",
      description: "One row per date column with a Custom Range under its row, as in the Filters panel.",
      render: () => (
        <>
          <Variant title="Default" note="Start Date looks ahead, so it also offers Next 7 Days and Next 30 Days.">
            <DateRangesPanelDemo />
          </Variant>
          <Variant title="compact" note="From and To side by side with the schedule calendar; a backwards range cannot be picked.">
            <DateRangesPanelDemo compact />
          </Variant>
        </>
      ),
    },
    {
      key: "multi-picker",
      label: "MultiPicker",
      description: "A multi-select quick filter with a tree, a search, All / Chosen, a cap, and Apply.",
      render: () => (
        <>
          <Variant title="Tree with children" note="A parent takes its children too. Maxwell's Hardware shows five branches, then Show all. Arrow keys move in the tree.">
            <MultiPickerDemo />
          </Variant>
          <Variant title="Loading and failed">
            <Row>
              <MultiPickerDemo state="loading" />
              <MultiPickerDemo state="failed" />
            </Row>
          </Variant>
        </>
      ),
    },
  ],
};
