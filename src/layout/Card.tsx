import { useId, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { Hint } from "../forms/Hint";

export interface CardHeaderProps {
  /** Id of the title (`{id}-h`), which names the card. */
  id: string;
  title: ReactNode;
  /** A status pill or count beside the title. */
  status?: ReactNode;
  /** One line under the title (a hint). */
  description?: ReactNode;
  /** Actions at the right. */
  extra?: ReactNode;
}

/** The header band of a form card (the Admin's CardHeader): a light brand tint, the 18 px title, a status and one line under it. */
export function CardHeader({ id, title, status, description, extra }: CardHeaderProps) {
  return (
    <div className="znc-card-header">
      <h2 id={`${id}-h`} className="znc-card-title">
        {title}
      </h2>
      {status}
      {extra && <div className="znc-card-header-extra">{extra}</div>}
      {description && (
        <Hint as="p" className="znc-card-desc">
          {description}
        </Hint>
      )}
    </div>
  );
}

export interface CardProps {
  title?: ReactNode;
  status?: ReactNode;
  description?: ReactNode;
  extra?: ReactNode;
  /** Padding of the body. Default true (16 px). */
  padded?: boolean;
  className?: string;
  children: ReactNode;
}

/** A white section with the subtle border and 6 px radius; with a title it gets the CardHeader band and is named by it. */
export function Card({ title, status, description, extra, padded = true, className, children }: CardProps) {
  const id = useId().replace(/:/g, "");
  return (
    <section className={cx("znc-card", className)} aria-labelledby={title ? `${id}-h` : undefined}>
      {title && <CardHeader id={id} title={title} status={status} description={description} extra={extra} />}
      <div className={padded ? "znc-card-body" : undefined}>{children}</div>
    </section>
  );
}
