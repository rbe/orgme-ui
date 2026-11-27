import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { getFocusable, trapTabKey } from "../lib/focusTrap.ts";

/** The phone breakpoint of components.css. */
export const PHONE_QUERY = "(max-width: 700px)";

export interface ShellLabels {
  openMenu: string;
  closeMenu: string;
  navigation: string;
}

const ENGLISH: ShellLabels = {
  openMenu: "Open menu",
  closeMenu: "Close menu",
  navigation: "Navigation",
};

export interface ShellProps {
  /** The content of the bar, normally a Sidebar. */
  sidebar: (closeDrawer: () => void) => ReactNode;
  /** Title in the top bar, shown at phone width only. */
  title?: ReactNode;
  labels?: ShellLabels;
  children: ReactNode;
}

function usePhoneWidth(onLeavePhone: () => void): boolean {
  const [phone, setPhone] = useState(
    () => typeof window.matchMedia === "function" && window.matchMedia(PHONE_QUERY).matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(PHONE_QUERY);
    const onChange = () => {
      setPhone(query.matches);
      if (!query.matches) onLeavePhone();
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [onLeavePhone]);
  return phone;
}

/**
 * Page frame: the navigation bar on the left and one reading column. At phone
 * width the bar is a drawer behind a menu button. A closed drawer is inert,
 * an open drawer keeps the focus inside, and Escape closes it.
 */
export function Shell({ sidebar, title, labels = ENGLISH, children }: ShellProps) {
  const [open, setOpen] = useState(false);
  const closeQuietly = useCallback(() => setOpen(false), []);
  const phone = usePhoneWidth(closeQuietly);
  const barId = useId();
  const barRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLButtonElement | null>(null);
  const drawerOpen = phone && open;

  const wasOpen = useRef(false);

  // Focus goes into the drawer when it opens, and back to the menu button
  // when it closes.
  useEffect(() => {
    if (drawerOpen && barRef.current) {
      const bar = barRef.current;
      (getFocusable(bar)[0] ?? bar).focus();
    } else if (wasOpen.current) {
      menuRef.current?.focus();
    }
    wasOpen.current = drawerOpen;
  }, [drawerOpen]);

  const close = closeQuietly;

  function onBarKeyDown(e: KeyboardEvent) {
    if (!drawerOpen) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
      return;
    }
    trapTabKey(e, barRef.current);
  }

  return (
    <div className="ui-shell">
      <header className="ui-topbar">
        <button
          ref={menuRef}
          type="button"
          className="ui-btn ui-btn--secondary"
          aria-expanded={drawerOpen}
          aria-controls={barId}
          onClick={() => setOpen(true)}
        >
          {labels.openMenu}
        </button>
        {title}
      </header>
      <aside
        id={barId}
        ref={barRef}
        aria-label={labels.navigation}
        className={`ui-sidebar${drawerOpen ? " ui-sidebar--open" : ""}`}
        inert={phone && !open ? true : undefined}
        tabIndex={-1}
        onKeyDown={onBarKeyDown}
      >
        {drawerOpen && (
          <button type="button" className="ui-btn ui-btn--secondary" onClick={close}>
            {labels.closeMenu}
          </button>
        )}
        {sidebar(close)}
      </aside>
      <div
        className={`ui-scrim${drawerOpen ? " ui-scrim--open" : ""}`}
        aria-hidden="true"
        onClick={close}
      />
      <main className="ui-main">
        <div className="ui-wrap">{children}</div>
      </main>
    </div>
  );
}
