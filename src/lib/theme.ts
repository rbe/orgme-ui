/**
 * Theme choice (ADR-0026 decision 5). "system" follows the operating system.
 * "light" and "dark" are the manual switch and win over the operating system.
 *
 * The choice is stored in localStorage under THEME_STORAGE_KEY. A browser that
 * refuses storage still gets the choice for the open page.
 */

export type ThemeChoice = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "ui-theme";

const CHOICES: readonly ThemeChoice[] = ["system", "light", "dark"];

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return CHOICES.includes(value as ThemeChoice);
}

/** Sets data-theme on the root element, or removes it for "system". */
export function applyTheme(choice: ThemeChoice, root = document.documentElement): void {
  if (choice === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", choice);
}

export function readStoredTheme(): ThemeChoice {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeChoice(stored) ? stored : "system";
  } catch {
    // Storage is blocked (private window, policy): the default applies.
    return "system";
  }
}

export function storeTheme(choice: ThemeChoice): void {
  try {
    if (choice === "system") window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Storage is blocked: the choice holds for this page only.
  }
}
