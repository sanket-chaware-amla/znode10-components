import type { ReactNode } from "react";

/** One component page in the gallery. */
export interface Demo {
  key: string;
  label: string;
  /** What the component is for, in one line. */
  description: string;
  render: () => ReactNode;
}

export interface DemoGroup {
  key: string;
  heading: string;
  demos: Demo[];
}

/** One variant: a title, an optional note, and the live component on a white stage. */
export function Variant({ title, note, children, stage = "surface" }: { title: string; note?: ReactNode; children: ReactNode; stage?: "surface" | "page" | "dark" }) {
  const background = stage === "dark" ? "var(--znc-color-nav-background)" : stage === "page" ? "var(--znc-color-page-background)" : "var(--znc-color-surface)";
  return (
    <section style={{ marginBottom: 24 }}>
      <h2 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 600, color: "var(--znc-color-text)" }}>{title}</h2>
      {note && <p style={{ margin: "0 0 8px", fontSize: 13, color: "var(--znc-color-text-secondary)" }}>{note}</p>}
      <div style={{ padding: 20, background, border: "1px solid var(--znc-color-border-subtle)", borderRadius: 8 }}>{children}</div>
    </section>
  );
}

/** Lays variants out in a wrapping row. */
export function Row({ children, gap = 12, align = "center" }: { children: ReactNode; gap?: number; align?: "center" | "flex-start" }) {
  return <div style={{ display: "flex", flexWrap: "wrap", gap, alignItems: align }}>{children}</div>;
}

/** A small caption under a sample. */
export function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-start" }}>
      {children}
      <code style={{ fontSize: 12, color: "var(--znc-color-text-secondary)" }}>{label}</code>
    </div>
  );
}
