# @znode/components

Shared React components and design tokens for Znode apps: the shell, dashboard cards, grids, form fields, dialogs and more, in the
look of the modern Znode Admin. Every component is configured through props and carries no business logic, data or wording, so any
React app can use it and give it its own brand.

- React 18.3+ or 19, antd 5.22+ or 6, @ant-design/icons 5 or 6, dayjs 1.11 (peer dependencies: your app provides them; antd
  already installs dayjs).
- ESM, typed, tree-shakable: import from the root or from a folder entry (`@znode/components/forms`).
- One stylesheet. Every class starts with `znc-` and every CSS variable with `--znc-`, so nothing leaks into your app.
- Every visible text is a prop (English defaults only for generic words like "Previous", "Next" and "Cancel").

**See every component and its variants live: https://znode10-components.vercel.app** (or run it yourself: clone this repo,
`npm install`, `npm run dev`, then open http://localhost:5180).

## Contents

- [Install](#install)
- [Quick start](#quick-start)
- [Theming](#theming)
- [Examples](#examples): buttons, form fields, React Hook Form, status pills, dashboard, list page, dialog, app shell, empty and error states,
  filters and date ranges, multi picker, colour field, lookup, schedule, choice tiles, Add and Manage page header, refresh, reorder,
  phone cards and pinned strip
- [Components](#components)
- [Router links](#router-links)
- [Run the gallery and work on the package](#run-the-gallery-and-work-on-the-package)
- [Accessibility](#accessibility)
- [Status](#status)

## Install

The package is not on npm. Install it straight from GitHub; npm builds it on install.

```
npm install github:sanket-chaware-amla/znode10-components
```

Your app needs the peer dependencies (most React + antd apps already have them):

```
npm install react react-dom antd @ant-design/icons dayjs
```

npm 11 may print an `allow-scripts` warning for `@znode/components`: the package is already built by then, so you can ignore it.
To stay on one exact version, pin a commit: `npm install github:sanket-chaware-amla/znode10-components#03f8317`. To update later,
run the install command again.

<details>
<summary>Without access to GitHub from the app (a .tgz file)</summary>

```
git clone https://github.com/sanket-chaware-amla/znode10-components.git
cd znode10-components
npm install
npm pack                                 # creates znode-components-0.2.0.tgz
cd <your app>
npm install <path>/znode-components-0.2.0.tgz
```

Install the `.tgz`, not the folder: a folder install links the package's own copy of React, and two copies of React break hooks.

</details>

## Quick start

Import the stylesheet once, wrap the app in `ZnodeThemeProvider`, and use the components:

```tsx
// main.tsx
import { createRoot } from "react-dom/client";
import "@znode/components/styles.css";
import { ZnodeThemeProvider } from "@znode/components";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <ZnodeThemeProvider>
    <App />
  </ZnodeThemeProvider>,
);
```

```tsx
// App.tsx
import { Button, Card, FormField, TextInput } from "@znode/components";

export function App() {
  return (
    <div style={{ padding: 24 }}>
      <Card title="Store Details">
        <FormField id="store-name" label="Store Name" required hint="Shown to buyers.">
          <TextInput />
        </FormField>
        <Button kind="primary">Save</Button>
      </Card>
    </div>
  );
}
```

`ZnodeThemeProvider` puts the `--znc-*` variables on a `.znc-root` wrapper and adds an antd `ConfigProvider` with the same theme,
so plain antd components inside it match too. If your app already has a `ConfigProvider`, keep it outside: nested providers merge.
Pass `withAntd={false}` to manage the antd theme yourself with `createAntdTheme()`.

## Theming

| Prop | What it changes | Default |
|---|---|---|
| `brand` | `{ primary, secondary, tertiary }`: fills, outlines, links, pills, focus ring | Znode Blue `#26468f / #3a6bc4 / #1b5aa6` |
| `colors` | Any colour token, e.g. `{ pageBackground: "#f5f6f8" }` | Admin tokens |
| `navBackground` | Top bar and sidebar background | A very dark shade of Primary |
| `fontFamily` | Font stack | IBM Plex Sans |
| `density` | `compact` (40 px rows, 32 px controls) or `comfortable` | `compact` |
| `showHints` | Hint lines drawn (still read by screen readers when off) | `true` |
| `antdTheme` | Extra antd theme merged over the generated one | none |

Your own brand, for example navy with your app's font:

```tsx
<ZnodeThemeProvider
  brand={{ primary: "#1f3a6e", secondary: "#3a5f9e", tertiary: "#1f4f8f" }}
  navBackground="#14284d"
  fontFamily='"Public Sans Variable", system-ui, sans-serif'
  density="comfortable"
>
  <App />
</ZnodeThemeProvider>
```

The provider works out readable text colours and the focus ring from your brand. Without a provider the stylesheet still applies the
default Znode Blue values from `:root`. `useZnodeTheme()` gives the current brand, density and CSS variables to your own components.

## Examples

Full working pages are in [`examples/`](examples): a dashboard in the app shell, a list page with a delete dialog, and a form.

### Buttons

```tsx
import { PlusOutlined } from "@ant-design/icons";
import { Button } from "@znode/components";

<Button kind="primary" icon={<PlusOutlined />}>Add New Account</Button>   // the one main action
<Button>Cancel</Button>                                                    // secondary (the default)
<Button kind="tertiary">Reset</Button>                                     // text button
<Button kind="link">View all</Button>
<Button kind="danger">Delete</Button>
<Button kind="primary" loading>Saving</Button>
<Button kind="primary" htmlType="submit" size="large">Save</Button>      // antd's size, htmlType, href, disabled… all work
```

### Form fields

`FormField` draws the label, required star, help tip, hint and error. The control inside picks up the field's `id`,
`aria-describedby`, `aria-invalid`, `aria-required` and the red error outline on its own.

```tsx
import { Checkbox, FormField, FormGrid, PasswordInput, RadioGroup, Select, Switch, TextArea, TextInput } from "@znode/components";

<FormGrid columns={2}>
  <FormField id="name" label="Store Name" required error={errors.name}>
    <TextInput maxLength={100} />
  </FormField>
  <FormField id="code" label="Store Code" help="A short unique code, letters and digits only.">
    <TextInput />
  </FormField>
  <FormField id="type" label="Store Type" required>
    <Select placeholder="Select a type" options={[{ value: "b2b", label: "B2B" }, { value: "b2c", label: "B2C" }]} />
  </FormField>
  <FormField id="langs" label="Languages">
    <Select mode="multiple" showSearch options={[{ value: "en", label: "English" }, { value: "fr", label: "French" }]} />
  </FormField>
  <FormField id="password" label="Admin Password">
    <PasswordInput autoComplete="new-password" />
  </FormField>
  <FormField id="mode" label="Store Mode" labelFor={false}>
    <RadioGroup options={[{ value: "live", label: "Live" }, { value: "preview", label: "Preview" }]} defaultValue="live" />
  </FormField>
  <FormField id="notes" label="Notes" wide>
    <TextArea rows={3} maxLength={500} showCount />
  </FormField>
  <FormField id="active" label="Active" layout="rows">
    <Switch defaultChecked />
  </FormField>
  <Checkbox>Send a welcome email</Checkbox>
</FormGrid>
```

- `layout="rows"` puts the label on the left; `wide` spans both grid columns.
- For radio and checkbox groups set `labelFor={false}`, so the group is named by the label.

### With React Hook Form

```tsx
import { Controller, useForm } from "react-hook-form";
import { Button, FormField, Select, TextInput } from "@znode/components";

interface StoreForm { name: string; type?: string }

export function StoreDetails() {
  const { control, handleSubmit } = useForm<StoreForm>({ defaultValues: { name: "" } });
  return (
    <form onSubmit={handleSubmit((values) => console.log(values))}>
      <Controller
        name="name"
        control={control}
        rules={{ required: "Enter the store name." }}
        render={({ field, fieldState }) => (
          <FormField id="name" label="Store Name" required error={fieldState.error?.message}>
            <TextInput {...field} />
          </FormField>
        )}
      />
      <Controller
        name="type"
        control={control}
        render={({ field }) => (
          <FormField id="type" label="Store Type">
            <Select value={field.value} onChange={field.onChange} onBlur={field.onBlur} options={[{ value: "b2b", label: "B2B" }]} />
          </FormField>
        )}
      />
      <Button kind="primary" htmlType="submit">Save</Button>
    </form>
  );
}
```

### Status pills

```tsx
import { Pill, formatStatus, statusTone } from "@znode/components";

<Pill tone="success">Active</Pill>
<Pill tone="warning">Pending Approval</Pill>
<Pill tone="danger">Cancelled</Pill>
<Pill colors={{ background: "#fde8f1", text: "#8a1446" }}>Back Ordered</Pill>   // exact colours

// From a status code: statusTone guesses the tone, formatStatus turns "PENDING_APPROVAL" into "Pending Approval".
<Pill tone={statusTone(order.statusCode)}>{formatStatus(order.statusCode)}</Pill>
```

Tones: `neutral`, `success`, `warning`, `danger`, `info`, `pending`, `ai`, `subtle`, `secondary`, `tertiary`.

### Dashboard

```tsx
import { DollarOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { KpiCard, KpiGrid, Panel, PanelBody, PanelFooterLink, formatCompactMoney } from "@znode/components";

<KpiGrid>
  <KpiCard title="Total Orders" value="1,240" description="Last 7 Days" icon={<ShoppingCartOutlined />} href="/orders" linkLabel="View Orders" />
  <KpiCard title="Total Sales" value={formatCompactMoney(124712.4, "$")} fullValue="Total Sales: $124,712.40" icon={<DollarOutlined />} tone="success" />
  <KpiCard title="Pending Quotes" loading />
  <KpiCard title="Returns" failed failedText="Could not load returns." tone="danger" />
</KpiGrid>

<Panel title="Recent Orders" help={{ text: "The last orders placed in all stores." }} footer={<PanelFooterLink href="/orders">View All Orders</PanelFooterLink>}>
  <PanelBody>…a table or a chart…</PanelBody>
</Panel>
```

`KpiGrid` balances the cards in rows for the width it has; `columns={3}` fixes the count. `DashboardSkeleton` shows the whole
dashboard while it loads.

### List page: header, search, filter, table, pager

```tsx
import { useState } from "react";
import { DataTable, EmptyState, PageHeader, Pill, SearchInput, StatusFilter } from "@znode/components";

interface Account { id: string; name: string; status: "Active" | "Inactive" }

export function Accounts({ rows, total }: { rows: Account[]; total: number }) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(25);
  const [status, setStatus] = useState("all");

  return (
    <>
      <PageHeader title="Accounts" count={total} primaryAction={{ label: "Add New Account", href: "/accounts/new" }} />
      <DataTable<Account>
        label="Accounts"
        rowKey="id"
        dataSource={rows}
        columns={[
          { key: "name", title: "Account Name", dataIndex: "name" },
          { key: "status", title: "Status", render: (_, row) => <Pill tone={row.status === "Active" ? "success" : "subtle"}>{row.status}</Pill> },
        ]}
        toolbar={
          <>
            <SearchInput placeholder="Search Accounts" hint="Searches name and code." onSearch={(text) => console.log(text)} />
            <StatusFilter
              label="Status"
              value={status}
              onChange={setStatus}
              options={[{ key: "all", label: "All Accounts" }, { key: "active", label: "Active" }, { key: "inactive", label: "Inactive" }]}
            />
          </>
        }
        empty={<EmptyState title="No Accounts Yet" text="Accounts you add will appear here." />}
        pager={{ id: "accounts-pager", page, size, total, onChange: (p, s) => { setPage(p); setSize(s); } }}
      />
    </>
  );
}
```

`DataTable` takes every antd `Table` prop (`columns`, `rowSelection`, `onChange`…), plus `loading` (skeleton rows on the first load),
`empty`, `toolbar`, `filters` (an `AppliedFilters` row of `FilterChip`s), `pager` and `bare` (no card around it).

### Dialog

```tsx
import { useState } from "react";
import { WarningOutlined } from "@ant-design/icons";
import { Button, DialogFrame } from "@znode/components";

export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button kind="danger" onClick={() => setOpen(true)}>Delete</Button>
      {open && (
        <DialogFrame
          title="Delete Account?"
          subtitle="Acme Corp and its 12 users will be removed. This can't be undone."
          badge={{ icon: <WarningOutlined />, tone: "danger" }}
          onCancel={() => setOpen(false)}
          primary={{ label: "Delete", danger: true, onClick: () => setOpen(false) }}
        >
          Orders placed by this account stay in the order history.
        </DialogFrame>
      )}
    </>
  );
}
```

Esc and Cancel close it; a backdrop click doesn't (`maskClosable` to allow it). Focus goes back to the button that opened it.
`secondary` adds a second choice, `closeLabel` adds a ×, `footerStart` adds a note at the left of the footer.

### App shell: top bar and sidebar

```tsx
import { AppShell, ProfileButton, ShellSearch, Sidebar, TopBar } from "@znode/components";

<AppShell
  topBar={
    <TopBar
      product="Commerce Portal"
      center={<ShellSearch placeholder="Search orders" onSearch={(text, type) => console.log(text, type)} types={[{ key: "orders", label: "Orders" }, { key: "customers", label: "Customers" }]} />}
      actions={<ProfileButton name="Jane Doe" role="Order Manager" />}
    />
  }
  sidebar={
    <Sidebar
      activeKey="orders"
      filter={{ placeholder: "Filter menu" }}
      sections={[
        { key: "main", groups: [
          { key: "dashboard", label: "Dashboard", href: "/" },
          { key: "oms", label: "Orders", children: [
            { key: "orders", label: "Orders", href: "/orders" },
            { key: "quotes", label: "Quotes", href: "/quotes" },
          ] },
        ] },
        { key: "people", heading: "Customers", groups: [{ key: "accounts", label: "Accounts", href: "/accounts" }] },
      ]}
    />
  }
>
  {/* the page */}
</AppShell>
```

On phones the sidebar becomes a drawer: pass `onMenuClick` to `TopBar` and `drawerOpen` / `onDrawerClose` to `AppShell`.
`collapsed` shows the 72 px icon rail instead of the full menu.

### Empty, error and loading states

```tsx
import { Button, Callout, EmptyState, ErrorBanner, LoadingBlock } from "@znode/components";

<EmptyState title="No Accounts Yet" text="Accounts you add will appear here.">
  <Button kind="primary">Add New Account</Button>
</EmptyState>

<ErrorBanner message="We couldn't load the orders. Check your connection and try again." onRetry={refetch} />

<LoadingBlock rows={3} />

<Callout tone="warning">This store has no shipping method yet.</Callout>
```

### Filters panel

The Filters button opens one row per column (column, condition, value). Nothing changes until Apply Filters; a blank value or a
letter in a number column keeps the panel open with the message under that row. A list that holds every row can filter in the
browser with `applyFilters`; a server list sends `applied` to its server instead.

```tsx
import { useState } from "react";
import { FilterBuilder, applyFilters, type AppliedFilter, type FilterField } from "@znode/components";

const fields: FilterField[] = [
  { key: "name", title: "Account Name" },                                    // text: Contains, Is, Begins With…
  { key: "status", title: "Status", kind: "choice", options: ["Active", "Inactive"] },
  { key: "orders", title: "Orders", kind: "number", ops: ["eq", "gt", "lt"] },
  { key: "created", title: "Created Date", kind: "date" },                   // the value is yyyy-MM-dd
];

function AccountFilters({ rows }: { rows: Account[] }) {
  const [applied, setApplied] = useState<AppliedFilter[]>([]);
  const shown = applyFilters(rows, applied, (row, column) => row[column as keyof Account]);
  return <FilterBuilder idPrefix="accounts" fields={fields} applied={applied} onApply={setApplied} />;
}
```

Pass `suggest={(column, typed) => string[]}` to suggest values as the person types, `dates={{ fields, value, onApply }}` to add
date range rows under the filters, and `labels` (including `labels.ops`) for your own wording. Show what is applied with
`FilterChip` and `AppliedFilters`.

### Date range filters

```tsx
import { DateRangeFilter, DateRangeInputs, currentRange, presetRange, type DateRangeValue } from "@znode/components";

const [signUp, setSignUp] = useState<DateRangeValue>(presetRange("last30"));

// "Sign Up Date: Last 30 Days ▾" with Any Time, Today, Last 7 Days, Last 30 Days, This Month and a Custom Range
<DateRangeFilter id="signup" label="Sign Up Date" value={signUp} onChange={setSignUp} />

// Just From and To, with limits: nothing before 2000, nothing after today, at most five years
<DateRangeInputs label="Order Date" value={range} onChange={setRange} bounds={{ min: "2000-01-01", max: today, maxSpanDays: 1830 }} />

// Before asking the server, count a preset again from today (a page left open past midnight)
const { from, to } = currentRange(signUp);   // "2026-11-05", "2026-12-04" (yyyy-MM-dd, or null for an open end)
```

Dates show as `DD-MMM-YYYY` (08-Dec-2026); pass `format` with any dayjs format to change it. `DateRangesPanel` is the one-row-per-date
column version used inside the Filters panel.

### Multi picker (tree)

```tsx
import { MultiPicker, type PickerChoice, type PickerNode } from "@znode/components";

const nodes: PickerNode[] = [
  { id: "1", label: "Maxwell's Hardware", code: "MAXW" },
  { id: "1-1", label: "Maxwell's East", code: "MAXW-E", parentId: "1" },
  { id: "2", label: "Fine Foods", code: "FINE" },
];
const [stores, setStores] = useState<PickerChoice[]>([]);

<MultiPicker
  id="store-filter" label="Store" title="Stores" allLabel="All Stores"
  placeholder="Search Stores" hint="Searches Store name and code."
  nodes={nodes} selected={stores} cap={10} childKind="B Store"
  onApply={setStores}
/>
```

For a long server list pass `onSearch` (debounced), `hasMore` with `onMore`, and `childrenOf` to load a parent's children when it opens.

### Colour field

```tsx
import { ColorField, FormField } from "@znode/components";

<FormField id="text-colour" label="Text Colour" hint="Shown on the status pill.">
  <ColorField value={text} onChange={setText} contrastWith={background} presets={["#166534", "#92400E", "#991B1B"]} />
</FormField>
```

The picker and the hex box hold one value (`#RRGGBB`). A typed `#abc` becomes `#AABBCC` when the box loses the focus. With
`contrastWith`, a contrast below `minContrast` (default 4.5:1) is said under the box.

### Lookup (paged server select)

```tsx
import { LookupSelect, type LookupPage } from "@znode/components";

const loadStores = async (q: string, page: number, pageSize: number): Promise<LookupPage> => {
  const res = await api.stores({ q, page, pageSize });           // your service call
  return { items: res.items.map((s) => ({ value: s.id, label: s.name })), hasMore: res.hasMore };
};

<FormField id="store" label="Store">
  <LookupSelect value={storeId} load={loadStores} onChange={(id) => setStoreId(id as string | null)} searchHint="Searches Store name." />
</FormField>
```

Nothing loads until the list opens; it then loads page 1, and the next page when the list is scrolled to the end. Add `multiple` for
several values and `knownLabels` so chosen values show their names without loading their page.

### Record picker (rich rows, loads as you scroll)

```tsx
import { RecordSelect, type RecordPage } from "@znode/components";

const loadStores = async (q: string, page: number, pageSize: number): Promise<RecordPage> => {
  const res = await api.stores({ q, page, pageSize });           // your service call
  return {
    items: res.items.map((s) => ({
      value: s.id,
      label: s.name,
      description: `Code: ${s.code}`,
      children: s.bStores.map((b) => ({ value: b.id, label: b.name, description: `Code: ${b.code}`, tag: "B Store" })),
    })),
    hasMore: res.hasMore,
  };
};

<RecordSelect
  aria-label="Store"
  prefix="Store:"
  value={storeId}
  allOption={{ value: "all", label: "All Stores" }}
  searchPlaceholder="Search Stores"
  footerHint="Search by Store Name or Store Code. Choosing a Store includes its B Stores."
  load={loadStores}
  onChange={(id, label, record) => setStoreId(id)}
/>
```

Each row shows an initials tile (or your `avatar`), the name, a `description` line, an optional outlined `tag` and its `children`
indented under it. Nothing loads until the list opens; the next page loads when the list is scrolled to the end. While the list is open the
box shows `searchPlaceholder` and the chosen row keeps its tick. Pass `cacheKey` when the list behind it changes (an Account picker
limited to the chosen Store), and `knownLabels` for values chosen elsewhere.

### Schedule (start and end date)

```tsx
import { SchedulePicker, ScheduleSummary, beforeToday } from "@znode/components";

<SchedulePicker id="start" role="start" value={start} other={end} onChange={setStart} disabledDate={beforeToday} />
<SchedulePicker id="end" role="end" value={end} other={start} onChange={setEnd} />
<ScheduleSummary start={start} end={end} />   {/* Starts: 08-Dec-2026  Ends: 20-Dec-2026  Duration: 13 days */}
```

Values are `YYYY-MM-DDTHH:mm` (a Start gets 00:00, an End 23:59); pass `valueFormat={SCHEDULE_DAY_FORMAT}` for days only.

### Choice tiles

```tsx
import { ChoiceTiles, FormField } from "@znode/components";

<FormField id="address-type" label="Address Type" labelFor={false}>
  <ChoiceTiles
    name="address-type" value={type} onChange={setType}
    options={[
      { value: "billing", label: "Billing", description: "Invoices go here.", icon: <BankOutlined /> },
      { value: "shipping", label: "Shipping", description: "Orders ship here.", icon: <ShopOutlined /> },
    ]}
  />
</FormField>
```

### Add and Manage page header

```tsx
import { useRef } from "react";
import { AddPageHeader, LocaleControl, SaveActions, UnsavedChangesDialog, useCondensedHeader, type SaveBusy } from "@znode/components";

function AddStorePage() {
  const headerRef = useRef<HTMLElement>(null);
  const condensed = useCondensedHeader(headerRef);   // true once the header scrolls under the top bar
  const [busy, setBusy] = useState<SaveBusy>(null);
  return (
    <>
      <AddPageHeader
        headerRef={headerRef}
        condensed={condensed}
        parentLabel="Stores"
        parentHref="/stores"
        currentLabel="Add New Store"
        extras={<LocaleControl options={locales} value={locale} onChange={setLocale} />}
        actions={<SaveActions busy={busy} onSave={(close) => save(close)} />}
      />
      {/* … the form … */}
      {leaving && (
        <UnsavedChangesDialog adding pageName="Add New Store" onKeep={stay} onDiscard={leave} />
      )}
    </>
  );
}
```

`SaveActions` is the Save & Close split button with Save (and any `extraItems`) in its menu. Show `UnsavedChangesDialog` from your
router's navigation blocker (React Router `useBlocker`); the package does not block navigation itself. On a Manage page use
`ManageCrumbs` for the "Stores › Acme Store" breadcrumb.

### Refresh

```tsx
import { RefreshControl, RefreshProgress, useRefreshCycle } from "@znode/components";

const { phase, run, refreshing } = useRefreshCycle();

<RefreshControl phase={phase} updatedText={`Updated ${time}`} onRefresh={() => run(async () => (await refetch()).isSuccess)} />
<RefreshProgress active={refreshing} />
```

`run(work)` shows "Refreshing…" for at least 700 ms, then "Updated just now". When `work` answers `false`, nothing is claimed.

### Reorder list

```tsx
import { ReorderList } from "@znode/components";

<ReorderList
  label="Menu items"
  items={items.map((i) => ({ key: i.id, name: i.title }))}
  onReorder={(keys) => saveOrder(keys)}
  renderRow={(item, index) => <span>{index + 1}. {item.name}</span>}
/>
```

Rows move by dragging the handle or with each row's up and down buttons (the keyboard way). `canMove={false}` keeps them disabled
with `lockedReason` as the tooltip.

### Phone cards and pinned strip

```tsx
import { DataTable, GridCards, PinnedStrip, PHONE_QUERY, useMediaQuery } from "@znode/components";

const phone = useMediaQuery(PHONE_QUERY);

<PinnedStrip pins={pins} listName="Accounts" onUnpin={unpin} />

{phone ? (
  <GridCards
    rows={rows} rowKey={(r) => r.id} name={(r) => r.name}
    primary={(r) => <a href={`/accounts/${r.id}`}>{r.name}</a>}
    fields={[{ key: "status", title: "Status", render: (r) => <Pill tone={statusTone(r.status)}>{r.status}</Pill> }]}
    empty={<EmptyState title="No Accounts Yet" />}
  />
) : (
  <DataTable label="Accounts" rowKey="id" dataSource={rows} columns={columns} />
)}
```

## Components

| Area | Components |
|---|---|
| Forms | `FormField`, `FormGrid`, `TextInput`, `PasswordInput`, `TextArea`, `Select`, `Checkbox`, `Switch`, `RadioGroup`, `Button`, `SearchInput`, `QuickFilterButton`, `StatusFilter`, `FilterChip`, `AppliedFilters`, `Hint`, `HelpTip`, `ColorField`, `LookupSelect`, `RecordSelect`, `ChoiceTiles`, `SchedulePicker`, `ScheduleSummary`, `LocaleControl` |
| Filters | `FilterBuilder`, `DateRangeFilter`, `DateRangeInputs`, `DateRangesPanel`, `MultiPicker`, plus `applyFilters`, `presetRange`, `currentRange`, `rangeText` |
| Layout | `AppShell`, `TopBar`, `ProfileButton`, `ShellIconButton`, `PageHeader`, `Card`, `CardHeader`, `AddPageHeader`, `SaveActions` |
| Navigation | `Sidebar`, `ShellSearch`, `PageTabs`, `ListPager`, `ManageCrumbs` |
| Data display | `DataTable`, `Pill`, `EmptyState`, `SoftIcon`, `Avatar`, `EmptyValue`, `SortHeaderButton`, `ReorderList`, `GridCards`, `PinnedStrip` |
| Feedback | `ErrorBanner`, `Callout`, `LoadingBlock`, `RefreshControl`, `RefreshProgress` |
| Overlays | `DialogFrame`, `UnsavedChangesDialog` |
| Dashboard | `KpiCard`, `KpiGrid`, `Panel`, `PanelBody`, `PanelNote`, `PanelFooterLink`, `WelcomePanel`, `DashboardSkeleton` |
| Theme | `ZnodeThemeProvider`, `useZnodeTheme`, `createAntdTheme`, `createThemeVars`, colour helpers |
| Tokens, hooks, utils | `tokens`, `useElementWidth`, `useMediaQuery`, `useCondensedHeader`, `useRefreshCycle`, `formatCount`, `formatCompactMoney`, `kpiColumns`, `statusTone`, `formatStatus`, `cx` |

Import everything from `@znode/components`, or one area from its folder entry: `@znode/components/forms`, `/filters`, `/layout`,
`/navigation`, `/data-display`, `/feedback`, `/overlays`, `/dashboard`, `/theme`, `/tokens`, `/hooks`, `/utils`. Every prop is
typed and documented, so your editor shows the options as you type.

[INVENTORY.md](INVENTORY.md) lists each component with the Znode Admin source it comes from.

## Router links

`Sidebar`, `KpiCard`, `PanelFooterLink`, `ManageCrumbs`, `AddPageHeader` and `PinnedStrip` render a plain `<a>` by default. Pass `renderLink` to use your router's link:

```tsx
import { Link } from "react-router";
import { Sidebar, type RenderLink } from "@znode/components";

const renderLink: RenderLink = ({ href, children, ...rest }) => <Link to={href} {...rest}>{children}</Link>;

<Sidebar sections={sections} activeKey={currentKey} renderLink={renderLink} />
```

## Run the gallery and work on the package

```
git clone https://github.com/sanket-chaware-amla/znode10-components.git
cd znode10-components
npm install
npm run dev          # the gallery on http://localhost:5180: every component and its variants
```

| Script | What it does |
|---|---|
| `npm run dev` | The component gallery (Vite). Edits to `src/` show up straight away. |
| `npm run build:gallery` | The gallery as a static site in `gallery-dist/` (what Vercel serves, see `vercel.json`) |
| `npm run build` | `tsc` to `dist/` plus `styles.css` (also runs on `npm install` and on install from GitHub) |
| `npm run typecheck` | Types only, for `src/`, `examples/` and the gallery |

Code lives in `src/<area>/`; each area's `index.ts` lists what it exports. The gallery pages are in `preview/gallery/`: add a page
there when you add a component or a variant.

## Accessibility

- WCAG 2.2 AA: 2 px focus ring with a 2 px offset, 24 px minimum targets, and labels tied to controls.
- Status is never shown by colour alone: pills carry words.
- Errors are announced (`role="alert"`) and loading areas are marked `aria-busy`.

## Status

- Version 0.2.0. Not on npm yet: install from GitHub as above.
- 0.2.0 added the Filters panel, the date range filters, the multi picker, the colour field, the lookup, the schedule picker, choice
  tiles, the Locale control, the Add and Manage page header with the save button, the unsaved-changes dialog, refresh, the reorder
  list, phone cards and the pinned strip.
- Not included yet: a rich-text editor, a media picker, address fields, saved grid layouts, column drag, and the phone grid toolbar.
- No open-source licence has been chosen yet (`UNLICENSED`): ask the maintainer before using it outside Znode work.
