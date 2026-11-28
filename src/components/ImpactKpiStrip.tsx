import type { ReactElement } from 'react';
import type { AqiClassification, ImpactSummary } from '../types/air.ts';

interface ImpactKpiStripProps {
  impact: ImpactSummary;
  aqiInfo: AqiClassification;
}

/**
 * Displays the four real-time household exposure and CO2e impact metrics with polite ARIA announcements.
 */
export function ImpactKpiStrip({ impact, aqiInfo }: ImpactKpiStripProps): ReactElement {
  return (
    <div
      aria-live="polite"
      aria-label="Live household impact metrics"
      className="mt-8 grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:divide-y-0 sm:divide-x lg:grid-cols-4"
    >
      <div className="p-4 sm:p-5">
        <p className="text-xs font-medium text-slate-500">Projected Indoor PM2.5</p>
        <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-slate-900">
          {impact.projectedIndoorPm25}{' '}
          <span className="text-sm font-normal text-slate-500">ug/m3</span>
        </p>
        <p className="mt-1 font-mono-tabular text-xs text-slate-500">
          Down from {impact.baselineIndoorPm25} ug/m3 unfiltered
        </p>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-xs font-medium text-slate-500">Indoor Exposure Cut</p>
        <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-teal-800">
          -{impact.indoorPm25ReductionPct}%
        </p>
        <p className="mt-1 text-xs text-slate-500">{aqiInfo.guidance}</p>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-xs font-medium text-slate-500">Monthly CO2e Avoided</p>
        <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-slate-900">
          {impact.monthlyCo2SavedKg} <span className="text-sm font-normal text-slate-500">kg</span>
        </p>
        <p className="mt-1 font-mono-tabular text-xs text-slate-500">
          {impact.dailyPm25AvoidedGrams} g soot avoided / day
        </p>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-xs font-medium text-slate-500">Adopted Household Choices</p>
        <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-slate-900">
          {impact.adoptedCount}{' '}
          <span className="text-sm font-normal text-slate-500">/ {impact.totalAvailableCount}</span>
        </p>
        <p className="mt-1 font-mono-tabular text-xs text-slate-500">
          {impact.equivalentTreesMonthly} urban tree-months / mo
        </p>
      </div>
    </div>
  );
}
