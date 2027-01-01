import { useEffect } from "react";

/** The link of this app that a click opens in the same window. */
function openedLink(event: MouseEvent): HTMLAnchorElement | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return null;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement) || link.origin !== location.origin) return null;
  return link.target === "_blank" || link.hasAttribute("download") ? null : link;
}

/**
 * Asks before a link of the app leaves a form with a change that cannot be stored. The browser itself asks only
 * before it loads another page, and a shell changes its pages without that.
 */
export function useLeaveGuard(isStuck: boolean, question: string) {
  useEffect(() => {
    if (!isStuck) return;
    function ask(event: MouseEvent) {
      if (!openedLink(event) || confirm(question)) return;
      event.preventDefault();
      event.stopPropagation();
    }
    document.addEventListener("click", ask, true);
    return () => document.removeEventListener("click", ask, true);
  }, [isStuck, question]);
}
