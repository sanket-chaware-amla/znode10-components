/**
 * Znode design tokens. The values are the modern Admin's token source (znode10-admin-migration,
 * Znode.Admin/ClientApp/design-tokens/znode-tokens.json, int branch, 2026-12-03), the one source for the Admin and the Commerce Portal.
 * Components never use these values directly: they read the matching `--znc-*` CSS variables (styles.css), so a theme can change them.
 */
export const tokens = {
  color: {
    navBackground: "#1c2226",
    navText: "#c9d1d6",
    navTextMuted: "#8e9aa1",
    navActiveBackground: "#2b3439",
    navActiveText: "#ffffff",
    pageBackground: "#f3f4f2",
    surface: "#ffffff",
    text: "#1c2226",
    textSecondary: "#4f5a61",
    textMuted: "#5f6a70",
    /** Borders of controls and cards: 3:1 or more on white. */
    border: "#8c959a",
    /** Structure borders: cards, panels, table lines, dividers. */
    borderSubtle: "#dde2e5",
    neutralFill: "#e9ebec",
    switchOff: "#6b7479",
    switchOffHover: "#5f6a70",
    primary: "#26468f",
    primaryHover: "#223f81",
    onPrimary: "#ffffff",
    brandAccent: "#5db043",
    success: "#166534",
    successBackground: "#dcfce7",
    warning: "#92400e",
    warningBackground: "#fef3c7",
    pending: "#3b4a5c",
    pendingBackground: "#e6ebf1",
    danger: "#991b1b",
    dangerBackground: "#fee2e2",
    info: "#1e40af",
    infoBackground: "#dbeafe",
    ai: "#4338ca",
    aiBackground: "#eef2ff",
  },
  /** Initials backgrounds; white initials are 4.5:1 or more on each. */
  avatarColors: ["#26468f", "#166534", "#9a3412", "#5b21b6", "#0e7490", "#9f1239", "#3f6212", "#1f2937"],
  /** The default brand ("Znode Blue"): Primary fills, Secondary outlines, Tertiary links. */
  brand: {
    primary: "#26468f",
    secondary: "#3a6bc4",
    tertiary: "#1b5aa6",
  },
  font: {
    family: '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
    size: { xs: 12, label: 12, sm: 13, body: 14, h4: 16, panel: 15, h3: 18, h2: 20, h1: 24, kpi: 26, display: 32 },
    lineHeight: { xs: 16, label: 16, sm: 18, body: 20, h4: 24, panel: 22, h3: 26, h2: 28, h1: 32, kpi: 36, display: 40 },
    weight: { regular: 400, medium: 500, semibold: 600, bold: 700 },
  },
  shape: {
    radiusCard: 6,
    radiusControl: 4,
    radiusFloating: 8,
    shadowFloating: "0 8px 24px rgba(16, 24, 40, 0.16)",
    shadowControl: "0 1px 2px rgba(28, 34, 38, 0.12)",
    pillHeight: 22,
  },
  density: {
    compact: { tableFont: 13, tableLineHeight: 20, rowHeight: 40, cellPaddingInline: 16, controlHeight: 32 },
    comfortable: { tableFont: 14, tableLineHeight: 20, rowHeight: 52, cellPaddingInline: 16, controlHeight: 36 },
  },
  layout: {
    topBarHeight: 50,
    sidebarWidth: 280,
    sidebarWidthWide: 300,
    railWidth: 72,
    pagePadding: 24,
  },
  grid: { pageSizes: [10, 25, 50, 100] },
  format: { emptyValue: "–" },
} as const;

export type Density = keyof typeof tokens.density;
export type ColorToken = keyof typeof tokens.color;

/** "navBackground" -> "nav-background", for the CSS variable names. */
export const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** The CSS variable of a colour token: `--znc-color-nav-background`. */
export const colorVar = (name: ColorToken) => `--znc-color-${kebab(name)}`;
