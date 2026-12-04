import type { MouseEvent, ReactNode, Ref } from "react";
import { PHONE_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import { defaultRenderLink, type RenderLink } from "../navigation/link";

export interface AddPageHeaderProps {
  /** The element `useCondensedHeader` watches. */
  headerRef: Ref<HTMLElement>;
  /** From `useCondensedHeader(headerRef)`. */
  condensed: boolean;
  /** The breadcrumb parent ("Stores"): a link to the list. */
  parentLabel: string;
  parentHref: string;
  /** The page itself ("Add New Store"), the last breadcrumb step. */
  currentLabel: string;
  /** Guard the link (unsaved changes): call `preventDefault` to stay. */
  onParentClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** The page's buttons (SaveActions, Cancel). */
  actions: ReactNode;
  /** Page-only controls before the actions (a LocaleControl); hidden once the row is condensed. */
  extras?: ReactNode;
  /** Shown beside the breadcrumb in the condensed row only ("3 required left"). */
  pill?: ReactNode;
  renderLink?: RenderLink;
}

/**
 * The title row of an Add or Manage page (the Admin's design): the breadcrumb and the actions. Once the page scrolls, one sticky 40 px row takes
 * over with the breadcrumb, an optional pill and the same actions; its wrapper has no height, so it never moves the page. On a phone the actions
 * sit in a bar fixed to the bottom of the screen. Render it as a direct child of the page's column.
 */
export function AddPageHeader({ headerRef, condensed, parentLabel, parentHref, currentLabel, onParentClick, actions, extras, pill, renderLink = defaultRenderLink }: AddPageHeaderProps) {
  const phone = useMediaQuery(PHONE_QUERY);
  return (
    <>
      <div className="znc-add-sticky">
        {condensed && !phone && (
          <div className="znc-add-condensed">
            <span className="znc-add-condensed-path" title={`${parentLabel} › ${currentLabel}`}>
              {parentLabel} › <strong>{currentLabel}</strong>
            </span>
            {pill && <span className="znc-add-condensed-pill">{pill}</span>}
            <span className="znc-grow" />
            {actions}
          </div>
        )}
      </div>
      <header ref={headerRef} className="znc-add-header">
        <div className="znc-add-header-row">
          <nav aria-label={parentLabel} className="znc-crumbs">
            {renderLink({ href: parentHref, onClick: onParentClick, className: "znc-crumbs-link", children: parentLabel })}
            {" › "}
            <span aria-current="page" className="znc-crumbs-current">
              {currentLabel}
            </span>
          </nav>
          {extras && <div className="znc-add-extras" style={{ visibility: condensed && !phone ? "hidden" : "visible" }}>{extras}</div>}
          {phone ? (
            <div className="znc-add-phone-bar">{actions}</div>
          ) : (
            <div style={{ visibility: condensed ? "hidden" : "visible" }}>{actions}</div>
          )}
        </div>
      </header>
    </>
  );
}
