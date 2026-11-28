import type { ReactElement } from 'react';
import { getAdoptedCardClass } from '../constants/uiStyles.ts';
import type { IaqHack } from '../types/air.ts';
import { AdoptionToggleButton } from './ui/AdoptionToggleButton.tsx';

interface IndoorHackCardProps {
  hack: IaqHack;
  isAdopted: boolean;
  onToggleAdopt: (id: string) => void;
}

/**
 * Displays a single indoor air quality engineering hack with cost tier and scientific mechanism.
 */
export function IndoorHackCard({
  hack,
  isAdopted,
  onToggleAdopt,
}: IndoorHackCardProps): ReactElement {
  return (
    <article
      className={getAdoptedCardClass(
        isAdopted,
        'flex flex-col justify-between rounded-xl border p-5 transition-colors duration-150'
      )}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{hack.costTier}</span>
            <span aria-hidden="true">·</span>
            <span>{hack.roomFocus}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-teal-800">
              -{hack.indoorPm25ReductionPct}% indoor PM2.5
            </span>
          </div>
        </div>

        <h3 className="mt-2 font-display text-base font-semibold text-slate-900">{hack.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">{hack.steps}</p>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-xs leading-relaxed text-slate-600">
          <span className="font-semibold text-slate-800">How It Protects You: </span>
          {hack.scienceMechanism}
        </p>
        <div className="mt-4 flex justify-end">
          <AdoptionToggleButton
            isAdopted={isAdopted}
            onToggle={() => onToggleAdopt(hack.id)}
            ariaLabel={isAdopted ? `Remove "${hack.title}"` : `Adopt "${hack.title}"`}
            activeLabel="Active in Home"
            inactiveLabel="Adopt Hack"
          />
        </div>
      </div>
    </article>
  );
}
