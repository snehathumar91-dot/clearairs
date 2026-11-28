import type { ReactElement, ReactNode } from 'react';
import { X } from 'lucide-react';
import { BTN_ICON_GHOST } from '../../constants/uiStyles.ts';
import { useAccessibleDialog } from '../../hooks/useAccessibleDialog.ts';

interface DialogShellProps {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  title: string;
  subtitle: string;
  closeLabel: string;
  variant: 'modal' | 'drawer';
  children: ReactNode;
}

const BACKDROP_CLASSES: Record<'modal' | 'drawer', string> = {
  modal: 'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4',
  drawer: 'fixed inset-0 z-50 flex justify-end bg-slate-950/40',
};

const PANEL_CLASSES: Record<'modal' | 'drawer', string> = {
  modal:
    'max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 focus:outline-none',
  drawer:
    'flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white focus:outline-none',
};

const HEADER_CLASSES: Record<'modal' | 'drawer', string> = {
  modal: 'flex items-start justify-between gap-4 border-b border-slate-100 pb-4',
  drawer: 'flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4',
};

/**
 * Shared accessible modal and slide-over drawer container with focus trapping and Escape handling.
 */
export function DialogShell({
  isOpen,
  onClose,
  titleId,
  title,
  subtitle,
  closeLabel,
  variant,
  children,
}: DialogShellProps): ReactElement | null {
  const dialogRef = useAccessibleDialog(isOpen, onClose);
  if (!isOpen) return null;

  const titleClass =
    variant === 'modal'
      ? 'font-display text-xl font-bold text-slate-900'
      : 'font-display text-lg font-bold text-slate-900';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={BACKDROP_CLASSES[variant]}
    >
      <div ref={dialogRef} tabIndex={-1} className={PANEL_CLASSES[variant]}>
        <div className={HEADER_CLASSES[variant]}>
          <div>
            <h2 id={titleId} className={titleClass}>
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className={BTN_ICON_GHOST}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
