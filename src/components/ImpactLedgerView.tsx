import { useMemo, type ReactElement } from 'react';
import { IMPACT_COPY } from '../constants/copy.ts';
import type { ImpactLedgerItem, ImpactSummary, SustainableSwap } from '../types/air.ts';
import { ImpactLedgerTable } from './ImpactLedgerTable.tsx';
import { ImpactSummaryBanner } from './ImpactSummaryBanner.tsx';
import { SwapComparisonRow } from './SwapComparisonRow.tsx';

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
      <ImpactSummaryBanner
        impact={impact}
        onAdoptRecommended={onAdoptRecommended}
        onResetAdopted={onResetAdopted}
      />

      <div className="mt-10">
        <h2 className="font-display text-lg font-bold text-slate-900">
          {IMPACT_COPY.swapsHeading}
        </h2>
        <div className="mt-4 space-y-3">
          {swaps.map((swap) => (
            <SwapComparisonRow
              key={swap.id}
              swap={swap}
              isAdopted={adoptedSet.has(swap.id)}
              onToggleAdopt={onToggleAdopt}
            />
          ))}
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
