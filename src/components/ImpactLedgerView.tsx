import { useMemo, type ReactElement } from 'react';
import { RotateCcw } from 'lucide-react';
import { BTN_PRIMARY_TEAL, BTN_SECONDARY, getAdoptedCardClass } from '../constants/uiStyles.ts';
import type { ImpactLedgerItem, ImpactSummary, SustainableSwap } from '../types/air.ts';
import { formatMonthlySootGrams } from '../utils/impactCalculator.ts';
import { ImpactLedgerTable } from './ImpactLedgerTable.tsx';
import { AdoptionToggleButton } from './ui/AdoptionToggleButton.tsx';

interface ImpactLedgerViewProps {
  swaps: SustainableSwap[];
  ledgerItems: ImpactLedgerItem[];
  adoptedIds: string[];
  impact: ImpactSummary;
  onToggleAdopt: (id: string) => void;
  onAdoptRecommended: () => void;
  onResetAdopted: () => void;
}

/**
 * Interactive Impact Ledger comparing sustainable alternatives and presenting
 * annual CO2e, monthly soot avoided, and indoor breathing air targets.
 */
export function ImpactLedgerView({
  swaps,
  ledgerItems,
  adoptedIds,
  impact,
  onToggleAdopt,
  onAdoptRecommended,
  onResetAdopted,
}: ImpactLedgerViewProps): ReactElement {
  const adoptedSet = useMemo(() => new Set(adoptedIds), [adoptedIds]);

  return (
    <section aria-label="Choice impact ledger" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Choice Impact & Sustainable Alternatives
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
              Every daily habit alters two things at once: your family's immediate fine-particulate
              (PM2.5) inhalation indoors and the primary emissions released into your neighborhood's
              winter inversion layer.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" onClick={onAdoptRecommended} className={BTN_PRIMARY_TEAL}>
              Adopt All High-Impact Choices
            </button>
            <button type="button" onClick={onResetAdopted} className={BTN_SECONDARY}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Selections</span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Annual CO2e Projection</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-900">
              {impact.yearlyCo2SavedKg} kg / year
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Based on {impact.dailyCo2SavedKg} kg CO2e saved daily
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Direct Soot / PM2.5 Avoided</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-slate-900">
              {formatMonthlySootGrams(impact.dailyPm25AvoidedGrams)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Prevented from entering local winter fog
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Indoor Breathing Air</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-teal-800">
              {impact.projectedIndoorPm25} ug/m3
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              WHO 24-hour guideline target is 15 ug/m3
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Sustainable Lifestyle Alternatives
        </h2>
        <div className="mt-4 space-y-3">
          {swaps.map((swap) => {
            const isAdopted = adoptedSet.has(swap.id);
            return (
              <div
                key={swap.id}
                className={getAdoptedCardClass(
                  isAdopted,
                  'rounded-xl border p-5 transition-colors duration-150'
                )}
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Current Habit · {swap.domain}
                      </p>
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
          })}
        </div>
      </div>

      <ImpactLedgerTable
        items={ledgerItems}
        adoptedSet={adoptedSet}
        onToggleAdopt={onToggleAdopt}
      />
    </section>
  );
}
