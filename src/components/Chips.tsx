export interface ChipOption {
  value: string;
  label: string;
}

interface ChipGroupProps {
  /** Shown before the chips and used as the name of the group. */
  label: string;
  options: ChipOption[];
  /** The value of the pressed chip. "" is the chip for all. */
  value: string;
  onChange: (value: string) => void;
  /** Text of the chip that removes the filter. Leave it out for no such chip. */
  allLabel?: string;
}

/** A row of filter chips. One chip is pressed at a time. */
export function ChipGroup({ label, options, value, onChange, allLabel }: ChipGroupProps) {
  const all = allLabel === undefined ? [] : [{ value: "", label: allLabel }];
  return (
    <div className="ui-chips" role="group" aria-label={label}>
      <span className="ui-chips-label" aria-hidden="true">
        {label}
      </span>
      {[...all, ...options].map((option) => (
        <button
          key={option.value}
          type="button"
          className="ui-chip"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
