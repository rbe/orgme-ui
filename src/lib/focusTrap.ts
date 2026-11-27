import type { KeyboardEvent as ReactKeyboardEvent } from "react";

/**
 * Focus helpers shared by every element that has to keep keyboard focus inside
 * itself while it is open: the dialog in `components/Modal.tsx` and the
 * phone drawer in `components/Shell.tsx`. Copied from OrgMe
 * `client/src/core/lib/focusTrap.ts` (ADR-0026 decision 3).
 *
 * They live here so both call sites agree on *what counts as focusable* and on
 * the Tab-wrapping rules — a second, drifting copy of the selector list is how
 * "Tab escapes the dialog" bugs get reintroduced.
 */

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/** Focusable descendants of `container`, in DOM order. */
export function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute("hidden") && el.getAttribute("aria-hidden") !== "true",
  );
}

/**
 * Wrap Tab / Shift+Tab inside `container`.
 *
 * Call from the container's own `onKeyDown`. The container is expected to be
 * focusable itself (`tabIndex={-1}`) so focus has somewhere to go when it holds
 * no focusable children. Non-Tab keys are ignored.
 */
export function trapTabKey(e: ReactKeyboardEvent, container: HTMLElement | null): void {
  if (e.key !== "Tab" || !container) return;
  const focusables = getFocusable(container);
  if (focusables.length === 0) {
    e.preventDefault();
    container.focus();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (e.shiftKey) {
    if (active === first || active === container) {
      e.preventDefault();
      last.focus();
    }
  } else if (active === last) {
    e.preventDefault();
    first.focus();
  }
}
