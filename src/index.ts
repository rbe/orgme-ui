// The design package of OrgMe and its subsystems (ADR-0026 of rbe/orgme).
// Import "@rbe/orgme-ui/styles.css" once at the entry of the app.

export {
  Card,
  Badge,
  Btn,
  KPI,
  KPIRow,
  PageHead,
  EmptyState,
  ErrorState,
} from "./components/basics.tsx";
export type { BadgeTone, BtnVariant } from "./components/basics.tsx";
export { ChipGroup } from "./components/Chips.tsx";
export type { ChipOption } from "./components/Chips.tsx";
export { Tabs } from "./components/Tabs.tsx";
export type { TabItem } from "./components/Tabs.tsx";
export { ListDetail, ListRow, DetailPanel, DescriptionList } from "./components/ListDetail.tsx";
export type { RowTone } from "./components/ListDetail.tsx";
export { Modal } from "./components/Modal.tsx";
export type { ModalProps } from "./components/Modal.tsx";
export { Shell, PHONE_QUERY } from "./components/Shell.tsx";
export type { ShellProps, ShellLabels } from "./components/Shell.tsx";
export { Sidebar } from "./components/Sidebar.tsx";
export type { NavGroup, NavItem, NavLinkProps, SidebarProps } from "./components/Sidebar.tsx";
export { ThemeSwitch } from "./components/ThemeSwitch.tsx";
export type { ThemeSwitchLabels } from "./components/ThemeSwitch.tsx";
export {
  applyTheme,
  readStoredTheme,
  storeTheme,
  isThemeChoice,
  THEME_STORAGE_KEY,
} from "./lib/theme.ts";
export type { ThemeChoice } from "./lib/theme.ts";
export { getFocusable, trapTabKey } from "./lib/focusTrap.ts";
export { useAutosave, mayLeave } from "./lib/useAutosave.ts";
export type { Autosave, AutosaveOptions } from "./lib/useAutosave.ts";
export { useLeaveGuard } from "./lib/useLeaveGuard.ts";
export { SaveState, DoneButtons, leaveWhenStored, SAVE_LABELS } from "./components/SaveState.tsx";
export type { SaveLabels, SaveStateProps, DoneButtonsProps } from "./components/SaveState.tsx";
