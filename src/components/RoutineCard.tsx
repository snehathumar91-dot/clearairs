import type { ReactElement } from 'react';
import { getAdoptedCardClass } from '../constants/uiStyles.ts';
import type { RoutineStep } from '../types/air.ts';
import { AdoptionToggleButton } from './ui/AdoptionToggleButton.tsx';

interface RoutineCardProps {
  step: RoutineStep;
  isAdopted: boolean;
  onToggleAdopt: (id: string) => void;
}

/**
 * Displays a single low-emission daily routine action with its direct impact explanation.
 */
export function RoutineCard({ step, isAdopted, onToggleAdopt }: RoutineCardProps): ReactElement {
  return (
    <article
      className={getAdoptedCardClass(
        isAdopted,
        'rounded-xl border p-5 transition-colors duration-150'
      )}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{step.timeBlock}</span>
            <span aria-hidden="true">·</span>
            <span>{step.category}</span>
            {step.indoorPm25ReductionPct > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-teal-800">
                  -{step.indoorPm25ReductionPct}% indoor PM2.5
                </span>
              </>
            )}
            {step.co2SavedKgPerDay > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">-{step.co2SavedKgPerDay} kg CO2e/day</span>
              </>
            )}
          </div>

          <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900">
            {step.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{step.action}</p>
        </div>

        <AdoptionToggleButton
          isAdopted={isAdopted}
          onToggle={() => onToggleAdopt(step.id)}
          ariaLabel={isAdopted ? `Remove "${step.title}"` : `Adopt "${step.title}"`}
          activeLabel="Adopted"
          inactiveLabel="Adopt Routine"
          minHeightClass="min-h-[40px]"
        />
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-xs leading-relaxed text-slate-600">
          <span className="font-semibold text-slate-800">Direct Impact: </span>
          {step.directImpactExplanation}
        </p>
      </div>
    </article>
  );
}
