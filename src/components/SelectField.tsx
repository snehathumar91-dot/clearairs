import type { ReactElement } from 'react';

interface SelectFieldProps<T extends string> {
  id: string;
  label: string;
  value: T;
  options: ReadonlyArray<T>;
  onChange: (value: T) => void;
  className: string;
}

/**
 * Accessible labeled select control for household configuration fields.
 */
export function SelectField<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
  className,
}: SelectFieldProps<T>): ReactElement {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-700">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={className}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
