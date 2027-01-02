import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { getFocusable, trapTabKey } from "../lib/focusTrap.ts";

/**
 * Accessible dialog, taken from OrgMe `client/src/core/components/Modal.tsx`
 * (ADR-0026 decision 3). The behaviour is the same: the panel carries
 * role="dialog" and aria-modal, Escape closes unless a nested control used the
 * key, a backdrop click closes only when press and release both land on the
 * backdrop, focus moves in on open and back to the opener on close, and Tab
 * wraps inside the panel.
 *
 * The change against OrgMe: the package supplies the look (ui-modal-overlay,
 * ui-modal). A caller can add a class with panelClassName.
 */

export interface ModalProps {
  onClose: () => void;
  children: ReactNode;
  /** id of the rendered title, for aria-labelledby. Preferred. */
  labelledBy?: string;
  /** Accessible name when there is no visible title. */
  label?: string;
  panelClassName?: string;
  /** Render the panel as a <form>. */
  as?: "div" | "form";
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  /** Stop the page behind the dialog from scrolling. */
  lockScroll?: boolean;
}

export function Modal({
  onClose,
  children,
  labelledBy,
  label,
  panelClassName,
  as = "div",
  onSubmit,
  lockScroll = false,
}: ModalProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const pressOnBackdrop = useRef(false);

  const setPanel = useCallback((el: HTMLElement | null) => {
    panelRef.current = el;
  }, []);

  // A layout effect, because React runs the cleanup of a plain effect only some
  // time after the dialog left the page. Until then no element has the focus.
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    if (panel) (getFocusable(panel)[0] ?? panel).focus();
    return () => opener?.focus?.();
  }, []);

  useEffect(() => {
    function onKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.stopPropagation();
        onClose();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!lockScroll) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [lockScroll]);

  function onOverlayMouseDown(e: MouseEvent) {
    pressOnBackdrop.current = e.target === e.currentTarget;
  }

  function onOverlayMouseUp(e: MouseEvent) {
    if (e.target === e.currentTarget && pressOnBackdrop.current) onClose();
    pressOnBackdrop.current = false;
  }

  function onPanelKeyDown(e: KeyboardEvent) {
    trapTabKey(e, panelRef.current);
  }

  const panelProps = {
    ref: setPanel as React.Ref<HTMLDivElement> & React.Ref<HTMLFormElement>,
    className: `ui-modal ${panelClassName ?? ""}`.trim(),
    role: "dialog",
    "aria-modal": true,
    "aria-labelledby": labelledBy,
    "aria-label": labelledBy ? undefined : label,
    tabIndex: -1,
    onKeyDown: onPanelKeyDown,
  } as const;

  return (
    <div className="ui-modal-overlay" onMouseDown={onOverlayMouseDown} onMouseUp={onOverlayMouseUp}>
      {as === "form" ? (
        <form {...panelProps} onSubmit={onSubmit}>
          {children}
        </form>
      ) : (
        <div {...panelProps}>{children}</div>
      )}
    </div>
  );
}
