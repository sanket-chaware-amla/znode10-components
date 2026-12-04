import { useMemo, useState, type ReactNode } from "react";
import { CloseOutlined, DownOutlined, SearchOutlined } from "@ant-design/icons";
import { Tooltip } from "antd";
import { cx } from "../utils/cx";
import { defaultRenderLink, type RenderLink } from "./link";

export interface NavItem {
  key: string;
  label: string;
  href: string;
}

export interface NavGroup {
  key: string;
  label: string;
  icon?: ReactNode;
  /** A group without children is a link itself. */
  href?: string;
  children?: NavItem[];
}

export interface NavSection {
  key: string;
  /** Small uppercase heading over the section (e.g. "Pinned"). */
  heading?: string;
  groups: NavGroup[];
}

export interface SidebarProps {
  /** The menu, in sections; one section without a heading is a plain menu. */
  sections: NavSection[];
  /** The key of the current page (an item or a group link). */
  activeKey?: string;
  /** The icon rail (72 px): group icons only, names in tooltips. */
  collapsed?: boolean;
  /** Groups open at the start; the group holding the current page always starts open. */
  defaultOpenKeys?: string[];
  /** Shows the "Filter menu" box above the list. */
  filter?: { placeholder: string; clearLabel?: string };
  /** Text for an empty filter result. */
  noMatchText?: string;
  /** The menu's accessible name. Default "Main menu". */
  label?: string;
  /** Slots above and below the list (a logo, a collapse button, a footer). */
  header?: ReactNode;
  footer?: ReactNode;
  /** Use your router's Link. Default: a plain anchor. */
  renderLink?: RenderLink;
  className?: string;
}

/**
 * The dark left menu of the Admin shell: groups that open to their pages, an accent bar on the current page, a dot on a closed group that
 * holds it, an optional filter box, and a 72 px icon rail. Colours follow the theme (`--znc-nav-*`). Data comes in as props.
 */
export function Sidebar({
  sections,
  activeKey,
  collapsed = false,
  defaultOpenKeys = [],
  filter,
  noMatchText = "No menu items match.",
  label = "Main menu",
  header,
  footer,
  renderLink = defaultRenderLink,
  className,
}: SidebarProps) {
  const holder = useMemo(
    () => sections.flatMap((s) => s.groups).find((g) => g.children?.some((i) => i.key === activeKey))?.key,
    [sections, activeKey],
  );
  const [open, setOpen] = useState<Set<string>>(() => new Set([...defaultOpenKeys, ...(holder ? [holder] : [])]));
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const visible = useMemo(() => {
    if (!q) return sections;
    return sections
      .map((s) => ({
        ...s,
        groups: s.groups
          .map((g) =>
            g.label.toLowerCase().includes(q)
              ? g
              : { ...g, children: g.children?.filter((i) => i.label.toLowerCase().includes(q)) },
          )
          .filter((g) => g.label.toLowerCase().includes(q) || (g.children?.length ?? 0) > 0),
      }))
      .filter((s) => s.groups.length > 0);
  }, [sections, q]);

  if (collapsed) {
    return (
      <nav aria-label={label} className={cx("znc-nav", "znc-nav--rail", className)}>
        {header}
        <ul className="znc-rail-list">
          {sections.flatMap((s) => s.groups).map((g) => {
            const href = g.href ?? g.children?.[0]?.href;
            const active = g.key === activeKey || g.key === holder;
            return (
              <li key={g.key}>
                <Tooltip title={g.label} placement="right">
                  {href
                    ? renderLink({
                        href,
                        className: cx("znc-rail-btn", active && "znc-active"),
                        "aria-label": g.label,
                        "aria-current": active ? "page" : undefined,
                        children: <span aria-hidden>{g.icon ?? g.label.charAt(0)}</span>,
                      })
                    : null}
                </Tooltip>
              </li>
            );
          })}
        </ul>
        {footer}
      </nav>
    );
  }

  return (
    <nav aria-label={label} className={cx("znc-nav", className)}>
      {header}
      {filter && (
        <div className="znc-nav-filter">
          <SearchOutlined aria-hidden />
          <input
            type="search"
            value={query}
            placeholder={filter.placeholder}
            aria-label={filter.placeholder}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" className="znc-nav-clear" aria-label={filter.clearLabel ?? "Clear"} onClick={() => setQuery("")}>
              <CloseOutlined aria-hidden />
            </button>
          )}
        </div>
      )}
      <div className="znc-nav-scroll">
        {visible.length === 0 && <p className="znc-nav-empty">{noMatchText}</p>}
        {visible.map((section) => (
          <div key={section.key} className="znc-nav-section">
            {section.heading && <h2 className="znc-nav-heading">{section.heading}</h2>}
            <ul className="znc-nav-list">
              {section.groups.map((g) => {
                if (!g.children?.length) {
                  const active = g.key === activeKey;
                  return (
                    <li key={g.key}>
                      {renderLink({
                        href: g.href ?? "#",
                        className: cx("znc-nav-group", active && "znc-active"),
                        "aria-current": active ? "page" : undefined,
                        children: (
                          <>
                            {g.icon && <span className="znc-nav-icon" aria-hidden>{g.icon}</span>}
                            <span className="znc-grow">{g.label}</span>
                          </>
                        ),
                      })}
                    </li>
                  );
                }
                const isOpen = !!q || open.has(g.key);
                const listId = `znc-nav-${g.key}`;
                return (
                  <li key={g.key}>
                    <button
                      type="button"
                      className={cx("znc-nav-group", g.key === holder && "znc-in-group")}
                      aria-expanded={isOpen}
                      aria-controls={listId}
                      onClick={() => toggle(g.key)}
                    >
                      {g.icon && <span className="znc-nav-icon" aria-hidden>{g.icon}</span>}
                      <span className="znc-grow">{g.label}</span>
                      {!isOpen && g.key === holder && <span className="znc-nav-here" aria-hidden />}
                      <DownOutlined aria-hidden className={cx("znc-nav-chevron", isOpen && "znc-open")} />
                    </button>
                    {isOpen && (
                      <ul id={listId} className="znc-nav-list znc-nav-children">
                        {g.children.map((item) => {
                          const active = item.key === activeKey;
                          return (
                            <li key={item.key} className={cx("znc-nav-item", active && "znc-active")}>
                              {renderLink({ href: item.href, "aria-current": active ? "page" : undefined, children: item.label })}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {footer}
    </nav>
  );
}
