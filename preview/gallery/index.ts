import { formsGroup } from "./forms";
import { dataDisplayGroup } from "./data-display";
import { dashboardGroup } from "./dashboard";
import { feedbackGroup } from "./feedback";
import { layoutGroup, navigationGroup, examplesGroup } from "./layout";
import type { DemoGroup } from "./Variant";

/** The sidebar's sections, in order. */
export const groups: DemoGroup[] = [formsGroup, dataDisplayGroup, dashboardGroup, feedbackGroup, layoutGroup, navigationGroup, examplesGroup];
