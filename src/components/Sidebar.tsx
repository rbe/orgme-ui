import { Fragment, type ReactNode } from "react";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  /** A disabled item shows, but is no link. */
  disabled?: boolean;
}

/**
 * One group of the sidebar. OrgMe shows one group for each subsystem. A
 * subsystem that runs on its own shows only its own group (ADR-0026
 * decision 6).
 */
export interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

export interface SidebarProps {
  brand: ReactNode;
  groups: NavGroup[];
  /** id of the item of the page on screen. */
  currentId?: string;
  /** Content at the bottom of the bar, for example the ThemeSwitch. */
  footer?: ReactNode;
  /**
   * Renders one link. The default is a plain <a>. A router passes its own link
   * component here.
   */
  renderLink?: (item: NavItem, props: NavLinkProps) => ReactNode;
  /** Called after a click on a link, for example to close the phone drawer. */
  onNavigate?: () => void;
}

export interface NavLinkProps {
  className: string;
  "aria-current": "page" | undefined;
  onClick?: () => void;
}

function plainLink(item: NavItem, props: NavLinkProps): ReactNode {
  return (
    <a href={item.href} {...props}>
      {item.label}
    </a>
  );
}

/** The content of the navigation bar. Shell places it. */
export function Sidebar({
  brand,
  groups,
  currentId,
  footer,
  renderLink = plainLink,
  onNavigate,
}: SidebarProps) {
  return (
    <>
      <div className="ui-brand">{brand}</div>
      {groups.map((group) => (
        <nav key={group.id} className="ui-navgroup" aria-label={group.title}>
          <h2>{group.title}</h2>
          {group.items.map((item) =>
            item.disabled ? (
              <span key={item.id} className="ui-nav" aria-disabled="true">
                {item.label}
              </span>
            ) : (
              <Fragment key={item.id}>
                {renderLink(item, {
                  className: "ui-nav",
                  "aria-current": item.id === currentId ? "page" : undefined,
                  onClick: onNavigate,
                })}
              </Fragment>
            ),
          )}
        </nav>
      ))}
      {footer && <div className="ui-sidebar-foot">{footer}</div>}
    </>
  );
}
