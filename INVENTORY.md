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
| `FilterBuilder`, `applyFilters` | `components/grid/FilterBuilder.tsx`, `gridModel.ts` | fields (text, choice, number, date), conditions, applied, suggestions, date rows, max length, labels | filters per page |
| `DateRangeFilter` | `components/grid/DateRangeFilter.tsx`, `dateRange.ts` | label, value, presets, bounds, format, labels | — |
| `DateRangeInputs` | `components/grid/DateRangeInputs.tsx` | label, value, bounds (min, max, longest span), format, labels | — |
| `DateRangesPanel` | `components/grid/DateRangesPanel.tsx` | date fields (looking back or ahead), draft, problems, compact, format, labels | — |
| `MultiPicker` | `features/dashboard/MultiPicker.tsx` | nodes (tree), selected, cap, server search, paging, lazy children, groups, labels | dashboard store and account filters |
| `ColorField`, `tidyColor` | `features/commerceSettingsCreate/OrderStatusCreatePage.tsx` (`ColourField`) | value, presets, contrast pair and minimum, labels | — |
| `LookupSelect` | `components/LookupSelect.tsx` (`LookupSelect`, `LookupField`) | load (q, page, size), one or many, known labels, All entry, hint, page size, delay, labels | antd Select per page |
| `RecordSelect` | Commerce Portal Dashboard Store and Account filters (new) | load (q, page, size), rows with initials, description, tag and children, prefix label, All entry, search placeholder, footer hint, page size, delay, cacheKey, popup width | antd Select per page, shares LookupSelect's paging |
| `ChoiceTiles` | `components/choiceTiles/ChoiceTiles.tsx` | options (label, description, icon, disabled), tile width | — |
| `SchedulePicker`, `ScheduleSummary` | `components/schedulePicker/SchedulePicker.tsx` | role, value and other end, value format, display format, disabled days, labels | antd DatePicker |
| `LocaleControl` | `components/addPage/LocaleControl.tsx` | options and change, or read-only name, count and note | — |
| `ReorderList`, `moveKey` | `components/reorder/ReorderList.tsx` | items, row render, can move, locked reason, busy, ordered, labels | — |
| `GridCards` | `components/grid/GridCards.tsx` | rows, primary, fields, actions, selection, open, sort, columns, empty, labels | — |
| `PinnedStrip` | `components/grid/PinnedStrip.tsx` | pins, list name, max, strip or list, router links, labels | — |
| `RefreshControl`, `RefreshProgress`, `useRefreshCycle` | `components/refresh/RefreshControl.tsx`, `useRefreshCycle.ts` | phase, updated text, words | — |
| `UnsavedChangesDialog` | `components/leave/UnsavedChangesDialog.tsx` | page name, adding, keep, discard, save, busy, error, labels | own leave guard |
| `SaveActions` | `components/manage/SaveActions.tsx` | busy, disabled and reason, extra menu items, labels | page buttons |
| `ManageCrumbs` | `components/manage/ManageCrumbs.tsx` | list label and link, record, click guard, router links | breadcrumbs per page |
| `AddPageHeader`, `useCondensedHeader` | `components/addPage/AddPageHeader.tsx`, `components/useCondensedHeader.ts` | breadcrumb, actions, extras, pill, condensed row, router links | page headers per page |

Differences from the Admin, kept on purpose:
- The Admin's i18n keys, data hooks, permissions and URLs stay in the Admin; here they are props.
- The Sidebar rail shows tooltips, not the Admin's flyout menus, and has no pinning.
- DataTable has no saved layouts or column drag yet; for phones render `GridCards` in its place.
- The Admin reads date formats from Global Settings; here they are a `format` prop (default `DD-MMM-YYYY`).
- `LookupSelect` pages with its own state, not TanStack Query, so it adds no dependency.
- `UnsavedChangesDialog` is only the dialog: blocking navigation stays with each app's router.
