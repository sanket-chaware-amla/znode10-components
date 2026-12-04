import { useState, type DragEvent, type ReactNode } from "react";
import { ArrowDownOutlined, ArrowUpOutlined, HolderOutlined } from "@ant-design/icons";
import { Button, Tooltip } from "antd";
import { cx } from "../utils/cx";

export interface ReorderItem {
  key: string;
  /** What the arrow buttons name for a screen reader ("Move Home Page up"). */
  name: string;
}

/** The keys with `key` moved before or after `target` (the same list when nothing moves). */
export function moveKey(keys: string[], key: string, target: string, after: boolean): string[] {
  if (key === target) return keys;
  const rest = keys.filter((k) => k !== key);
  const at = rest.indexOf(target);
  if (at < 0) return keys;
  rest.splice(after ? at + 1 : at, 0, key);
  return rest;
}

export interface ReorderListLabels {
  dragHint: string;
  moveUp: (name: string) => string;
  moveDown: (name: string) => string;
}

export const DEFAULT_REORDER_LABELS: ReorderListLabels = {
  dragHint: "Drag to change the order",
  moveUp: (name) => `Move ${name} up`,
  moveDown: (name) => `Move ${name} down`,
};

export interface ReorderListProps {
  /** The list's accessible name. */
  label: string;
  items: ReorderItem[];
  /** The new order of the keys. The list keeps no order of its own: the page owns it. */
  onReorder: (keys: string[]) => void;
  renderRow: (item: ReorderItem, index: number) => ReactNode;
  /** Default true. False: the handle and arrows stay, disabled, with `lockedReason` as their tooltip. */
  canMove?: boolean;
  /** Why the order cannot change ("The current role has no access to this action."). */
  lockedReason?: string;
  /** A save is running: nothing moves. */
  busy?: boolean;
  /** False for a list with no order of its own: rows show without the handle and the arrows. */
  ordered?: boolean;
  labels?: Partial<ReorderListLabels>;
}

/**
 * An ordered list a person reorders by dragging a row's handle or, from the keyboard, with each row's up and down buttons (the Admin's
 * menus and media groups). A line shows where a dragged row will land.
 */
export function ReorderList({ label, items, onReorder, renderRow, canMove = true, lockedReason, busy, ordered = true, labels }: ReorderListProps) {
  const l = { ...DEFAULT_REORDER_LABELS, ...labels };
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [over, setOver] = useState<{ key: string; after: boolean } | null>(null);
  const keys = items.map((i) => i.key);
  const locked = !canMove || !!busy;
  const reason = !canMove ? (lockedReason ?? null) : null;

  const below = (event: DragEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return event.clientY > box.top + box.height / 2;
  };
  const dragOver = (item: ReorderItem) => (event: DragEvent<HTMLElement>) => {
    if (!dragKey) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setOver(item.key === dragKey ? null : { key: item.key, after: below(event) });
  };
  const dropOn = (item: ReorderItem) => (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    if (dragKey && dragKey !== item.key) onReorder(moveKey(keys, dragKey, item.key, below(event)));
    setDragKey(null);
    setOver(null);
  };
  const step = (key: string, delta: number) => {
    const at = keys.indexOf(key);
    const to = at + delta;
    if (at < 0 || to < 0 || to >= keys.length) return;
    const next = keys.slice();
    next.splice(at, 1);
    next.splice(to, 0, key);
    onReorder(next);
  };

  const arrow = (item: ReorderItem, delta: number, icon: ReactNode, name: string, edge: boolean) => (
    <Tooltip title={reason ?? name}>
      <span className="znc-reorder-arrow-wrap">
        <Button type="text" icon={icon} className={cx("znc-reorder-arrow", reason && "znc-reorder-arrow--locked")} disabled={locked || edge} aria-label={name} onClick={() => step(item.key, delta)} />
      </span>
    </Tooltip>
  );

  return (
    <div role="list" aria-label={label} className="znc-reorder">
      {items.map((item, index) => {
        const line = over?.key === item.key ? (over.after ? "after" : "before") : null;
        return (
          <div key={item.key} role="listitem" className={cx("znc-reorder-row", dragKey === item.key && "znc-reorder-row--dragging")} onDragOver={dragOver(item)} onDrop={dropOn(item)}>
            {line && <div aria-hidden className={cx("znc-reorder-line", `znc-reorder-line--${line}`)} />}
            <div className="znc-reorder-inner">
              {ordered && (
                <Tooltip title={reason ?? l.dragHint}>
                  <span
                    aria-hidden
                    draggable={!locked}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", item.key);
                      setDragKey(item.key);
                    }}
                    onDragEnd={() => {
                      setDragKey(null);
                      setOver(null);
                    }}
                    className={cx("znc-reorder-handle", locked && "znc-reorder-handle--locked")}
                  >
                    <HolderOutlined />
                  </span>
                </Tooltip>
              )}
              <div className="znc-reorder-content">{renderRow(item, index)}</div>
              {ordered && arrow(item, -1, <ArrowUpOutlined aria-hidden />, l.moveUp(item.name), index === 0)}
              {ordered && arrow(item, 1, <ArrowDownOutlined aria-hidden />, l.moveDown(item.name), index === items.length - 1)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
