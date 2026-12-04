import { ExclamationCircleOutlined } from "@ant-design/icons";
import { DialogFrame } from "./DialogFrame";

export interface UnsavedChangesLabels {
  title: string;
  choice: string;
  choiceAdd: string;
  keep: string;
  discardLeave: string;
  saveLeave: string;
  continueCreating: string;
}

export const DEFAULT_UNSAVED_CHANGES_LABELS: UnsavedChangesLabels = {
  title: "Unsaved Changes",
  choice: "This page has changes that are not saved. Save them, discard them, or keep editing.",
  choiceAdd: "This page has changes that are not saved. Discard them, or continue creating.",
  keep: "Keep Editing",
  discardLeave: "Discard & Leave",
  saveLeave: "Save & Leave",
  continueCreating: "Continue Creating",
};

export interface UnsavedChangesDialogProps {
  /** The page being left ("Acme Store", "Add New Store"), shown under the title. */
  pageName?: string;
  /** An Add page: nothing is saved yet, so the choice is Discard & Leave or Continue Creating (no Save & Leave); Esc does not discard. */
  adding?: boolean;
  onKeep: () => void;
  onDiscard: () => void;
  /** Saves, then the page leaves. Leave out to offer no Save & Leave. */
  onSave?: () => void;
  /** The changes are being saved. */
  busy?: boolean;
  /** The line shown when saving failed (the dialog stays open). */
  error?: string;
  zIndex?: number;
  getContainer?: false | (() => HTMLElement);
  labels?: Partial<UnsavedChangesLabels>;
}

/**
 * The one dialog for leaving a page with changes that are not saved (the Admin's Add and Manage pages): Keep Editing stays, Discard & Leave
 * drops the changes, Save & Leave saves them first. Show it from your router's navigation blocker (React Router `useBlocker`, a Next.js
 * route guard) and from `beforeunload`; the package does not block navigation itself.
 */
export function UnsavedChangesDialog({ pageName, adding = false, onKeep, onDiscard, onSave, busy = false, error, zIndex, getContainer, labels }: UnsavedChangesDialogProps) {
  const l = { ...DEFAULT_UNSAVED_CHANGES_LABELS, ...labels };
  const badge = { icon: <ExclamationCircleOutlined />, tone: "brand" as const };
  if (adding)
    return (
      <DialogFrame
        title={l.title}
        subtitle={pageName || undefined}
        badge={badge}
        // Esc must not discard: the only way out is the Discard & Leave button.
        keyboard={false}
        cancelLabel={l.discardLeave}
        onCancel={onDiscard}
        width={520}
        zIndex={zIndex}
        getContainer={getContainer}
        primary={{ label: l.continueCreating, onClick: onKeep, autoFocus: true }}
      >
        <p className="znc-dialog-text">{l.choiceAdd}</p>
      </DialogFrame>
    );
  return (
    <DialogFrame
      title={l.title}
      subtitle={pageName || undefined}
      badge={badge}
      cancelLabel={l.keep}
      onCancel={onKeep}
      width={520}
      zIndex={zIndex}
      getContainer={getContainer}
      secondary={{ label: l.discardLeave, onClick: onDiscard, disabled: busy }}
      primary={onSave ? { label: l.saveLeave, onClick: onSave, loading: busy } : undefined}
    >
      {error ? (
        <div role="alert" className="znc-dialog-error">
          {error}
        </div>
      ) : (
        <p className="znc-dialog-text">{l.choice}</p>
      )}
    </DialogFrame>
  );
}
