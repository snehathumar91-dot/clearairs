import type { ReactElement } from 'react';
import { getAdoptedCardClass } from '../constants/uiStyles.ts';
import type { SustainableSwap } from '../types/air.ts';
import { AdoptionToggleButton } from './ui/AdoptionToggleButton.tsx';

interface SwapComparisonRowProps {
  swap: SustainableSwap;
  isAdopted: boolean;
  onToggleAdopt: (id: string) => void;
}

/**
 * Displays a detailed current-habit vs sustainable-alternative comparison row.
 */
export function SwapComparisonRow({
  swap,
  isAdopted,
  onToggleAdopt,
}: SwapComparisonRowProps): ReactElement {
  return (
    <div
      className={getAdoptedCardClass(
        isAdopted,
        'rounded-xl border p-5 transition-colors duration-150'
      )}
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-500">Current Habit · {swap.domain}</p>
            <p className="mt-1 text-sm text-slate-600">{swap.currentHabit}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-teal-800">
              Sustainable Swap · {swap.monthlySavingsLabel}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {swap.sustainableAlternative}
            </p>
          </div>
        </div>

        <AdoptionToggleButton
          isAdopted={isAdopted}
          onToggle={() => onToggleAdopt(swap.id)}
          ariaLabel={
            isAdopted
              ? `Remove swap "${swap.sustainableAlternative}"`
              : `Adopt swap "${swap.sustainableAlternative}"`
          }
          activeLabel="Swap Active"
          inactiveLabel="Adopt Swap"
        />
      </div>

      <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
        <span className="font-semibold text-slate-800">Direct Impact: </span>
        {swap.directImpactExplanation}
      </p>
    </div>
  );
}
