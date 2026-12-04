import { useState } from "react";
import { BellOutlined, CheckCircleOutlined, DownloadOutlined, QuestionCircleOutlined } from "@ant-design/icons";
import {
  Button,
  Card,
  ListPager,
  PageHeader,
  PageTabs,
  Pill,
  ProfileButton,
  ShellIconButton,
  ShellSearch,
  Sidebar,
  TopBar,
  type NavSection,
} from "../../src";
import { GridPageExample } from "../../examples/GridPageExample";
import { FormExample } from "../../examples/FormExample";
import { Variant, type DemoGroup } from "./Variant";

const navSections: NavSection[] = [
  {
    key: "main",
    groups: [
      { key: "dashboard", label: "Dashboard", href: "#/sidebar" },
      {
        key: "oms",
        label: "Orders",
        children: [
          { key: "orders", label: "Orders", href: "#/sidebar" },
          { key: "quotes", label: "Quotes", href: "#/sidebar" },
          { key: "returns", label: "Returns", href: "#/sidebar" },
        ],
      },
    ],
  },
  { key: "people", heading: "Customers", groups: [{ key: "accounts", label: "Accounts", href: "#/sidebar" }, { key: "users", label: "Users", href: "#/sidebar" }] },
];

/** TopBar and Sidebar are fixed inside the app shell; here they sit in a box so they can be seen on their own. */
const contained = { position: "relative", overflow: "hidden", borderRadius: 8, transform: "translateZ(0)" } as const;

function TabsDemo() {
  const [tab, setTab] = useState("details");
  return (
    <PageTabs
      label="Account sections"
      activeKey={tab}
      onChange={setTab}
      tabs={[
        { key: "details", label: "Details", children: <p>The account's details.</p> },
        { key: "users", label: "Users", children: <p>The account's users.</p> },
        { key: "orders", label: "Orders", children: <p>The account's orders.</p> },
        { key: "notes", label: "Notes", disabled: true },
      ]}
    />
  );
}

function PagerDemo() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(25);
  return (
    <ListPager
      id="pager-demo"
      page={page}
      size={size}
      total={1240}
      onChange={(p, s) => {
        setPage(p);
        setSize(s);
      }}
    />
  );
}

export const layoutGroup: DemoGroup = {
  key: "layout",
  heading: "Layout",
  demos: [
    {
      key: "page-header",
      label: "PageHeader",
      description: "The page title with its count, subtitle, actions and the main Add button.",
      render: () => (
        <>
          <Variant title="Count line and primary action" stage="page">
            <PageHeader title="Accounts" count={42} primaryAction={{ label: "Add New Account", onClick: () => undefined }} />
          </Variant>
          <Variant title="countInTitle, subtitle and actions" stage="page">
            <PageHeader
              title="Orders"
              count={1240}
              countInTitle
              subtitle="Orders from all stores"
              actions={<Button icon={<DownloadOutlined />}>Export</Button>}
              primaryAction={{ label: "Create Order", onClick: () => undefined }}
            />
          </Variant>
          <Variant title="eyebrow, no count" stage="page">
            <PageHeader eyebrow="Accounts / Acme Corp" title="Acme Corp" subtitle="B2B account since 2024" />
          </Variant>
        </>
      ),
    },
    {
      key: "card",
      label: "Card",
      description: "A white card with an optional header: title, status, description and extra controls.",
      render: () => (
        <>
          <Variant title="With a full header" stage="page">
            <Card
              title="Store Details"
              status={
                <Pill tone="success" icon={<CheckCircleOutlined />}>
                  Active
                </Pill>
              }
              description="Fields marked * are required."
              extra={<Button kind="link">Edit</Button>}
            >
              Card content.
            </Card>
          </Variant>
          <Variant title="Title only" stage="page">
            <Card title="Billing Address">2 Market St, Springfield</Card>
          </Variant>
          <Variant title="No header, padded={false}" stage="page">
            <Card padded={false}>
              <div style={{ padding: 8 }}>Content that brings its own padding.</div>
            </Card>
          </Variant>
        </>
      ),
    },
    {
      key: "top-bar",
      label: "TopBar",
      description: "The fixed bar at the top of the shell: product, search slot, actions and the profile button.",
      render: () => (
        <>
          <Variant title="Full" stage="dark">
            <div style={{ ...contained, height: 50 }}>
              <TopBar
                product="Commerce Portal"
                center={<ShellSearch placeholder="Search orders" onSearch={() => undefined} types={[{ key: "orders", label: "Orders" }, { key: "customers", label: "Customers" }]} />}
                actions={
                  <>
                    <ShellIconButton aria-label="Help">
                      <QuestionCircleOutlined />
                    </ShellIconButton>
                    <ShellIconButton aria-label="Notifications">
                      <BellOutlined />
                    </ShellIconButton>
                    <ProfileButton name="Jane Doe" role="Order Manager" />
                  </>
                }
              />
            </div>
          </Variant>
          <Variant title="Minimal" stage="dark">
            <div style={{ ...contained, height: 50 }}>
              <TopBar product="Admin" actions={<ProfileButton name="Sam Lee" />} />
            </div>
          </Variant>
        </>
      ),
    },
    {
      key: "sidebar",
      label: "Sidebar",
      description: "The shell's menu: sections, groups, an active marker, a filter box and the collapsed rail.",
      render: () => (
        <Variant title="Expanded and collapsed (rail)" stage="dark" note="This gallery's own menu on the left is a Sidebar too.">
          <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
            <div style={{ ...contained, width: 280, height: 360 }}>
              <Sidebar sections={navSections} activeKey="quotes" filter={{ placeholder: "Filter menu" }} label="Demo menu" />
            </div>
            <div style={{ ...contained, width: 72, height: 360 }}>
              <Sidebar sections={navSections} activeKey="quotes" collapsed label="Demo rail" />
            </div>
          </div>
        </Variant>
      ),
    },
  ],
};

export const navigationGroup: DemoGroup = {
  key: "navigation",
  heading: "Navigation",
  demos: [
    {
      key: "page-tabs",
      label: "PageTabs",
      description: "Tabs across a detail page; a disabled tab stays visible.",
      render: () => (
        <Variant title="With a disabled tab">
          <TabsDemo />
        </Variant>
      ),
    },
    {
      key: "list-pager",
      label: "ListPager",
      description: "The Admin pager: range, rows per page, previous and next, and a page picker.",
      render: () => (
        <Variant title="Page 3 of 50">
          <PagerDemo />
        </Variant>
      ),
    },
    {
      key: "shell-search",
      label: "ShellSearch",
      description: "The search box in the top bar, with an optional type picker.",
      render: () => (
        <>
          <Variant title="With types" stage="dark">
            <ShellSearch placeholder="Search orders" onSearch={() => undefined} types={[{ key: "orders", label: "Orders" }, { key: "customers", label: "Customers" }]} />
          </Variant>
          <Variant title="Without types" stage="dark">
            <ShellSearch placeholder="Search" onSearch={() => undefined} />
          </Variant>
        </>
      ),
    },
  ],
};

export const examplesGroup: DemoGroup = {
  key: "examples",
  heading: "Examples",
  demos: [
    { key: "example-grid", label: "Grid page", description: "A list page: header, search, filters, table, pager and a delete dialog.", render: () => <GridPageExample /> },
    { key: "example-form", label: "Form", description: "A form card with every kind of field.", render: () => <FormExample /> },
  ],
};
