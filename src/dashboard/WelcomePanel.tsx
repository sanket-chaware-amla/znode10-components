import { useId, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { SoftIcon } from "../data-display/EmptyState";

export interface WelcomeStep {
  title: ReactNode;
  text?: ReactNode;
}

export interface WelcomePanelProps {
  icon?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  /** The first steps as buttons (a primary and a secondary). */
  actions?: ReactNode;
  /** Numbered next steps in tiles. */
  steps?: WelcomeStep[];
  className?: string;
}

/** A positive start when there is nothing yet (the Admin's first-run Dashboard): an icon, a title, a line, the first actions and numbered steps. */
export function WelcomePanel({ icon, title, text, actions, steps, className }: WelcomePanelProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cx("znc-panel", "znc-welcome", className)}>
      {icon && (
        <SoftIcon size={56} iconSize={26}>
          {icon}
        </SoftIcon>
      )}
      <h2 id={id} className="znc-welcome-title">
        {title}
      </h2>
      {text && <p className="znc-welcome-text">{text}</p>}
      {actions && <div className="znc-welcome-actions">{actions}</div>}
      {steps && steps.length > 0 && (
        <ol className="znc-welcome-steps">
          {steps.map((step, i) => (
            <li key={i} className="znc-welcome-step">
              <span aria-hidden="true" className="znc-welcome-step-n">
                {i + 1}
              </span>
              <strong>{step.title}</strong>
              {step.text && <span className="znc-welcome-step-text">{step.text}</span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
