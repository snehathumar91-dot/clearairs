import type { ReactElement } from 'react';

interface AlertBannerProps {
  message: string;
  className?: string;
}

/**
 * Accessible alert banner for surfacing validation or server errors cleanly.
 */
export function AlertBanner({ message, className = '' }: AlertBannerProps): ReactElement {
  return (
    <div
      role="alert"
      className={`rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 ${className}`.trim()}
    >
      {message}
    </div>
  );
}
