import type { CSSProperties, ReactNode } from "react";

/*
 * The basic components that ADR-0026 decision 3 keeps from OrgMe: Card,
 * Badge, Btn, KPI. They keep the OrgMe names and get the look of the mock:
 * Card is the "panel" of the mock, Badge is its "pill", KPI is one of its
 * key numbers.
 */

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Renders a <section> with this heading, in the style of the mock. */
  title?: ReactNode;
}

export const Card = ({ children, className = "", style, title }: CardProps) =>
  title === undefined ? (
    <div className={`ui-card ${className}`.trim()} style={style}>
      {children}
    </div>
  ) : (
    <section className={`ui-card ${className}`.trim()} style={style}>
      <h2 className="ui-section-title">{title}</h2>
      {children}
    </section>
  );

export type BadgeTone = "neutral" | "accent" | "ok" | "warn" | "bad" | "outline-bad";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  title?: string;
}

/** A short state or label. Each tone reads at 4.5:1 or more on its tint. */
export const Badge = ({ children, tone = "neutral", title }: BadgeProps) => (
  <span className={tone === "neutral" ? "ui-badge" : `ui-badge ui-badge--${tone}`} title={title}>
    {children}
  </span>
);

export type BtnVariant = "primary" | "secondary" | "ghost";

interface BtnProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: BtnVariant;
  size?: "sm" | "md";
  type?: "button" | "submit";
  className?: string;
  title?: string;
  /**
   * Renders the real disabled attribute, so that the control also leaves the
   * tab order (lesson from OrgMe).
   */
  disabled?: boolean;
  "aria-label"?: string;
}

export const Btn = ({
  children,
  onClick,
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  title,
  disabled = false,
  "aria-label": ariaLabel,
}: BtnProps) => (
  <button
    type={type}
    onClick={onClick}
    title={title}
    disabled={disabled}
    aria-label={ariaLabel}
    className={`ui-btn ui-btn--${variant}${size === "sm" ? " ui-btn--sm" : ""} ${className}`.trim()}
  >
    {children}
  </button>
);

interface KPIProps {
  label: ReactNode;
  value: ReactNode;
}

/** One key number. Put several in KPIRow. The server computes the value. */
export const KPI = ({ label, value }: KPIProps) => (
  <div className="ui-kpi">
    <b>{value}</b>
    <span>{label}</span>
  </div>
);

export const KPIRow = ({ children }: { children: ReactNode }) => (
  <div className="ui-kpis">{children}</div>
);

interface PageHeadProps {
  title: ReactNode;
  sub?: ReactNode;
  children?: ReactNode;
}

export const PageHead = ({ title, sub, children }: PageHeadProps) => (
  <header>
    <h1>{title}</h1>
    {sub && <p className="ui-sub">{sub}</p>}
    {children}
  </header>
);

/** Shown when a list has no entry. Say what to do to see an entry. */
export const EmptyState = ({ children }: { children: ReactNode }) => (
  <p className="ui-empty">{children}</p>
);

interface ErrorStateProps {
  children: ReactNode;
  /** Loads again. ADR-0026 decision 8 asks for this control on every page. */
  onRetry: () => void;
  retryLabel?: string;
}

export const ErrorState = ({ children, onRetry, retryLabel = "Load again" }: ErrorStateProps) => (
  <div className="ui-error" role="alert">
    <span>{children}</span>
    <Btn variant="secondary" size="sm" onClick={onRetry}>
      {retryLabel}
    </Btn>
  </div>
);
