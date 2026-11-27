import type { CSSProperties, ReactNode } from "react";

/**
 * A list with a detail panel beside it, as on the timeline of the corpus UI
 * mock. At tablet width the detail panel goes below the list.
 */

interface ListDetailProps {
  list: ReactNode;
  /** The detail panel of the selected entry, or nothing. */
  detail?: ReactNode;
}

export function ListDetail({ list, detail }: ListDetailProps) {
  return (
    <div className={detail ? "ui-split ui-split--detail" : "ui-split"}>
      <div>{list}</div>
      {detail}
    </div>
  );
}

/** A colour pair for the left edge of a row and its tint. */
export interface RowTone {
  color: string;
  soft: string;
}

interface ListRowProps {
  when: ReactNode;
  kind?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  /** Badges under the text. */
  meta?: ReactNode;
  selected?: boolean;
  tone?: RowTone;
  onSelect: () => void;
}

/** One entry of the list. A click selects it and opens its detail panel. */
export function ListRow({
  when,
  kind,
  title,
  children,
  meta,
  selected = false,
  tone,
  onSelect,
}: ListRowProps) {
  const style = tone ? ({ "--c": tone.color, "--csoft": tone.soft } as CSSProperties) : undefined;
  return (
    <button
      type="button"
      className="ui-row"
      style={style}
      aria-current={selected}
      onClick={onSelect}
    >
      <span className="ui-row-when">{when}</span>
      <span>
        {kind && <span className="ui-row-kind">{kind}</span>}
        <span className="ui-row-title">{title}</span>
        {children}
        {meta && <span className="ui-row-meta">{meta}</span>}
      </span>
    </button>
  );
}

interface DetailPanelProps {
  /** Accessible name of the panel. */
  label: string;
  title: ReactNode;
  kind?: ReactNode;
  closeLabel?: string;
  onClose: () => void;
  tone?: RowTone;
  children: ReactNode;
}

export function DetailPanel({
  label,
  title,
  kind,
  closeLabel = "Close",
  onClose,
  tone,
  children,
}: DetailPanelProps) {
  const style = tone ? ({ "--c": tone.color, "--csoft": tone.soft } as CSSProperties) : undefined;
  return (
    <aside className="ui-card ui-detail" aria-label={label} style={style}>
      <button
        type="button"
        className="ui-btn ui-btn--secondary ui-btn--sm ui-detail-close"
        onClick={onClose}
      >
        {closeLabel}
      </button>
      {kind && <span className="ui-row-kind">{kind}</span>}
      <h3>{title}</h3>
      {children}
    </aside>
  );
}

/** Label and value pairs, as in the detail panel of the mock. */
export function DescriptionList({ items }: { items: Array<[ReactNode, ReactNode]> }) {
  return (
    <dl className="ui-dl">
      {items.map(([term, value], index) => (
        <div key={index} style={{ display: "contents" }}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
