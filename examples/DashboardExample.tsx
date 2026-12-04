import { ShoppingCartOutlined, DollarOutlined, FileTextOutlined, RollbackOutlined } from "@ant-design/icons";
import {
  AppShell,
  DataTable,
  EmptyState,
  KpiCard,
  KpiGrid,
  PageHeader,
  Panel,
  PanelFooterLink,
  Pill,
  ProfileButton,
  QuickFilterButton,
  ShellSearch,
  Sidebar,
  TopBar,
  ZnodeThemeProvider,
  formatCompactMoney,
  statusTone,
} from "../src";

interface Order {
  id: string;
  number: string;
  customer: string;
  status: string;
}

const orders: Order[] = [
  { id: "1", number: "ORD-1001", customer: "Acme Corp", status: "Submitted" },
  { id: "2", number: "ORD-1002", customer: "Globex", status: "Pending Approval" },
  { id: "3", number: "ORD-1003", customer: "Initech", status: "Shipped" },
];

/**
 * A dashboard page in the shell. The Admin uses the defaults; the Commerce Portal passes its own brand, e.g.
 * `<ZnodeThemeProvider brand={{ primary: "#1f3a6e" }} navBackground="#14284d" fontFamily='"Public Sans Variable", sans-serif'>`.
 */
export function DashboardExample() {
  return (
    <ZnodeThemeProvider>
      <AppShell
        topBar={
          <TopBar
            product="Commerce Portal"
            center={<ShellSearch placeholder="Search orders" onSearch={() => undefined} types={[{ key: "orders", label: "Orders" }, { key: "customers", label: "Customers" }]} />}
            actions={<ProfileButton name="Jane Doe" role="Order Manager" />}
          />
        }
        sidebar={
          <Sidebar
            activeKey="dashboard"
            filter={{ placeholder: "Filter menu" }}
            sections={[
              {
                key: "main",
                groups: [
                  { key: "dashboard", label: "Dashboard", href: "/" },
                  {
                    key: "oms",
                    label: "Orders",
                    children: [
                      { key: "orders", label: "Orders", href: "/orders" },
                      { key: "quotes", label: "Quotes", href: "/quotes" },
                    ],
                  },
                ],
              },
            ]}
          />
        }
      >
        <PageHeader title="Dashboard" subtitle="Your store at a glance" actions={<QuickFilterButton label="Store" value="All Stores" />} />
        <KpiGrid>
          <KpiCard title="Total Orders" value="1,240" description="Last 7 Days" icon={<ShoppingCartOutlined />} href="/orders" linkLabel="View Orders" />
          <KpiCard title="Pending Quotes" value="18" icon={<FileTextOutlined />} tone="warning" href="/quotes" linkLabel="View Quotes" />
          <KpiCard title="Returns" value="4" icon={<RollbackOutlined />} tone="danger" failed failedText="Could not load returns." />
          <KpiCard title="Total Sales" value={formatCompactMoney(124650.2, "$")} fullValue="Total Sales: $124,650.20" icon={<DollarOutlined />} tone="success" loading={false} />
        </KpiGrid>
        <Panel title="Recent Orders" help={{ text: "The last orders placed in the chosen store." }} footer={<PanelFooterLink href="/orders">View All Orders</PanelFooterLink>}>
          <DataTable<Order>
            bare
            rowKey="id"
            dataSource={orders}
            empty={<EmptyState title="No Orders Yet." text="New orders will appear here." />}
            columns={[
              { key: "number", title: "Order", dataIndex: "number" },
              { key: "customer", title: "Customer", dataIndex: "customer" },
              { key: "status", title: "Status", render: (_, order) => <Pill tone={statusTone(order.status)}>{order.status}</Pill> },
            ]}
          />
        </Panel>
      </AppShell>
    </ZnodeThemeProvider>
  );
}
