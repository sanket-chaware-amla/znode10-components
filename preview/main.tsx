import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles.css";
import { AppShell, PHONE_QUERY, Sidebar, TopBar, ZnodeThemeProvider, useMediaQuery } from "../src";
import { DashboardExample } from "../examples/DashboardExample";
import { groups } from "./gallery";

const demos = groups.flatMap((g) => g.demos);
const first = demos[0]?.key ?? "";

/** Routes are `#/<key>`; other hashes (the skip link's `#znc-main`) leave the page as it is. */
function routeFromHash(fallback: string) {
  const hash = window.location.hash;
  if (!hash.startsWith("#/")) return fallback;
  const key = hash.slice(2);
  return key === "example-dashboard" || demos.some((d) => d.key === key) ? key : first;
}

function Gallery() {
  const [route, setRoute] = useState(() => routeFromHash(first));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const phone = useMediaQuery(PHONE_QUERY);

  useEffect(() => {
    const onHash = () => {
      setRoute((prev) => routeFromHash(prev));
      setDrawerOpen(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // The dashboard example is a whole app shell of its own: it gets the full window.
  if (route === "example-dashboard") {
    return (
      <>
        <DashboardExample />
        <a href={`#/${first}`} style={backLinkStyle}>
          ← Back to components
        </a>
      </>
    );
  }

  const demo = demos.find((d) => d.key === route) ?? demos[0];

  return (
    <ZnodeThemeProvider>
      <AppShell
        drawerOpen={drawerOpen}
        onDrawerClose={() => setDrawerOpen(false)}
        topBar={<TopBar product="@znode/components" homeHref={`#/${first}`} onMenuClick={phone ? () => setDrawerOpen(true) : undefined} />}
        sidebar={
          <Sidebar
            label="Components"
            activeKey={demo?.key}
            filter={{ placeholder: "Filter components" }}
            noMatchText="No components match."
            sections={[
              ...groups.map((g) => ({ key: g.key, heading: g.heading, groups: g.demos.map((d) => ({ key: d.key, label: d.label, href: `#/${d.key}` })) })),
              { key: "examples-full", heading: "Full page", groups: [{ key: "example-dashboard", label: "Dashboard in the shell", href: "#/example-dashboard" }] },
            ]}
          />
        }
      >
        {demo && (
          <div style={{ padding: 24, maxWidth: 1100 }}>
            <header style={{ marginBottom: 24 }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: "var(--znc-color-text)" }}>{demo.label}</h1>
              <p style={{ margin: "4px 0 0", color: "var(--znc-color-text-secondary)" }}>{demo.description}</p>
            </header>
            {demo.render()}
          </div>
        )}
      </AppShell>
    </ZnodeThemeProvider>
  );
}

const backLinkStyle = {
  position: "fixed",
  right: 16,
  bottom: 16,
  zIndex: 2000,
  padding: "8px 14px",
  borderRadius: 8,
  background: "#26468f",
  color: "#fff",
  textDecoration: "none",
  font: "14px system-ui, sans-serif",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
} as const;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
);
