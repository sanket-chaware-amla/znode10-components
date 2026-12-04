import { useState } from "react";
import { PlusOutlined, DownloadOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  AppliedFilters,
  Button,
  Checkbox,
  FilterChip,
  FormField,
  FormGrid,
  HelpTip,
  Hint,
  PasswordInput,
  QuickFilterButton,
  RadioGroup,
  SearchInput,
  Select,
  StatusFilter,
  Switch,
  TextArea,
  TextInput,
} from "../../src";
import { Labelled, Row, Variant, type DemoGroup } from "./Variant";

const typeOptions = [
  { value: "b2b", label: "B2B" },
  { value: "b2c", label: "B2C" },
  { value: "marketplace", label: "Marketplace" },
];

const statusOptions = [
  { key: "all", label: "All Accounts" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
];

function StatusFilterDemo() {
  const [value, setValue] = useState("all");
  return <StatusFilter label="Status" options={statusOptions} value={value} onChange={setValue} />;
}

function SearchInputDemo() {
  const [last, setLast] = useState("");
  return (
    <Row align="flex-start">
      <Labelled label={last ? `onSearch("${last}")` : "Press Enter to search"}>
        <SearchInput placeholder="Search Accounts" hint="Searches account name and code." onSearch={setLast} />
      </Labelled>
      <Labelled label="width={220}">
        <SearchInput placeholder="Search" width={220} onSearch={() => undefined} />
      </Labelled>
    </Row>
  );
}

function FilterChipDemo() {
  const [chips, setChips] = useState([
    { column: "Status", condition: "is", value: "Active" },
    { column: "Account Name", condition: "contains", value: "Acme" },
    { column: "Primary Contact", condition: "is empty", value: undefined },
  ]);
  return chips.length ? (
    <AppliedFilters label="Applied filters" onClear={() => setChips([])}>
      {chips.map((c) => (
        <FilterChip
          key={c.column}
          column={c.column}
          condition={c.condition}
          value={c.value}
          label={`${c.column} ${c.condition} ${c.value ?? ""}`.trim()}
          removeLabel={`Remove ${c.column} filter`}
          onRemove={() => setChips((prev) => prev.filter((p) => p.column !== c.column))}
        />
      ))}
    </AppliedFilters>
  ) : (
    <Button onClick={() => window.location.reload()}>Reset the chips</Button>
  );
}

export const formsGroup: DemoGroup = {
  key: "forms",
  heading: "Forms",
  demos: [
    {
      key: "button",
      label: "Button",
      description: "The Admin's button roles. `kind` picks the role; antd's size, icon, loading, disabled and htmlType all work.",
      render: () => (
        <>
          <Variant title="Kinds" note="One primary per area; secondary is the default.">
            <Row>
              <Labelled label='kind="primary"'>
                <Button kind="primary">Save</Button>
              </Labelled>
              <Labelled label='kind="secondary"'>
                <Button kind="secondary">Cancel</Button>
              </Labelled>
              <Labelled label='kind="tertiary"'>
                <Button kind="tertiary">Reset</Button>
              </Labelled>
              <Labelled label='kind="link"'>
                <Button kind="link">View all</Button>
              </Labelled>
              <Labelled label='kind="danger"'>
                <Button kind="danger">Delete</Button>
              </Labelled>
            </Row>
          </Variant>
          <Variant title="With an icon">
            <Row>
              <Button kind="primary" icon={<PlusOutlined />}>
                Add New Account
              </Button>
              <Button icon={<DownloadOutlined />}>Export</Button>
              <Button kind="tertiary" icon={<DeleteOutlined />} aria-label="Delete" />
            </Row>
          </Variant>
          <Variant title="States">
            <Row>
              <Labelled label="loading">
                <Button kind="primary" loading>
                  Saving
                </Button>
              </Labelled>
              <Labelled label="disabled (primary)">
                <Button kind="primary" disabled>
                  Save
                </Button>
              </Labelled>
              <Labelled label="disabled (secondary)">
                <Button disabled>Cancel</Button>
              </Labelled>
            </Row>
          </Variant>
          <Variant title="Sizes">
            <Row>
              <Labelled label='size="small"'>
                <Button kind="primary" size="small">
                  Small
                </Button>
              </Labelled>
              <Labelled label="default">
                <Button kind="primary">Middle</Button>
              </Labelled>
              <Labelled label='size="large"'>
                <Button kind="primary" size="large">
                  Large
                </Button>
              </Labelled>
            </Row>
          </Variant>
        </>
      ),
    },
    {
      key: "text-input",
      label: "TextInput",
      description: "A single-line text field. Inside a FormField it picks up the id, hint, error and required state.",
      render: () => (
        <>
          <Variant title="States">
            <FormGrid columns={3}>
              <FormField id="ti-default" label="Default">
                <TextInput placeholder="Enter a name" />
              </FormField>
              <FormField id="ti-filled" label="Filled">
                <TextInput defaultValue="Acme Corp" />
              </FormField>
              <FormField id="ti-disabled" label="Disabled" disabled>
                <TextInput defaultValue="Read only value" />
              </FormField>
              <FormField id="ti-error" label="With an error" required error="Enter the store name.">
                <TextInput />
              </FormField>
              <FormField id="ti-count" label="With a count">
                <TextInput maxLength={20} showCount defaultValue="Short text" />
              </FormField>
              <FormField id="ti-clear" label="Clearable">
                <TextInput allowClear defaultValue="Clear me" />
              </FormField>
            </FormGrid>
          </Variant>
          <Variant title="Sizes">
            <Row>
              <TextInput size="small" placeholder="Small" style={{ width: 180 }} />
              <TextInput placeholder="Middle" style={{ width: 180 }} />
              <TextInput size="large" placeholder="Large" style={{ width: 180 }} />
            </Row>
          </Variant>
        </>
      ),
    },
    {
      key: "password-input",
      label: "PasswordInput",
      description: "A password field with the show/hide eye. Its value is never trimmed or logged.",
      render: () => (
        <Variant title="States">
          <FormGrid columns={3}>
            <FormField id="pw-default" label="Password">
              <PasswordInput autoComplete="new-password" />
            </FormField>
            <FormField id="pw-error" label="With an error" required error="Use at least 8 characters.">
              <PasswordInput autoComplete="new-password" defaultValue="short" />
            </FormField>
            <FormField id="pw-disabled" label="Disabled" disabled>
              <PasswordInput defaultValue="secret-value" />
            </FormField>
          </FormGrid>
        </Variant>
      ),
    },
    {
      key: "text-area",
      label: "TextArea",
      description: "A multi-line text field; `showCount` with `maxLength` shows the count.",
      render: () => (
        <Variant title="States">
          <FormGrid columns={2}>
            <FormField id="ta-default" label="Notes">
              <TextArea rows={3} placeholder="Add a note" />
            </FormField>
            <FormField id="ta-count" label="With a count">
              <TextArea rows={3} maxLength={200} showCount defaultValue="Ship with the next order." />
            </FormField>
            <FormField id="ta-error" label="With an error" required error="Enter a reason.">
              <TextArea rows={3} />
            </FormField>
            <FormField id="ta-disabled" label="Disabled" disabled>
              <TextArea rows={3} defaultValue="This note can't be changed." />
            </FormField>
          </FormGrid>
        </Variant>
      ),
    },
    {
      key: "select",
      label: "Select",
      description: "A dropdown: single, multiple or tags. `showSearch` filters the options.",
      render: () => (
        <Variant title="Modes and states">
          <FormGrid columns={3}>
            <FormField id="sel-single" label="Single">
              <Select placeholder="Select a type" options={typeOptions} />
            </FormField>
            <FormField id="sel-search" label="With search">
              <Select showSearch placeholder="Type to filter" options={typeOptions} />
            </FormField>
            <FormField id="sel-multi" label='mode="multiple"'>
              <Select mode="multiple" placeholder="Select types" defaultValue={["b2b", "b2c"]} options={typeOptions} />
            </FormField>
            <FormField id="sel-tags" label='mode="tags"'>
              <Select mode="tags" placeholder="Type and press Enter" options={typeOptions} />
            </FormField>
            <FormField id="sel-error" label="With an error" required error="Select a store type.">
              <Select placeholder="Select a type" options={typeOptions} />
            </FormField>
            <FormField id="sel-disabled" label="Disabled" disabled>
              <Select defaultValue="b2b" options={typeOptions} />
            </FormField>
          </FormGrid>
        </Variant>
      ),
    },
    {
      key: "checkbox",
      label: "Checkbox",
      description: "A checkbox with its label as children; the box is a 24 px target.",
      render: () => (
        <Variant title="States">
          <Row gap={24}>
            <Checkbox>Unchecked</Checkbox>
            <Checkbox defaultChecked>Checked</Checkbox>
            <Checkbox indeterminate>Indeterminate</Checkbox>
            <Checkbox disabled>Disabled</Checkbox>
            <Checkbox disabled defaultChecked>
              Disabled checked
            </Checkbox>
          </Row>
        </Variant>
      ),
    },
    {
      key: "switch",
      label: "Switch",
      description: "An on/off switch; off is the dark 3:1 grey.",
      render: () => (
        <>
          <Variant title="States">
            <Row gap={32}>
              <Labelled label="off">
                <Switch aria-label="Off" />
              </Labelled>
              <Labelled label="on">
                <Switch defaultChecked aria-label="On" />
              </Labelled>
              <Labelled label="disabled">
                <Switch disabled aria-label="Disabled" />
              </Labelled>
              <Labelled label="disabled on">
                <Switch disabled defaultChecked aria-label="Disabled on" />
              </Labelled>
              <Labelled label="loading">
                <Switch loading defaultChecked aria-label="Loading" />
              </Labelled>
              <Labelled label='size="small"'>
                <Switch size="small" defaultChecked aria-label="Small" />
              </Labelled>
            </Row>
          </Variant>
          <Variant title="In a FormField">
            <FormField id="sw-field" label="Active" layout="rows" hint="Inactive stores are hidden from buyers.">
              <Switch defaultChecked />
            </FormField>
          </Variant>
        </>
      ),
    },
    {
      key: "radio-group",
      label: "RadioGroup",
      description: "A group of radios. In a FormField set `labelFor={false}` so the group is named by the label.",
      render: () => (
        <Variant title="Layouts">
          <FormGrid columns={3}>
            <FormField id="rg-row" label="Row (default)" labelFor={false}>
              <RadioGroup options={[{ value: "live", label: "Live" }, { value: "preview", label: "Preview" }]} defaultValue="live" />
            </FormField>
            <FormField id="rg-vertical" label="vertical" labelFor={false}>
              <RadioGroup
                vertical
                options={[
                  { value: "email", label: "Email" },
                  { value: "sms", label: "SMS" },
                  { value: "none", label: "None" },
                ]}
                defaultValue="email"
              />
            </FormField>
            <FormField id="rg-disabled" label="Disabled" labelFor={false} disabled>
              <RadioGroup options={[{ value: "a", label: "Yes" }, { value: "b", label: "No" }]} defaultValue="a" />
            </FormField>
          </FormGrid>
        </Variant>
      ),
    },
    {
      key: "form-field",
      label: "FormField",
      description: "Label, required star, help tip, hint and error around any control. FormGrid lays fields out in 1–3 columns.",
      render: () => (
        <>
          <Variant title='layout="stacked" (default)'>
            <FormGrid columns={2}>
              <FormField id="ff-plain" label="Plain">
                <TextInput />
              </FormField>
              <FormField id="ff-required" label="Required" required>
                <TextInput />
              </FormField>
              <FormField id="ff-help" label="With help" help="A short unique code, letters and digits only.">
                <TextInput />
              </FormField>
              <FormField id="ff-hint" label="With a hint" hint="Shown to buyers.">
                <TextInput />
              </FormField>
              <FormField id="ff-error" label="With an error" required error="Enter the store name.">
                <TextInput />
              </FormField>
              <FormField id="ff-wide" label="wide (spans both columns)" wide>
                <TextArea rows={2} />
              </FormField>
            </FormGrid>
          </Variant>
          <Variant title='layout="rows"' note="Label on the left, control beside it; it stacks on phones.">
            <FormField id="ff-rows" label="Store Name" layout="rows" required hint="Shown to buyers.">
              <TextInput />
            </FormField>
            <div style={{ height: 12 }} />
            <FormField id="ff-rows-2" label="Store Type" layout="rows">
              <Select placeholder="Select a type" options={typeOptions} />
            </FormField>
          </Variant>
          <Variant title="FormGrid columns">
            <FormGrid columns={3}>
              <FormField id="fg-1" label="City">
                <TextInput />
              </FormField>
              <FormField id="fg-2" label="State">
                <TextInput />
              </FormField>
              <FormField id="fg-3" label="Postal Code">
                <TextInput />
              </FormField>
            </FormGrid>
          </Variant>
        </>
      ),
    },
    {
      key: "search-input",
      label: "SearchInput",
      description: "A grid search box: searches on Enter, the magnifier, blur or clear. The ⓘ says what it searches.",
      render: () => (
        <Variant title="Variants">
          <SearchInputDemo />
        </Variant>
      ),
    },
    {
      key: "status-filter",
      label: "StatusFilter",
      description: "A quick filter that opens a menu of choices. Built on QuickFilterButton.",
      render: () => (
        <>
          <Variant title="StatusFilter" note="Click it to choose.">
            <StatusFilterDemo />
          </Variant>
          <Variant title="QuickFilterButton on its own">
            <Row>
              <Labelled label="closed">
                <QuickFilterButton label="Store" value="All Stores" />
              </Labelled>
              <Labelled label="open">
                <QuickFilterButton label="Store" value="All Stores" open />
              </Labelled>
            </Row>
          </Variant>
        </>
      ),
    },
    {
      key: "filter-chip",
      label: "FilterChip",
      description: "Applied filters under a grid toolbar; each chip can be removed, and Clear All removes them all.",
      render: () => (
        <Variant title="AppliedFilters with chips" note="With and without a value. Try × and Clear All.">
          <FilterChipDemo />
        </Variant>
      ),
    },
    {
      key: "hint-help",
      label: "Hint and HelpTip",
      description: "Hint is a quiet line of help text; HelpTip is the ⓘ button with a tooltip.",
      render: () => (
        <>
          <Variant title="Hint">
            <Row gap={32} align="flex-start">
              <Labelled label="visible">
                <Hint visible>Shown to buyers on the storefront.</Hint>
              </Labelled>
              <Labelled label="visible={false} (screen readers only)">
                <Hint visible={false}>Hidden hint text.</Hint>
              </Labelled>
            </Row>
          </Variant>
          <Variant title="HelpTip placements" note="Hover, focus or click the ⓘ.">
            <Row gap={32}>
              <Labelled label="top">
                <HelpTip text="Help above." />
              </Labelled>
              <Labelled label="bottom">
                <HelpTip text="Help below." placement="bottom" />
              </Labelled>
              <Labelled label="right">
                <HelpTip text="Help on the right." placement="right" />
              </Labelled>
            </Row>
          </Variant>
        </>
      ),
    },
  ],
};
