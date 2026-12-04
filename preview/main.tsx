import { StrictMode, useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles.css";
import { ZnodeThemeProvider } from "../src";
import { DashboardExample } from "../examples/DashboardExample";
import { GridPageExample } from "../examples/GridPageExample";
import { FormExample } from "../examples/FormExample";

const pages: Record<string, { label: string; render: () => ReactNode }> = {
  dashboard: { label: "Dashboard", render: () => <DashboardExample /> },
  grid: {
    label: "Grid page",
    render: () => (
      <ZnodeThemeProvider>
        <div style={{ padding: 24 }}>
          <GridPageExample />
        </div>
      </ZnodeThemeProvider>
    ),
  },
  form: {
    label: "Form",
    render: () => (
      <ZnodeThemeProvider>
        <div style={{ padding: 24, maxWidth: 960 }}>
          <FormExample />
        </div>
      </ZnodeThemeProvider>
    ),
  },
};

const current = () => (window.location.hash.slice(1) in pages ? window.location.hash.slice(1) : "dashboard");

/** Switches between the examples by the URL hash (#dashboard, #grid, #form). */
function Preview() {
  const [page, setPage] = useState(current);

  useEffect(() => {
    const onHash = () => setPage(current());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <>
      {pages[page]?.render()}
      <nav
        aria-label="Preview pages"
        style={{
          position: "fixed",
          right: 16,
          bottom: 16,
          zIndex: 2000,
          display: "flex",
          gap: 4,
          padding: 4,
          background: "#fff",
          border: "1px solid #dde2e5",
          borderRadius: 8,
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
          font: "14px system-ui, sans-serif",
        }}
      >
        {Object.entries(pages).map(([key, { label }]) => (
          <a
            key={key}
            href={`#${key}`}
            aria-current={key === page ? "page" : undefined}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              textDecoration: "none",
              color: key === page ? "#fff" : "#1c2226",
              background: key === page ? "#26468f" : "transparent",
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
);
