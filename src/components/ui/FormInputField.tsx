import type { ReactElement } from 'react';
import { getInputClass } from '../../constants/uiStyles.ts';

interface FormInputFieldProps {
  id: string;
  label: string;
  type: 'text' | 'number';
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  mono?: boolean;
}

/**
 * Accessible labeled form input linked to its inline validation error via aria-describedby.
 */
export function FormInputField({
  id,
  label,
  type,
  value,
  onChange,
  error,
  placeholder,
  min,
  max,
  mono = false,
}: FormInputFieldProps): ReactElement {
  const errorId = `${id}-error`;
  const hasError = Boolean(error);

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        min={min}
        max={max}
        placeholder={placeholder}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={getInputClass(hasError, mono ? 'font-mono-tabular' : '')}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
