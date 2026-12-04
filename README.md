# @znode/components

Shared React components and design tokens for the Znode Admin and the Commerce Portal. The look comes from the modern Znode Admin
(`znode10-admin-migration`, `Znode.Admin/ClientApp`, `int` branch): its tokens, dashboard, shell, grids, fields and dialogs. Each
component is configured through props, so it carries no Admin business logic, data or wording.

- React 18.3+ or 19, antd 5.22+ or 6, @ant-design/icons 5 or 6 (peer dependencies).
- ESM, typed, tree-shakable: import from the root or from a folder entry (`@znode/components/forms`).
- One stylesheet. Every class starts with `znc-` and every CSS variable with `--znc-`, so nothing leaks into the app.
- Every visible text is a prop (English defaults only for generic words like "Previous", "Next" and "Cancel").

## Install

The package is not published yet (see "Status"). To try it in another project:

```
cd D:\znode10-components
npm install
npm run build
npm pack                       # znode-components-0.1.0.tgz
cd <your app>
npm install <path>/znode-components-0.1.0.tgz
```

Once it is published to the org registry: `npm install @znode/components`.

## Set up

```tsx
import "@znode/components/styles.css";
import { ZnodeThemeProvider } from "@znode/components";

export function App() {
  return (
    <ZnodeThemeProvider>
      {/* your routes */}
    </ZnodeThemeProvider>
  );
}
```

`ZnodeThemeProvider` puts the `--znc-*` variables on a `.znc-root` wrapper and adds an antd `ConfigProvider` with the same theme.
If the app already has a `ConfigProvider`, keep it outside: nested providers merge. Pass `withAntd={false}` to manage the antd theme
yourself, using `createAntdTheme()`.

### Theming

| Prop | What it changes | Default |
|---|---|---|
| `brand` | `{ primary, secondary, tertiary }`: fills, outlines, links, pills, focus ring | Znode Blue `#26468f / #3a6bc4 / #1b5aa6` |
| `colors` | Any colour token, e.g. `{ pageBackground: "#f5f6f8" }` | Admin tokens |
| `navBackground` | Top bar and sidebar background | A very dark shade of Primary |
| `fontFamily` | Font stack | IBM Plex Sans |
| `density` | `compact` (40 px rows, 32 px controls) or `comfortable` | `compact` |
| `showHints` | Hint lines drawn (still read by screen readers when off) | `true` |
| `antdTheme` | Extra antd theme merged over the generated one | none |

Example for the Commerce Portal (Znode Navy, its own fonts):

```tsx
<ZnodeThemeProvider brand={{ primary: "#1f3a6e", secondary: "#3a5f9e", tertiary: "#1f4f8f" }} navBackground="#14284d" fontFamily='"Public Sans Variable", system-ui, sans-serif'>
```

Every value also works without the provider: the stylesheet has the Admin defaults on `:root`.

## Components

| Area | Components |
|---|---|
| Forms | `FormField`, `FormGrid`, `TextInput`, `PasswordInput`, `TextArea`, `Select`, `Checkbox`, `Switch`, `RadioGroup`, `Button`, `SearchInput`, `QuickFilterButton`, `StatusFilter`, `FilterChip`, `AppliedFilters`, `Hint`, `HelpTip` |
| Layout | `AppShell`, `TopBar`, `ProfileButton`, `ShellIconButton`, `PageHeader`, `Card`, `CardHeader` |
| Navigation | `Sidebar`, `ShellSearch`, `PageTabs`, `ListPager` |
| Data display | `DataTable`, `Pill`, `EmptyState`, `SoftIcon`, `Avatar`, `EmptyValue`, `SortHeaderButton` |
| Feedback | `ErrorBanner`, `Callout`, `LoadingBlock` |
| Overlays | `DialogFrame` |
| Dashboard | `KpiCard`, `KpiGrid`, `Panel`, `PanelBody`, `PanelNote`, `PanelFooterLink`, `WelcomePanel`, `DashboardSkeleton` |
| Theme | `ZnodeThemeProvider`, `useZnodeTheme`, `createAntdTheme`, `createThemeVars`, colour helpers |
| Tokens, hooks, utils | `tokens`, `useElementWidth`, `useMediaQuery`, `formatCount`, `formatCompactMoney`, `kpiColumns`, `statusTone`, `formatStatus`, `cx` |

[INVENTORY.md](INVENTORY.md) lists each component with the Admin source it comes from and what the Commerce Portal has today.
`examples/` holds a dashboard page, a list page and a form.

### Fields

```tsx
<FormField id="email" label="Email" required hint="We send the invoice here." error={errors.email}>
  <TextInput type="email" />
</FormField>
```

The control inside picks up the field's `id`, `aria-describedby` (hint and error), `aria-invalid`, `aria-required` and the error
outline. This works with React Hook Form: wrap `TextInput` / `Select` in a `Controller`, or spread `register()` onto `TextInput`.

### Router links

`Sidebar`, `KpiCard` and `PanelFooterLink` render plain `<a>` by default. Pass `renderLink` to use your router:

```tsx
import { Link } from "react-router";
const renderLink: RenderLink = ({ href, children, ...rest }) => <Link to={href} {...rest}>{children}</Link>;
```

## Accessibility

- WCAG 2.2 AA: 2 px focus ring with a 2 px offset, 24 px minimum targets, and labels tied to controls.
- Status is never shown by colour alone: pills carry words.
- Errors are announced (`role="alert"`) and loading areas are marked `aria-busy`.

## Status and next steps

- A standalone package in its own folder (`D:\znode10-components`), separate from both apps. Neither app uses it yet.
- Not published yet. Publishing to the org registry (GitHub Packages) and adopting it in each app need the architects' approval (COLLAB-10)
  and a product-owner decision on the Admin look versus the Commerce Portal's Znode Navy (ADR-0005).
- Not included yet: the Admin's rich-text editor, date-range filters, saved grid layouts, column drag, and the phone grid toolbar.

## Scripts

- `npm run build`: `tsc` to `dist/` plus `styles.css`
- `npm run typecheck`: types only
