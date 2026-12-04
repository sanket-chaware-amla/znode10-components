import { CloseOutlined } from "@ant-design/icons";
import { defaultRenderLink, type RenderLink } from "../navigation/link";
import { initialsOf } from "../utils/a11y";
import { cx } from "../utils/cx";

/** One pinned record: what the list's first column shows (name and the line under it) and its Manage page. */
export interface PinnedItem {
  key: string;
  name: string;
  sub?: string;
  /** The record's page; without it the card is plain text (no right to manage). */
  href?: string;
}

export interface PinnedStripLabels {
  title: string;
  count: (count: number, max: number) => string;
  /** The region's name: "Pinned Stores". */
  region: (listName: string) => string;
  unpin: (name: string) => string;
}

export const DEFAULT_PINNED_LABELS: PinnedStripLabels = {
  title: "Pinned",
  count: (count, max) => `${count} of ${max}`,
  region: (listName) => `Pinned ${listName}`,
  unpin: (name) => `Unpin ${name}`,
};

export interface PinnedStripProps {
  pins: PinnedItem[];
  /** The list's name, for the region ("Stores"). */
  listName: string;
  onUnpin: (key: string) => void;
  /** The most pins (for the count). Default 5. */
  max?: number;
  /** "strip" (default): a row above the list that scrolls sideways when it must. "list": the cards one under the other (in a popover). */
  variant?: "strip" | "list";
  renderLink?: RenderLink;
  labels?: Partial<PinnedStripLabels>;
}

/**
 * The Pinned strip above a list (the Admin's grids): up to five compact cards with the record's initials, name and line under it. A card links
 * to the record; the × unpins it. Nothing here loads data: the cards show what was known when the record was pinned.
 */
export function PinnedStrip({ pins, listName, onUnpin, max = 5, variant = "strip", renderLink = defaultRenderLink, labels }: PinnedStripProps) {
  const l = { ...DEFAULT_PINNED_LABELS, ...labels };
  if (pins.length === 0) return null;
  const cards = pins.map((pin) => {
    const body = (
      <>
        <span aria-hidden className="znc-pin-tile">
          {initialsOf(pin.name)}
        </span>
        <span className="znc-pin-text">
          <span className={cx("znc-pin-name", pin.href && "znc-pin-name--link")}>{pin.name}</span>
          {pin.sub && <span className="znc-pin-sub">{pin.sub}</span>}
        </span>
      </>
    );
    return (
      <li key={pin.key} className="znc-pin">
        {pin.href ? (
          renderLink({ href: pin.href, title: pin.sub ? `${pin.name} (${pin.sub})` : pin.name, className: "znc-pin-body", children: body })
        ) : (
          <span className="znc-pin-body">{body}</span>
        )}
        <button type="button" aria-label={l.unpin(pin.name)} title={l.unpin(pin.name)} onClick={() => onUnpin(pin.key)} className="znc-pin-unpin">
          <CloseOutlined aria-hidden />
        </button>
      </li>
    );
  });
  if (variant === "list")
    return (
      <ul aria-label={l.region(listName)} className="znc-pins-list">
        {cards}
      </ul>
    );
  return (
    <div role="region" aria-label={l.region(listName)} className="znc-pins">
      <div className="znc-pins-title">
        <span>{l.title}</span> <span className="znc-pins-count">{l.count(pins.length, max)}</span>
      </div>
      {/* It scrolls sideways when the cards do not fit, so it is a focusable, named region for the keyboard. */}
      <ul tabIndex={0} aria-label={l.region(listName)} className="znc-pins-row">
        {cards}
      </ul>
    </div>
  );
}
