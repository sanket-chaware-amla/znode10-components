import { useState } from "react";
import { CheckCircleOutlined, ClockCircleOutlined, InboxOutlined, PlusOutlined, StopOutlined, TeamOutlined, WarningOutlined } from "@ant-design/icons";
import { Avatar, Button, DataTable, EmptyState, EmptyValue, Pill, SearchInput, SoftIcon, SortHeaderButton, type Tone } from "../../src";
import { Labelled, Row, Variant, type DemoGroup } from "./Variant";

const tones: Tone[] = ["neutral", "success", "warning", "danger", "info", "pending", "ai", "subtle", "secondary", "tertiary"];

interface Account {
  id: string;
  name: string;
  contact?: string;
  status: "Active" | "Inactive";
}

const accounts: Account[] = Array.from({ length: 23 }, (_, i) => ({
  id: String(i + 1),
  name: `Account ${i + 1}`,
  contact: i % 3 === 0 ? undefined : `Contact ${i + 1}`,
  status: i % 4 === 0 ? "Inactive" : "Active",
}));

const columns = [
  {
    key: "name",
    title: "Account Name",
    render: (_: unknown, row: Account) => (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <Avatar name={row.name} />
        {row.name}
      </span>
    ),
  },
  { key: "contact", title: "Primary Contact", render: (_: unknown, row: Account) => row.contact ?? <EmptyValue label="No primary contact" /> },
  { key: "status", title: "Status", render: (_: unknown, row: Account) => <Pill tone={row.status === "Active" ? "success" : "subtle"}>{row.status}</Pill> },
];

function PagedTable() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const rows = accounts.slice((page - 1) * size, page * size);
  return (
    <DataTable<Account>
      label="Accounts"
      rowKey="id"
      columns={columns}
      dataSource={rows}
      toolbar={<SearchInput placeholder="Search Accounts" onSearch={() => undefined} width={260} />}
      pager={{
        id: "dt-pager",
        page,
        size,
        total: accounts.length,
        onChange: (p, s) => {
          setPage(p);
          setSize(s);
        },
      }}
    />
  );
}

function SortDemo() {
  const [sort, setSort] = useState<{ key: string; desc: boolean }>({ key: "name", desc: false });
  const click = (key: string) => setSort((prev) => ({ key, desc: prev.key === key ? !prev.desc : false }));
  return (
    <Row gap={24}>
      <SortHeaderButton title="Account Name" sorted={sort.key === "name"} desc={sort.desc} onClick={() => click("name")} />
      <SortHeaderButton title="Created Date" sorted={sort.key === "date"} desc={sort.desc} onClick={() => click("date")} />
      <SortHeaderButton title="A long column title that wraps to two lines" sorted={sort.key === "long"} desc={sort.desc} onClick={() => click("long")} />
    </Row>
  );
}

export const dataDisplayGroup: DemoGroup = {
  key: "data-display",
  heading: "Data display",
  demos: [
    {
      key: "pill",
      label: "Pill",
      description: "A status label. The word carries the meaning; the tone only supports it.",
      render: () => (
        <>
          <Variant title="Tones">
            <Row>
              {tones.map((tone) => (
                <Labelled key={tone} label={tone}>
                  <Pill tone={tone}>{tone.charAt(0).toUpperCase() + tone.slice(1)}</Pill>
                </Labelled>
              ))}
            </Row>
          </Variant>
          <Variant title="With an icon">
            <Row>
              <Pill tone="success" icon={<CheckCircleOutlined />}>
                Shipped
              </Pill>
              <Pill tone="pending" icon={<ClockCircleOutlined />}>
                Pending Approval
              </Pill>
              <Pill tone="danger" icon={<StopOutlined />}>
                Cancelled
              </Pill>
            </Row>
          </Variant>
          <Variant title="Custom colours" note="`colors` for statuses configured per installation.">
            <Pill colors={{ background: "#fde8f1", text: "#8a1446" }}>Back Ordered</Pill>
          </Variant>
        </>
      ),
    },
    {
      key: "avatar",
      label: "Avatar",
      description: "Initials (or a picture) for a person or an account.",
      render: () => (
        <>
          <Variant title="Sizes">
            <Row gap={20}>
              <Labelled label="28 (default)">
                <Avatar name="Acme Corp" />
              </Labelled>
              <Labelled label="36">
                <Avatar name="Acme Corp" size={36} />
              </Labelled>
              <Labelled label="48">
                <Avatar name="Acme Corp" size={48} />
              </Labelled>
            </Row>
          </Variant>
          <Variant title="Shapes and colours">
            <Row gap={20}>
              <Labelled label='shape="square"'>
                <Avatar name="Jane Doe" size={36} />
              </Labelled>
              <Labelled label='shape="circle"'>
                <Avatar name="Jane Doe" size={36} shape="circle" />
              </Labelled>
              <Labelled label='color="#1b5aa6"'>
                <Avatar name="Globex" size={36} color="#1b5aa6" />
              </Labelled>
              <Labelled label='color="#5b2a86"'>
                <Avatar name="Initech" size={36} color="#5b2a86" shape="circle" />
              </Labelled>
            </Row>
          </Variant>
          <Variant title="EmptyValue" note="The dash for a missing value, with a name for screen readers.">
            <EmptyValue label="No primary contact" />
          </Variant>
        </>
      ),
    },
    {
      key: "empty-state",
      label: "EmptyState",
      description: "What shows when there is nothing yet, and the next step when the user may take it.",
      render: () => (
        <>
          <Variant title='layout="stacked" (default)'>
            <EmptyState icon={<TeamOutlined />} title="No Accounts Yet" text="Accounts you add will appear here.">
              <Button kind="primary" icon={<PlusOutlined />}>
                Add New Account
              </Button>
            </EmptyState>
          </Variant>
          <Variant title="Without an action">
            <EmptyState title="Nothing matches" text="Try other words or clear the filters." />
          </Variant>
          <Variant title='layout="inline"'>
            <EmptyState layout="inline" icon={<InboxOutlined />} title="No orders today" text="New orders will show here as they arrive." />
          </Variant>
          <Variant title="SoftIcon">
            <Row gap={20}>
              <Labelled label='tone="brand"'>
                <SoftIcon>
                  <TeamOutlined />
                </SoftIcon>
              </Labelled>
              <Labelled label='tone="danger"'>
                <SoftIcon tone="danger">
                  <WarningOutlined />
                </SoftIcon>
              </Labelled>
              <Labelled label="size={36}">
                <SoftIcon size={36}>
                  <TeamOutlined />
                </SoftIcon>
              </Labelled>
            </Row>
          </Variant>
        </>
      ),
    },
    {
      key: "sort-header-button",
      label: "SortHeaderButton",
      description: "A sortable column title. Click to sort; click again to reverse.",
      render: () => (
        <Variant title="Sorted, unsorted and wrapping" note="Click the titles.">
          <SortDemo />
        </Variant>
      ),
    },
    {
      key: "data-table",
      label: "DataTable",
      description: "An antd Table in the Admin style, with toolbar, filters, pager, loading and empty states.",
      render: () => (
        <>
          <Variant title="With a toolbar and the pager" stage="page">
            <PagedTable />
          </Variant>
          <Variant title="loading (first load)" stage="page">
            <DataTable<Account> label="Accounts loading" rowKey="id" columns={columns} dataSource={[]} loading />
          </Variant>
          <Variant title="empty" stage="page">
            <DataTable<Account>
              label="No accounts"
              rowKey="id"
              columns={columns}
              dataSource={[]}
              empty={<EmptyState icon={<TeamOutlined />} title="No Accounts Yet" text="Accounts you add will appear here." />}
            />
          </Variant>
          <Variant title="bare (no card around it)">
            <DataTable<Account> label="Bare table" rowKey="id" columns={columns} dataSource={accounts.slice(0, 3)} bare />
          </Variant>
        </>
      ),
    },
  ],
};
