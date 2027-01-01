import { useRef } from "react";
import type { Autosave } from "../lib/useAutosave.ts";
import { useLeaveGuard } from "../lib/useLeaveGuard.ts";
import { Btn } from "./basics.tsx";

/*
 * What a form without a save button shows (docs/adr/ADR-2027-01-01-k7d.md).
 */

export interface SaveLabels {
  saving: string;
  /** The change goes out when the person leaves the field. */
  typing: string;
  saved: string;
  /** The form is not valid, and the form gives no reason of its own. */
  invalid: string;
  failed: string;
  retry: string;
  undo: string;
  done: string;
  discard: string;
  /** The question before a link leaves a change that cannot be stored. */
  leave: string;
}

export const SAVE_LABELS: Record<"de" | "en", SaveLabels> = {
  de: {
    saving: "Wird gespeichert …",
    typing: "Wird gespeichert, sobald du das Feld verlässt.",
    saved: "Gespeichert.",
    invalid: "Noch nicht gespeichert: Ein Feld fehlt oder passt nicht.",
    failed: "Nicht gespeichert.",
    retry: "Noch einmal speichern",
    undo: "Änderungen verwerfen",
    done: "Fertig",
    discard: "Ohne Speichern schließen",
    leave: "Eine Änderung ist noch nicht gespeichert. Die Seite trotzdem verlassen?",
  },
  en: {
    saving: "Saving …",
    typing: "Saves when you leave the field.",
    saved: "Saved.",
    invalid: "Not saved yet: a field is missing or does not fit.",
    failed: "Not saved.",
    retry: "Try to save again",
    undo: "Discard the changes",
    done: "Done",
    discard: "Close without saving",
    leave: "A change is not saved yet. Leave the page anyway?",
  },
};

export interface SaveStateProps {
  save: Autosave;
  /** Texts of the component. A German UI passes `SAVE_LABELS.de`. */
  labels?: SaveLabels;
  /** Why the form is not valid. */
  invalid?: string;
  /** Says what went wrong, in the language of the page. */
  problemText?: (error: unknown) => string;
  /** Shows what is stored again. For a form that does not close. */
  onUndo?: () => void;
}

/** Says whether the form is stored, and offers another try after a failed write. */
export function SaveState({
  save,
  labels = SAVE_LABELS.en,
  invalid = labels.invalid,
  problemText,
  onUndo,
}: SaveStateProps) {
  useLeaveGuard(save.stuck, labels.leave);
  const { saving, typing, saved } = labels;
  const states = { idle: "", failed: "", saving, typing, saved, invalid };
  const line = useRef<HTMLDivElement>(null);

  /** The buttons go when the problem goes, and the focus on one of them would get lost. */
  function keepFocus() {
    const active = document.activeElement;
    if (active === document.body || line.current?.contains(active)) line.current?.focus();
  }
  async function retry() {
    if (await save.flush()) keepFocus();
  }
  function undo() {
    onUndo?.();
    keepFocus();
  }

  return (
    <div className="ui-save" ref={line} tabIndex={-1}>
      <span role="status" className="ui-sub">
        {states[save.phase]}
      </span>
      {save.phase === "failed" && (
        <>
          <span role="alert" className="ui-save-problem">
            {problemText?.(save.error) ?? labels.failed}
          </span>
          <Btn variant="secondary" size="sm" onClick={() => void retry()}>
            {labels.retry}
          </Btn>
        </>
      )}
      {save.stuck && onUndo && (
        <Btn variant="secondary" size="sm" onClick={undo}>
          {labels.undo}
        </Btn>
      )}
    </div>
  );
}

export interface DoneButtonsProps {
  save: Autosave;
  onDone: () => void;
  labels?: SaveLabels;
  size?: "sm" | "md";
  /** „Done“ submits the form around it. The form then calls `leaveWhenStored`. */
  submit?: boolean;
}

/** Closes the form when everything is stored. When something cannot be stored, the person can close without it. */
export function DoneButtons({
  save,
  onDone,
  labels = SAVE_LABELS.en,
  size,
  submit = false,
}: DoneButtonsProps) {
  function closeWithout() {
    save.discard();
    onDone();
  }
  return (
    <>
      {save.stuck && (
        <Btn variant="secondary" size={size} onClick={closeWithout}>
          {labels.discard}
        </Btn>
      )}
      <Btn
        size={size}
        type={submit ? "submit" : "button"}
        onClick={submit ? undefined : () => void leaveWhenStored(save, onDone)}
      >
        {labels.done}
      </Btn>
    </>
  );
}

/** Runs `onDone` when everything in the form is stored. */
export async function leaveWhenStored(save: Autosave, onDone: () => void): Promise<void> {
  if (await save.flush()) onDone();
}
