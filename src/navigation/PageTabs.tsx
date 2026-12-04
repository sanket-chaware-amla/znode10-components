import type { ReactNode } from "react";
import { Tabs } from "antd";

export interface PageTab {
  key: string;
  label: ReactNode;
  /** Content shown under the strip when the tab is open (content tabs). Leave out for tabs that each open their own page. */
  children?: ReactNode;
  disabled?: boolean;
}

export interface PageTabsProps {
  /** The strip's accessible name. */
  label: string;
  tabs: PageTab[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}

/**
 * The tab strip of a page or a family of pages (the Admin's PageTabs): the open tab is underlined in the brand colour.
 * With `children` it switches content; without, `onChange` navigates (call your router there).
 */
export function PageTabs({ label, tabs, activeKey, onChange, className }: PageTabsProps) {
  return (
    <nav aria-label={label} className={className}>
      <Tabs
        activeKey={activeKey}
        onChange={(key) => {
          if (key !== activeKey) onChange(key);
        }}
        items={tabs.map((t) => ({ key: t.key, label: t.label, children: t.children, disabled: t.disabled }))}
      />
    </nav>
  );
}
