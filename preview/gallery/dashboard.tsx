import { DollarOutlined, FileTextOutlined, RocketOutlined, RollbackOutlined, ShoppingCartOutlined, TeamOutlined } from "@ant-design/icons";
import { Button, DashboardSkeleton, KpiCard, KpiGrid, Panel, PanelBody, PanelFooterLink, PanelNote, Pill, WelcomePanel } from "../../src";
import { Variant, type DemoGroup } from "./Variant";

export const dashboardGroup: DemoGroup = {
  key: "dashboard",
  heading: "Dashboard",
  demos: [
    {
      key: "kpi-card",
      label: "KpiCard",
      description: "One figure with its title, period, icon and link. Tones colour the icon tile and the top accent.",
      render: () => (
        <>
          <Variant title="Tones" stage="page">
            <KpiGrid columns={5}>
              <KpiCard title="Total Orders" value="1,240" description="Last 7 Days" icon={<ShoppingCartOutlined />} />
              <KpiCard title="Shipped" value="980" tone="success" icon={<RocketOutlined />} />
              <KpiCard title="Pending Quotes" value="18" tone="warning" icon={<FileTextOutlined />} />
              <KpiCard title="Returns" value="7" tone="danger" icon={<RollbackOutlined />} />
              <KpiCard title="New Customers" value="42" tone="info" icon={<TeamOutlined />} />
            </KpiGrid>
          </Variant>
          <Variant title="Link, short value and delta" stage="page">
            <KpiGrid columns={3}>
              <KpiCard title="Total Orders" value="1,240" href="#/kpi-card" linkLabel="View Orders" icon={<ShoppingCartOutlined />} />
              <KpiCard title="Total Sales" value="$124.7K" fullValue="Total Sales: $124,712.40" icon={<DollarOutlined />} tone="success" />
              <KpiCard title="Open Orders" value="128" delta="+3 since last refresh" icon={<ShoppingCartOutlined />} />
            </KpiGrid>
          </Variant>
          <Variant title="States" stage="page">
            <KpiGrid columns={3}>
              <KpiCard title="Total Orders" loading icon={<ShoppingCartOutlined />} />
              <KpiCard title="Returns" failed failedText="Could not load returns." icon={<RollbackOutlined />} tone="danger" />
              <KpiCard title="Pending Quotes" value="18" actions={<Button kind="tertiary" size="small">Refresh</Button>}>
                <Pill tone="warning">5 expire this week</Pill>
              </KpiCard>
            </KpiGrid>
          </Variant>
        </>
      ),
    },
    {
      key: "kpi-grid",
      label: "KpiGrid",
      description: "Lays KPI cards out in balanced rows for the space it has (or a fixed number of columns).",
      render: () => (
        <>
          <Variant title="Balanced (resize the window)" stage="page">
            <KpiGrid>
              {["Orders", "Quotes", "Returns", "Sales", "Customers", "Accounts", "Vouchers"].map((t, i) => (
                <KpiCard key={t} title={t} value={String((i + 1) * 37)} />
              ))}
            </KpiGrid>
          </Variant>
          <Variant title="columns={2}" stage="page">
            <KpiGrid columns={2}>
              <KpiCard title="Orders" value="1,240" />
              <KpiCard title="Quotes" value="18" />
            </KpiGrid>
          </Variant>
        </>
      ),
    },
    {
      key: "panel",
      label: "Panel",
      description: "A titled dashboard section with optional help, extra controls and a footer link.",
      render: () => (
        <>
          <Variant title="Help, extra and footer" stage="page">
            <Panel
              title="Recent Orders"
              help={{ text: "The last orders placed in all stores." }}
              extra={<Button kind="link">Export</Button>}
              footer={<PanelFooterLink href="#/panel">View All Orders</PanelFooterLink>}
            >
              <PanelBody>Panel content goes here: a table, a chart or a list.</PanelBody>
            </Panel>
          </Variant>
          <Variant title="titleOutside" stage="page">
            <Panel title="Highlights" titleOutside>
              <PanelBody>The title sits above the panel like a section heading.</PanelBody>
            </Panel>
          </Variant>
          <Variant title="PanelNote" stage="page">
            <Panel title="Top Products">
              <PanelNote>Sales data refreshes every hour.</PanelNote>
              <PanelBody>…</PanelBody>
            </Panel>
          </Variant>
        </>
      ),
    },
    {
      key: "welcome-panel",
      label: "WelcomePanel",
      description: "A first-run panel: what this place is, the first actions and numbered next steps.",
      render: () => (
        <Variant title="With actions and steps" stage="page">
          <WelcomePanel
            icon={<RocketOutlined />}
            title="Welcome to the Commerce Portal"
            text="Set up your first store to start taking orders."
            actions={
              <>
                <Button kind="primary">Create a Store</Button>
                <Button>Import Products</Button>
              </>
            }
            steps={[
              { title: "Create a store", text: "Name it and pick its type." },
              { title: "Add products", text: "Import a catalog or add them one by one." },
              { title: "Invite your team", text: "Give order managers access." },
            ]}
          />
        </Variant>
      ),
    },
    {
      key: "dashboard-skeleton",
      label: "DashboardSkeleton",
      description: "The dashboard while it loads: real titles, shimmering figures.",
      render: () => (
        <Variant title="Loading dashboard" stage="page">
          <DashboardSkeleton title="Dashboard" kpiTitles={["Total Orders", "Pending Quotes", "Returns", "Total Sales"]} panelTitles={["Recent Orders"]} />
        </Variant>
      ),
    },
  ],
};
