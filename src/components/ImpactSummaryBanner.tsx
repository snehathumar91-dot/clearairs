import type { ReactElement } from 'react';
import { RotateCcw } from 'lucide-react';
import { IMPACT_COPY } from '../constants/copy.ts';
import { BTN_PRIMARY_TEAL, BTN_SECONDARY } from '../constants/uiStyles.ts';
import type { ImpactSummary } from '../types/air.ts';
import { formatMonthlySootGrams } from '../utils/impactCalculator.ts';

interface ImpactSummaryBannerProps {
  impact: ImpactSummary;
  onAdoptRecommended: () => void;
  onResetAdopted: () => void;
}

/**
 * Top summary banner for the Impact Ledger view displaying annual projections and bulk actions.
 */
export function ImpactSummaryBanner({
  impact,
  onAdoptRecommended,
  onResetAdopted,
}: ImpactSummaryBannerProps): ReactElement {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {IMPACT_COPY.heading}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
            {IMPACT_COPY.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onClick={onAdoptRecommended} className={BTN_PRIMARY_TEAL}>
            {IMPACT_COPY.adoptAllCta}
          </button>
          <button type="button" onClick={onResetAdopted} className={BTN_SECONDARY}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{IMPACT_COPY.clearCta}</span>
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
          <p className="mt-0.5 text-xs text-slate-500">Prevented from entering local winter fog</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Indoor Breathing Air</p>
          <p className="mt-1 font-mono-tabular text-xl font-semibold text-teal-800">
            {impact.projectedIndoorPm25} ug/m3
          </p>
          <p className="mt-0.5 text-xs text-slate-500">WHO 24-hour guideline target is 15 ug/m3</p>
        </div>
      </div>
    </div>
  );
}
