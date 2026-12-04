import { useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";
import { AppliedFilters, Avatar, DataTable, DialogFrame, EmptyValue, FilterChip, PageHeader, Pill, SearchInput, StatusFilter } from "../src";

interface Account {
  id: string;
  name: string;
  code: string;
  contact?: string;
  active: boolean;
}

const all: Account[] = Array.from({ length: 42 }, (_, i) => ({
  id: String(i + 1),
  name: `Account ${i + 1}`,
  code: `AC-${1000 + i}`,
  contact: i % 3 === 0 ? undefined : `Contact ${i + 1}`,
  active: i % 4 !== 0,
}));

/** A list page: header with the count and the Add button, search, a status filter, applied filters, the table, the pager and a dialog. */
export function GridPageExample() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [deleting, setDeleting] = useState<Account | null>(null);

  const rows = all.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()) && (status === "all" || (status === "active") === a.active));
  const pageRows = rows.slice((page - 1) * size, page * size);

  return (
    <>
      <PageHeader title="Accounts" count={rows.length} countText={(n) => `${n} Accounts`} primaryAction={{ label: "Add New Account", href: "/accounts/new" }} />
      <DataTable<Account>
        label="Accounts"
        rowKey="id"
        dataSource={pageRows}
        toolbar={
          <>
            <SearchInput placeholder="Search Accounts" hint="Searches the name and code." onSearch={(text) => { setQ(text); setPage(1); }} />
            <StatusFilter
              label="Status"
              value={status}
              onChange={(key) => { setStatus(key); setPage(1); }}
              options={[{ key: "all", label: "All Accounts" }, { key: "active", label: "Active" }, { key: "inactive", label: "Inactive" }]}
            />
          </>
        }
        filters={
          q ? (
            <AppliedFilters label="Applied filters" onClear={() => setQ("")}>
              <FilterChip column="Name" condition="contains" value={q} label={`Name contains ${q}`} removeLabel="Remove filter" onRemove={() => setQ("")} />
            </AppliedFilters>
          ) : undefined
        }
        columns={[
          {
            key: "name",
            title: "Account Name",
            render: (_, a) => (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Avatar name={a.name} />
                <span>
                  <strong>{a.name}</strong>
                  <br />
                  <small>{a.code}</small>
                </span>
              </span>
            ),
          },
          { key: "contact", title: "Primary Contact", render: (_, a) => a.contact ?? <EmptyValue label="No contact" /> },
          { key: "status", title: "Status", render: (_, a) => <Pill tone={a.active ? "success" : "neutral"}>{a.active ? "Active" : "Inactive"}</Pill> },
          {
            key: "actions",
            title: "",
            width: 64,
            render: (_, a) => (
              <button type="button" className="znc-icon-plain" aria-label={`Delete ${a.name}`} onClick={() => setDeleting(a)}>
                <DeleteOutlined aria-hidden />
              </button>
            ),
          },
        ]}
        pager={{ id: "accounts-size", page, size, total: rows.length, onChange: (p, s) => { setPage(p); setSize(s); } }}
      />
      {deleting && (
        <DialogFrame
          title="Delete Account?"
          subtitle={deleting.name}
          badge={{ icon: <DeleteOutlined />, tone: "danger" }}
          onCancel={() => setDeleting(null)}
          primary={{ label: "Delete", danger: true, onClick: () => setDeleting(null) }}
        >
          This account and its users will be removed. This cannot be undone.
        </DialogFrame>
      )}
    </>
  );
}
