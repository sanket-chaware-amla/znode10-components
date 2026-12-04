# Component inventory

The Admin source is `znode10-admin-migration/Znode.Admin/ClientApp/src` on the `int` branch, read on 2026-12-03.

The "Commerce Portal today" column names what the Commerce Portal (`znode10-commerceportal-web`, `app/core/components`) already has, so each app can decide when to switch.

| Component | Admin source | What is configurable | Commerce Portal today |
|---|---|---|---|
| `tokens` | `design-tokens/znode-tokens.json` | — | `app/core/theme` (own tokens, Znode Navy) |
| `ZnodeThemeProvider`, `createAntdTheme` | `theme/antdTheme.ts`, `theme/userTheme.ts` | brand, colours, nav background, font, density, hints | own antd theme + `setBrand` |
| `FormField` | `features/storeCreate/StoreFields.tsx` (`Field`, `RequiredPill`, `HelpTip`) | label, required, help, hint, error, stacked/rows, wide | `FormField` (React Hook Form + Zod) |
| `TextInput`, `PasswordInput`, `TextArea`, `Select`, `Checkbox`, `Switch`, `RadioGroup` | antd controls with the Admin theme (32 px, 14 px) | every antd prop | antd controls |
| `Button` | antd Button with `userThemeConfig` (Primary / Secondary / Tertiary roles) | variant, icon, loading, href | antd Button |
| `SearchInput` | `components/grid/DataGrid.tsx` (toolbar search) | placeholder, hint, width, max length | search inputs per page |
| `QuickFilterButton` | `components/grid/QuickFilterButton.tsx` | label, value, open | — |
| `StatusFilter` | `components/grid/StatusFilter.tsx` | label, options, value | grid filters per page |
| `FilterChip`, `AppliedFilters` | `components/grid/FilterChip.tsx` | column, condition, value, remove | — |
| `Hint` | `components/Hint.tsx` | visible (or theme `showHints`) | — |
| `AppShell` | `shell/AppShell.tsx` | top bar, sidebar, rail, drawer | own layout (`app/core/layouts`) |
| `TopBar`, `ProfileButton` | `shell/TopBar.tsx`, `shell/ProfileMenu.tsx` | logo, product, search, actions, profile | own header |
| `ShellSearch` | `shell/GlobalSearch.tsx` | placeholder, search types | — |
| `Sidebar` | `shell/Sidebar.tsx`, `shell/shellStyles.ts` | sections, groups, active page, rail, filter, router links | own menu |
| `PageHeader` | `components/grid/GridPage.tsx` (header) | title, count, subtitle, actions, main button, sticky | page titles per page |
| `Card`, `CardHeader` | `components/CardHeader.tsx` | title, status, description, extra | antd Card |
| `PageTabs` | `components/PageTabs.tsx` | tabs, active, change | antd Tabs |
| `ListPager` | `features/manageStore/lists/ListPager.tsx` | page, size, total, sizes, labels | antd Pagination |
| `DataTable` | `components/grid/DataGrid.tsx`, `GridPage.tsx` (`GridLoading`, `GridEmpty`) | antd Table props, toolbar, filters, empty, pager, bare | antd Table per page |
| `SortHeaderButton` | `components/grid/SortHeaderButton.tsx` | title, sorted, direction | antd sorter |
| `Pill` | `components/Pill.tsx`, `components/pillTones.ts` | tone, exact colours, icon | status tags |
| `EmptyState`, `SoftIcon` | `components/EmptyState.tsx`, `features/dashboard/Panel.tsx` | icon, title, text, action, inline | `EmptyState` |
| `Avatar`, `EmptyValue` | `components/grid/GridAvatarImage.tsx`, `features/dashboard/SidePanels.tsx` | name, picture, size, colour | — |
| `ErrorBanner` | `features/dashboard/Panel.tsx` (`WidgetError`), `GridPage.tsx` | message, retry, action | `ErrorState`, `StepLoadError` |
| `Callout` | `components/Callout.tsx` | tone, icon | antd Alert |
| `LoadingBlock` | `features/dashboard/Panel.tsx` (`WidgetLoading`) | rows, padding | skeletons per page |
| `DialogFrame` | `components/DialogFrame.tsx` | title, subtitle, badge, primary/secondary, close, footer note | `App.useApp().modal` |
| `KpiCard` | `features/dashboard/KpiCards.tsx` (`KpiCard`) | title, value, full value, description, icon, tone, link, click, loading, failed, delta, actions, children | dashboard KPI cards |
| `KpiGrid` | `features/dashboard/KpiCards.tsx`, `dashboardFormat.ts` (`kpiColumns`) | columns | — |
| `Panel`, `PanelBody`, `PanelNote`, `PanelFooterLink` | `features/dashboard/Panel.tsx`, `SidePanels.tsx` | title, help, extra, title outside, footer | dashboard sections |
| `WelcomePanel` | `features/dashboard/Highlights.tsx` (`Welcome`) | icon, title, text, actions, steps | — |
| `DashboardSkeleton` | `features/dashboard/DashboardLoading.tsx` | title, KPI titles, filters, panels | — |

Differences from the Admin, kept on purpose:
- The Admin's i18n keys, data hooks, permissions and URLs stay in the Admin; here they are props.
- The Sidebar rail shows tooltips, not the Admin's flyout menus, and has no pinning.
- DataTable has no saved layouts, column drag or phone card view yet.
