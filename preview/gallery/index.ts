import { formsGroup } from "./forms";
import { filtersGroup } from "./filters";
import { dataDisplayGroup } from "./data-display";
import { dashboardGroup } from "./dashboard";
import { feedbackGroup } from "./feedback";
import { layoutGroup, navigationGroup, examplesGroup } from "./layout";
import { moreDataDisplayDemos, moreFeedbackDemos, moreFormDemos, moreLayoutDemos, moreNavigationDemos } from "./extras";
import type { Demo, DemoGroup } from "./Variant";

const withMore = (group: DemoGroup, more: Demo[]): DemoGroup => ({ ...group, demos: [...group.demos, ...more] });

/** The sidebar sections, in order. */
export const groups: DemoGroup[] = [
  withMore(formsGroup, moreFormDemos),
  filtersGroup,
  withMore(dataDisplayGroup, moreDataDisplayDemos),
  dashboardGroup,
  withMore(feedbackGroup, moreFeedbackDemos),
  withMore(layoutGroup, moreLayoutDemos),
  withMore(navigationGroup, moreNavigationDemos),
  examplesGroup,
];
