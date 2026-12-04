import type { MouseEvent, ReactNode } from "react";

/** What a component hands to `renderLink` so an app can use its router's Link (React Router, Next.js) instead of a plain anchor. */
export interface LinkRenderProps {
  href: string;
  className?: string;
  children: ReactNode;
  "aria-current"?: "page";
  "aria-label"?: string;
  title?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export type RenderLink = (props: LinkRenderProps) => ReactNode;

/** The default: a plain anchor. */
export const defaultRenderLink: RenderLink = ({ children, ...props }) => <a {...props}>{children}</a>;
