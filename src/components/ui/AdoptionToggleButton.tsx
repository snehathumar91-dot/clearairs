import type { ReactElement } from 'react';
import { Check } from 'lucide-react';
import { getAdoptionButtonClass } from '../../constants/uiStyles.ts';

interface AdoptionToggleButtonProps {
  isAdopted: boolean;
  onToggle: () => void;
  ariaLabel: string;
  activeLabel: string;
  inactiveLabel: string;
  minHeightClass?: string;
  fullWidth?: boolean;
  showCheck?: boolean;
}

/**
 * Reusable accessible toggle button for adopting or removing ClearAir household actions.
 */
export function AdoptionToggleButton({
  isAdopted,
  onToggle,
  ariaLabel,
  activeLabel,
  inactiveLabel,
  minHeightClass = 'min-h-[38px]',
  fullWidth = false,
  showCheck = true,
}: AdoptionToggleButtonProps): ReactElement {
  const widthClass = fullWidth ? 'w-full' : '';
  return (
    <button
      type="button"
      aria-pressed={isAdopted}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={`${getAdoptionButtonClass(isAdopted, minHeightClass)} ${widthClass}`}
    >
      {showCheck && isAdopted && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
      <span>{isAdopted ? activeLabel : inactiveLabel}</span>
    </button>
  );
}
