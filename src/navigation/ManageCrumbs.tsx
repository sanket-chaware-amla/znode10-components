import type { MouseEvent } from "react";
import { defaultRenderLink, type RenderLink } from "./link";

export interface ManageCrumbsProps {
  /** The list the record belongs to ("Stores"): a link back. */
  listLabel: string;
  listHref: string;
  /** The record ("Acme Store"): the current step. */
  recordName: string;
  /** Guard the link (unsaved changes): call `preventDefault` to stay. */
  onListClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** The nav's accessible name. Default "Breadcrumb". */
  label?: string;
  renderLink?: RenderLink;
}

/** The breadcrumb of a Manage or Add page: the list as a link, then the record as the current step ("Stores › Acme Store"). */
export function ManageCrumbs({ listLabel, listHref, recordName, onListClick, label = "Breadcrumb", renderLink = defaultRenderLink }: ManageCrumbsProps) {
  return (
    <nav aria-label={label} className="znc-crumbs">
      {renderLink({ href: listHref, onClick: onListClick, className: "znc-crumbs-link", children: listLabel })}
      <span aria-hidden> › </span>
      <span aria-current="page" className="znc-crumbs-current">
        {recordName}
      </span>
    </nav>
  );
}
