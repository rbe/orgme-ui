import { useEffect, useState } from "react";
import { applyTheme, readStoredTheme, storeTheme, type ThemeChoice } from "../lib/theme.ts";

export interface ThemeSwitchLabels {
  group: string;
  system: string;
  light: string;
  dark: string;
}

const ENGLISH: ThemeSwitchLabels = {
  group: "Theme",
  system: "System",
  light: "Light",
  dark: "Dark",
};

interface ThemeSwitchProps {
  /** Texts of the switch. A German UI passes German texts. */
  labels?: ThemeSwitchLabels;
}

/** Three buttons: follow the system, light, dark (ADR-0026 decision 5). */
export function ThemeSwitch({ labels = ENGLISH }: ThemeSwitchProps) {
  const [choice, setChoice] = useState<ThemeChoice>(readStoredTheme);

  useEffect(() => {
    applyTheme(choice);
  }, [choice]);

  function choose(next: ThemeChoice) {
    storeTheme(next);
    setChoice(next);
  }

  const options: ThemeChoice[] = ["system", "light", "dark"];
  return (
    <div className="ui-theme-switch" role="group" aria-label={labels.group}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={choice === option}
          onClick={() => choose(option)}
        >
          {labels[option]}
        </button>
      ))}
    </div>
  );
}
