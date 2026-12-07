import { useRef, useState } from "react";
import { BankOutlined, HomeOutlined, ShopOutlined, PrinterOutlined } from "@ant-design/icons";
import {
  AddPageHeader,
  Avatar,
  Button,
  ChoiceTiles,
  ColorField,
  EmptyState,
  FormField,
  FormGrid,
  GridCards,
  LocaleControl,
  LookupSelect,
  ManageCrumbs,
  Pill,
  PinnedStrip,
  RecordSelect,
  RefreshControl,
  RefreshProgress,
  ReorderList,
  SaveActions,
  ScheduleSummary,
  SchedulePicker,
  UnsavedChangesDialog,
  SCHEDULE_DAY_FORMAT,
  beforeToday,
  statusTone,
  useCondensedHeader,
  useRefreshCycle,
  type LookupPage,
  type PinnedItem,
  type RecordOption,
  type RecordPage,
  type ReorderItem,
  type SaveBusy,
} from "../../src";
import { Labelled, Row, Variant, type Demo } from "./Variant";

/* ---------- Forms ---------- */

function ColorFieldDemo() {
  const [back, setBack] = useState("#DCFCE7");
  const [text, setText] = useState("#166534");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <FormGrid columns={2}>
        <FormField id="status-back" label="Background Colour" hint="The pill's fill.">
          <ColorField value={back} onChange={setBack} presets={["#DCFCE7", "#FEF3C7", "#FEE2E2", "#DBEAFE", "#E6EBF1"]} />
        </FormField>
        <FormField id="status-text" label="Text Colour" hint="Checked against the background for contrast.">
          <ColorField value={text} onChange={setText} contrastWith={back} />
        </FormField>
      </FormGrid>
      <Labelled label="The pill with these colours">
        <Pill colors={{ background: back, text }}>Back Ordered</Pill>
      </Labelled>
    </div>
  );
}

const STORES = Array.from({ length: 57 }, (_, i) => ({ value: String(i + 1), label: `Store ${String(i + 1).padStart(2, "0")} · ${["Acme", "Globex", "Initech", "Hooli"][i % 4]}` }));

/** A pretend server: filters, pages and waits 400 ms. */
const loadStores = (q: string, page: number, pageSize: number): Promise<LookupPage> =>
  new Promise((resolve) => {
    const matches = STORES.filter((s) => s.label.toLowerCase().includes(q.toLowerCase()));
    window.setTimeout(() => resolve({ items: matches.slice((page - 1) * pageSize, page * pageSize), hasMore: page * pageSize < matches.length }), 400);
  });

function LookupDemo() {
  const [one, setOne] = useState<string | null>("0");
  const [many, setMany] = useState<string[]>(["3"]);
  const [known, setKnown] = useState<Record<string, string>>({ "3": STORES[2]!.label });
  return (
    <FormGrid columns={2}>
      <FormField id="lookup-store" label="Store" hint={`Value: ${one ?? "none"}`}>
        <LookupSelect
          value={one}
          allOption={{ value: "0", label: "All Stores" }}
          searchHint="Searches Store name."
          load={loadStores}
          onChange={(v) => setOne(v as string | null)}
        />
      </FormField>
      <FormField id="lookup-stores" label="Stores" hint={`Values: ${many.join(", ") || "none"}`}>
        <LookupSelect
          multiple
          value={many}
          knownLabels={known}
          placeholder="Choose Stores"
          load={loadStores}
          onChange={(v, labels) => {
            setMany(v as string[]);
            setKnown((k) => ({ ...k, ...labels }));
          }}
        />
      </FormField>
    </FormGrid>
  );
}

/* Dummy Stores (every fourth has B Stores) and Accounts (each belongs to a Store). */
const STORE_WORDS = ["Alpha Commerce", "Amla", "Apex", "Copy Of Add Check", "Maxwell's Hardware", "Northwind", "Contoso Supply", "Fabrikam", "Bluebird", "Summit Tools"];
const RECORD_STORES: RecordOption[] = Array.from({ length: 64 }, (_, i) => {
  const name = `${STORE_WORDS[i % STORE_WORDS.length]} Store${i >= STORE_WORDS.length ? ` ${Math.floor(i / STORE_WORDS.length) + 1}` : ""}`;
  const code = `${name.replace(/[^A-Za-z0-9]/g, "").slice(0, 10).toLowerCase()}${String(i + 1).padStart(2, "0")}`;
  return {
    value: `s${i + 1}`,
    label: name,
    description: `Code: ${code}`,
    children: i % 4 === 1 ? [{ value: `s${i + 1}-b`, label: `${name} B`, description: `Code: ${code}b`, tag: "B Store" }] : undefined,
  };
});
const RECORD_ACCOUNTS: (RecordOption & { store: string })[] = Array.from({ length: 140 }, (_, i) => {
  const parent = RECORD_STORES[i % RECORD_STORES.length]!;
  const store = parent.children && i % 2 ? parent.children[0]! : parent;
  const name = `${["acc", "abc", "Acme Buyer", "Globex Group", "Initech Ops"][i % 5]}${100 + i}`;
  return { value: `a${i + 1}`, label: name, description: `Code: ${name.replace(/\s+/g, "").toLowerCase()}`, tag: store.label, store: store.value };
});

const pageOf = <T extends RecordOption>(rows: T[], q: string, page: number, pageSize: number): Promise<RecordPage> =>
  new Promise((resolve) => {
    const term = q.toLowerCase();
    const hit = (r: RecordOption) => r.label.toLowerCase().includes(term) || String(r.description ?? "").toLowerCase().includes(term);
    const matches = term ? rows.filter((r) => hit(r) || r.children?.some(hit)) : rows;
    window.setTimeout(() => resolve({ items: matches.slice((page - 1) * pageSize, page * pageSize), hasMore: page * pageSize < matches.length }), 500);
  });

function RecordSelectDemo() {
  const [store, setStore] = useState<string | null>("all");
  const [account, setAccount] = useState<string | null>("all");
  const [known, setKnown] = useState<Record<string, string>>({});
  const storeOnly = store && store !== "all" ? store : null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <RecordSelect
          aria-label="Store"
          prefix="Store:"
          width={300}
          popupWidth={460}
          value={store}
          knownLabels={known}
          allOption={{ value: "all", label: "All Stores" }}
          searchPlaceholder="Search Stores"
          footerHint="Search by Store Name or Store Code. Choosing a Store includes its B Stores."
          load={(q, page, size) => pageOf(RECORD_STORES, q, page, size)}
          onChange={(v, label) => {
            setStore(v ?? "all");
            setAccount("all");
            if (v && label) setKnown((k) => ({ ...k, [v]: label }));
          }}
        />
        <RecordSelect
          aria-label="Account"
          prefix="Account:"
          width={300}
          popupWidth={460}
          value={account}
          knownLabels={known}
          cacheKey={storeOnly}
          allOption={{ value: "all", label: "All Accounts" }}
          searchPlaceholder="Search Accounts"
          footerHint={storeOnly ? "Search by Account Name. Only this Store's Accounts are listed." : "Search by Account Name. Choosing an Account sets its Store."}
          load={(q, page, size) => pageOf(storeOnly ? RECORD_ACCOUNTS.filter((a) => a.store === storeOnly || a.store === `${storeOnly}-b`) : RECORD_ACCOUNTS, q, page, size)}
          onChange={(v, label, record) => {
            setAccount(v ?? "all");
            const owner = record && RECORD_ACCOUNTS.find((a) => a.value === record.value);
            if (owner) setStore(owner.store);
            if (v && label) setKnown((k) => ({ ...k, [v]: label, ...(owner?.tag ? { [owner.store]: owner.tag } : null) }));
          }}
        />
      </div>
      <Labelled label="Values">
        <code>
          store={store ?? "none"}, account={account ?? "none"}
        </code>
      </Labelled>
    </div>
  );
}

function RecordSelectFieldDemo() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <FormGrid columns={2}>
      <FormField id="record-store" label="Store" required hint="In a form: the field's label, no prefix, clearable.">
        <RecordSelect value={value} allowClear placeholder="Choose a Store" load={(q, page, size) => pageOf(RECORD_STORES, q, page, size)} onChange={(v) => setValue(v)} />
      </FormField>
      <FormField id="record-store-off" label="Store (disabled)">
        <RecordSelect value={null} disabled placeholder="Choose a Store" load={(q, page, size) => pageOf(RECORD_STORES, q, page, size)} onChange={() => undefined} />
      </FormField>
    </FormGrid>
  );
}

function ChoiceTilesDemo() {
  const [value, setValue] = useState("billing");
  return (
    <FormField id="address-type" label="Address Type" labelFor={false} required>
      <ChoiceTiles
        name="address-type"
        value={value}
        onChange={setValue}
        options={[
          { value: "billing", label: "Billing", description: "Invoices go here.", icon: <BankOutlined /> },
          { value: "shipping", label: "Shipping", description: "Orders ship here.", icon: <ShopOutlined /> },
          { value: "both", label: "Both", description: "One address for both.", icon: <HomeOutlined /> },
          { value: "none", label: "Not Yet", description: "Disabled example.", disabled: true },
        ]}
      />
    </FormField>
  );
}

function ScheduleDemo({ dayOnly = false }: { dayOnly?: boolean }) {
  const [start, setStart] = useState(dayOnly ? "2026-12-08" : "2026-12-08T00:00");
  const [end, setEnd] = useState(dayOnly ? "2026-12-20" : "2026-12-20T23:59");
  const valueFormat = dayOnly ? SCHEDULE_DAY_FORMAT : undefined;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 560 }}>
      <FormGrid columns={2}>
        <FormField id={`${dayOnly ? "d" : "t"}-start`} label="Start Date" required>
          <SchedulePicker id={`${dayOnly ? "d" : "t"}-start`} role="start" value={start} other={end} valueFormat={valueFormat} onChange={setStart} disabledDate={dayOnly ? beforeToday : undefined} />
        </FormField>
        <FormField id={`${dayOnly ? "d" : "t"}-end`} label="End Date" required>
          <SchedulePicker id={`${dayOnly ? "d" : "t"}-end`} role="end" value={end} other={start} valueFormat={valueFormat} onChange={setEnd} />
        </FormField>
      </FormGrid>
      <ScheduleSummary start={start} end={end} valueFormat={valueFormat} />
      <code style={{ fontSize: 12, color: "var(--znc-color-text-secondary)" }}>
        start: {start || "none"} · end: {end || "none"}
      </code>
    </div>
  );
}

function LocaleDemo() {
  const [value, setValue] = useState("en");
  const options = [
    { value: "en", label: "English" },
    { value: "fr", label: "French" },
    { value: "de", label: "German" },
  ];
  return (
    <Row gap={32}>
      <Labelled label="options + onChange">
        <LocaleControl options={options} value={value} onChange={setValue} />
      </Labelled>
      <Labelled label="read-only, with a note">
        <LocaleControl name="English" count={3} note="The Locale can be changed once the Product exists." />
      </Labelled>
      <Labelled label="read-only, one Locale: hidden">
        <span style={{ fontSize: 13 }}>
          (nothing) <LocaleControl name="English" count={1} />
        </span>
      </Labelled>
    </Row>
  );
}

export const moreFormDemos: Demo[] = [
  {
    key: "color-field",
    label: "ColorField",
    description: "A colour picker and an editable hex box holding one value, with an optional contrast check.",
    render: () => (
      <Variant title="Background and text colour" note="Type #abc and leave the box: it becomes #AABBCC. A text colour that reads badly on its background says so under the box.">
        <ColorFieldDemo />
      </Variant>
    ),
  },
  {
    key: "lookup-select",
    label: "LookupSelect",
    description: "Picks records from a long server list: type-ahead search, paged, nothing loads until opened.",
    render: () => (
      <Variant title="One value and several" note="57 pretend stores, 10 a page with a 400 ms wait. Scroll the list to load the next page.">
        <LookupDemo />
      </Variant>
    ),
  },
  {
    key: "record-select",
    label: "RecordSelect",
    description: "Picks one record from a long server list with rich rows: initials, name, code line, tag and nested records; loads more as you scroll.",
    render: () => (
      <>
        <Variant title="Store and Account filters" note="64 pretend Stores (some with B Stores) and 140 Accounts, 20 a page with a 500 ms wait. Scroll to the end of the list to load the next page. Choosing an Account sets its Store; choosing a Store limits the Accounts.">
          <RecordSelectDemo />
        </Variant>
        <Variant title="In a form" note="With a FormField label instead of a prefix, clearable, and disabled.">
          <RecordSelectFieldDemo />
        </Variant>
      </>
    ),
  },
  {
    key: "choice-tiles",
    label: "ChoiceTiles",
    description: "One choice out of a few as tiles; still a radio group for the keyboard and screen readers.",
    render: () => (
      <Variant title="With icons and descriptions" note="Use the arrow keys inside the group.">
        <ChoiceTilesDemo />
      </Variant>
    ),
  },
  {
    key: "schedule-picker",
    label: "SchedulePicker",
    description: "Start and End Date boxes whose calendar shades the span, with Cancel and Apply.",
    render: () => (
      <>
        <Variant title="Day and time" note="The value keeps a time: a Start at 00:00, an End at 23:59.">
          <ScheduleDemo />
        </Variant>
        <Variant title="Day only, no day before today" note="valueFormat={SCHEDULE_DAY_FORMAT} and disabledDate={beforeToday}.">
          <ScheduleDemo dayOnly />
        </Variant>
      </>
    ),
  },
  {
    key: "locale-control",
    label: "LocaleControl",
    description: "The Locale of a page header: a globe and the name, with a list where it can change.",
    render: () => (
      <Variant title="Changeable and read-only">
        <LocaleDemo />
      </Variant>
    ),
  },
];

/* ---------- Data display ---------- */

function ReorderDemo({ locked = false }: { locked?: boolean }) {
  const [items, setItems] = useState<ReorderItem[]>([
    { key: "home", name: "Home Page" },
    { key: "catalog", name: "Catalog" },
    { key: "deals", name: "Deals" },
    { key: "contact", name: "Contact Us" },
  ]);
  return (
    <div style={{ maxWidth: 440 }}>
      <ReorderList
        label="Menu items"
        items={items}
        canMove={!locked}
        lockedReason="The current role has no access to this action."
        onReorder={(keys) => setItems((list) => keys.map((k) => list.find((i) => i.key === k)!))}
        renderRow={(item, index) => (
          <span>
            <b>{index + 1}.</b> {item.name}
          </span>
        )}
      />
    </div>
  );
}

interface Row3 {
  id: string;
  name: string;
  code: string;
  status: string;
  orders: number;
}

const cardRows: Row3[] = [
  { id: "1", name: "Acme Corp", code: "ACME", status: "Active", orders: 124 },
  { id: "2", name: "Globex", code: "GLBX", status: "Inactive", orders: 0 },
  { id: "3", name: "Umbrella Supply", code: "UMBR", status: "Pending Approval", orders: 12 },
];

function GridCardsDemo({ empty = false }: { empty?: boolean }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [sort, setSort] = useState("name|asc");
  const rows = empty ? [] : [...cardRows].sort((a, b) => (sort === "name|asc" ? 1 : -1) * a.name.localeCompare(b.name));
  return (
    <div style={{ maxWidth: 400, background: "var(--znc-color-page-background)" }}>
      <GridCards<Row3>
        rows={rows}
        rowKey={(r) => r.id}
        name={(r) => r.name}
        primary={(r) => (
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Avatar name={r.name} />
            <span style={{ display: "flex", flexDirection: "column" }}>
              <a href={`#/grid-cards?open=${r.id}`} style={{ fontWeight: 600 }}>
                {r.name}
              </a>
              <span style={{ fontSize: 12, color: "var(--znc-color-text-muted)" }}>Code: {r.code}</span>
            </span>
          </span>
        )}
        fields={[
          { key: "status", title: "Status", render: (r) => <Pill tone={statusTone(r.status)}>{r.status}</Pill> },
          { key: "orders", title: "Orders", render: (r) => r.orders || null },
        ]}
        actions={(r) => <Button kind="link">Edit {r.name}</Button>}
        selectable
        selected={selected}
        onToggle={(k) => setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))}
        onToggleAll={(on) => setSelected(on ? rows.map((r) => r.id) : [])}
        selectDisabled={(r) => (r.status === "Inactive" ? "Inactive accounts cannot be selected." : null)}
        empty={<EmptyState title="No Accounts Yet" text="Accounts you add will appear here." />}
        sort={{
          label: "Sort by",
          value: sort,
          onChange: setSort,
          options: [
            { value: "name|asc", label: "Account Name (Ascending)" },
            { value: "name|desc", label: "Account Name (Descending)" },
          ],
        }}
      />
    </div>
  );
}

function PinnedDemo({ variant }: { variant?: "list" }) {
  const [pins, setPins] = useState<PinnedItem[]>([
    { key: "1", name: "Acme Corp", sub: "Code: ACME", href: "#/pinned-strip" },
    { key: "2", name: "Globex", sub: "Code: GLBX", href: "#/pinned-strip" },
    { key: "3", name: "Initech", sub: "Code: INIT" },
  ]);
  return (
    <div style={variant ? undefined : { margin: -20 }}>
      <PinnedStrip pins={pins} listName="Accounts" variant={variant} onUnpin={(k) => setPins((p) => p.filter((x) => x.key !== k))} />
      {pins.length === 0 && <p style={{ margin: 20, fontSize: 13 }}>All unpinned: the strip is gone.</p>}
    </div>
  );
}

export const moreDataDisplayDemos: Demo[] = [
  {
    key: "reorder-list",
    label: "ReorderList",
    description: "A list reordered by dragging a row's handle or with each row's up and down buttons.",
    render: () => (
      <>
        <Variant title="Drag or use the arrows">
          <ReorderDemo />
        </Variant>
        <Variant title="canMove={false}" note="The handle and arrows stay, disabled, with the reason on hover.">
          <ReorderDemo locked />
        </Variant>
      </>
    ),
  },
  {
    key: "grid-cards",
    label: "GridCards",
    description: "The phone view of a list: one card per record with a tick box, the fields and the actions.",
    render: () => (
      <>
        <Variant title="Cards with selection and sort" note="Globex cannot be ticked (inactive). The card's empty fields are left out." stage="page">
          <GridCardsDemo />
        </Variant>
        <Variant title="No rows" stage="page">
          <GridCardsDemo empty />
        </Variant>
      </>
    ),
  },
  {
    key: "pinned-strip",
    label: "PinnedStrip",
    description: "Up to five pinned records above a list, each a link with a × to unpin.",
    render: () => (
      <>
        <Variant title="Strip" note="Initech has no link (no right to manage).">
          <PinnedDemo />
        </Variant>
        <Variant title='variant="list"' note="The same cards one under the other, for a popover.">
          <PinnedDemo variant="list" />
        </Variant>
      </>
    ),
  },
];

/* ---------- Feedback and dialogs ---------- */

function RefreshDemo({ fail = false }: { fail?: boolean }) {
  const { phase, run, refreshing } = useRefreshCycle();
  const [updated, setUpdated] = useState(() => new Date().toLocaleTimeString());
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 480 }}>
      <RefreshControl
        phase={phase}
        updatedText={`Updated ${updated}`}
        onRefresh={() =>
          void run(
            () =>
              new Promise<boolean>((resolve) =>
                window.setTimeout(() => {
                  if (!fail) setUpdated(new Date().toLocaleTimeString());
                  resolve(!fail);
                }, 900),
              ),
          )
        }
      />
      <RefreshProgress active={refreshing} />
    </div>
  );
}

function UnsavedDemo({ adding = false }: { adding?: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState("");
  const done = (what: string) => {
    setOpen(false);
    setBusy(false);
    setLast(what);
  };
  return (
    <Labelled label={last ? `Chose: ${last}` : "Nothing chosen yet"}>
      <Button onClick={() => setOpen(true)}>{adding ? "Leave Add New Store" : "Leave Acme Store"}</Button>
      {open && (
        <UnsavedChangesDialog
          pageName={adding ? "Add New Store" : "Acme Store"}
          adding={adding}
          busy={busy}
          onKeep={() => done(adding ? "Continue Creating" : "Keep Editing")}
          onDiscard={() => done("Discard & Leave")}
          onSave={() => {
            setBusy(true);
            window.setTimeout(() => done("Save & Leave"), 900);
          }}
        />
      )}
    </Labelled>
  );
}

export const moreFeedbackDemos: Demo[] = [
  {
    key: "refresh-control",
    label: "RefreshControl",
    description: "Updated time and a Refresh button, with Refreshing… and Updated just now states (useRefreshCycle).",
    render: () => (
      <>
        <Variant title="A refresh that works" note="The progress line under it is RefreshProgress.">
          <RefreshDemo />
        </Variant>
        <Variant title="A refresh that fails" note="work() answers false: no 'Updated just now' is claimed; the screen shows its own error.">
          <RefreshDemo fail />
        </Variant>
      </>
    ),
  },
  {
    key: "unsaved-changes-dialog",
    label: "UnsavedChangesDialog",
    description: "The dialog for leaving a page with changes that are not saved: Keep Editing, Discard & Leave, Save & Leave.",
    render: () => (
      <>
        <Variant title="Manage page">
          <UnsavedDemo />
        </Variant>
        <Variant title="adding" note="An Add page: Discard & Leave or Continue Creating; Esc does not discard.">
          <UnsavedDemo adding />
        </Variant>
      </>
    ),
  },
];

/* ---------- Layout and navigation ---------- */

function SaveActionsDemo({ disabled = false }: { disabled?: boolean }) {
  const [busy, setBusy] = useState<SaveBusy>(null);
  const [last, setLast] = useState("");
  return (
    <Labelled label={last || "Click Save & Close, or Save in the arrow menu"}>
      <SaveActions
        busy={busy}
        disabled={disabled}
        disabledReason="The current role has no access to this action."
        extraItems={[{ key: "print", label: "Print", icon: <PrinterOutlined />, onClick: () => setLast("Print") }]}
        onSave={(close) => {
          setBusy(close ? "close" : "save");
          window.setTimeout(() => {
            setBusy(null);
            setLast(close ? "Saved and closed" : "Saved");
          }, 900);
        }}
      />
    </Labelled>
  );
}

function AddPageHeaderDemo() {
  const headerRef = useRef<HTMLElement>(null);
  const condensed = useCondensedHeader(headerRef);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AddPageHeader
        headerRef={headerRef}
        condensed={condensed}
        parentLabel="Stores"
        parentHref="#/add-page-header"
        currentLabel="Add New Store"
        onParentClick={(e) => e.preventDefault()}
        extras={<LocaleControl name="English" count={2} note="The Locale can be changed once the Store exists." />}
        pill={<Pill tone="warning">3 required left</Pill>}
        actions={
          <Row gap={8}>
            <Button>Cancel</Button>
            <SaveActions onSave={() => undefined} />
          </Row>
        }
      />
      <p style={{ margin: 0, fontSize: 13, color: "var(--znc-color-text-secondary)" }}>
        Scroll the page: once the header passes under the top bar, the 40 px condensed row takes over with the breadcrumb, the pill and the same actions.
      </p>
    </div>
  );
}

export const moreLayoutDemos: Demo[] = [
  {
    key: "add-page-header",
    label: "AddPageHeader",
    description: "The title row of an Add or Manage page, with a condensed sticky row once the page scrolls (useCondensedHeader).",
    render: () => (
      <Variant title="Breadcrumb, Locale and actions" stage="page">
        <AddPageHeaderDemo />
      </Variant>
    ),
  },
  {
    key: "save-actions",
    label: "SaveActions",
    description: "The save split button of a page header: Save & Close, with Save and more actions in the menu.",
    render: () => (
      <>
        <Variant title="Default" note="Only the clicked action shows progress.">
          <SaveActionsDemo />
        </Variant>
        <Variant title="disabled" note="Hover for the reason.">
          <SaveActionsDemo disabled />
        </Variant>
      </>
    ),
  },
];

export const moreNavigationDemos: Demo[] = [
  {
    key: "manage-crumbs",
    label: "ManageCrumbs",
    description: "The breadcrumb of a Manage page: the list as a link, then the record.",
    render: () => (
      <Variant title="List › record" note="Pass renderLink to use your router's Link; onListClick can stop the link for unsaved changes.">
        <ManageCrumbs listLabel="Stores" listHref="#/manage-crumbs" recordName="Acme Store" onListClick={(e) => e.preventDefault()} />
      </Variant>
    ),
  },
];
