import type { ReactElement } from 'react';
import { getAdoptedCardClass } from '../constants/uiStyles.ts';
import type { SustainableSwap } from '../types/air.ts';
import { AdoptionToggleButton } from './ui/AdoptionToggleButton.tsx';

interface SwapCardProps {
  swap: SustainableSwap;
  isAdopted: boolean;
  onToggleAdopt: (id: string) => void;
}

/**
 * Displays a compact habit-vs-sustainable-alternative comparison card.
 */
export function SwapCard({ swap, isAdopted, onToggleAdopt }: SwapCardProps): ReactElement {
  return (
    <article
      className={getAdoptedCardClass(
        isAdopted,
        'flex flex-col justify-between rounded-xl border p-5'
      )}
    >
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>{swap.domain}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular text-teal-800">{swap.monthlySavingsLabel}</span>
        </div>

        <p className="mt-2 text-xs text-slate-500 line-through">{swap.currentHabit}</p>
        <h3 className="mt-1 font-display text-sm font-semibold text-slate-900">
          {swap.sustainableAlternative}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          {swap.directImpactExplanation}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="font-mono-tabular text-xs font-medium text-slate-700">
          -{swap.co2SavedKgPerDay} kg CO2e/day
        </span>
        <AdoptionToggleButton
          isAdopted={isAdopted}
          onToggle={() => onToggleAdopt(swap.id)}
          ariaLabel={
            isAdopted
              ? `Remove swap "${swap.sustainableAlternative}"`
              : `Adopt swap "${swap.sustainableAlternative}"`
          }
          activeLabel="Active Swap"
          inactiveLabel="Adopt Swap"
          minHeightClass="min-h-[34px]"
          showCheck={false}
        />
      </div>
    </article>
  );
}
