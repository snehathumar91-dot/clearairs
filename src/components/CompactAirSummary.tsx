import type { ReactElement } from 'react';
import { MessageSquare } from 'lucide-react';
import { FOCUS_RING_DARK } from '../constants/uiStyles.ts';
import type { AqiClassification, HouseholdProfile, ImpactSummary, SmogPlan } from '../types/air.ts';
import { formatAqiLabel, getAqiToneClass } from '../utils/aqiUtils.ts';

interface CompactAirSummaryProps {
  profile: HouseholdProfile;
  plan: SmogPlan;
  aqiInfo: AqiClassification;
  impact: ImpactSummary;
  onOpenAssistant: () => void;
}

/**
 * Compact air-quality summary strip shown on secondary workspace tabs.
 */
export function CompactAirSummary({
  profile,
  plan,
  aqiInfo,
  impact,
  onOpenAssistant,
}: CompactAirSummaryProps): ReactElement {
  const toneTextClass = getAqiToneClass(aqiInfo.tone);

  return (
    <section
      aria-label="Active household air summary"
      className="mx-auto max-w-6xl px-4 pt-6 pb-5 sm:px-6"
    >
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:px-5">
        <div
          aria-live="polite"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600"
        >
          <span className="font-display text-sm font-semibold text-slate-900">{profile.city}</span>
          <span className={`font-mono-tabular font-semibold ${toneTextClass}`}>
            {formatAqiLabel(profile.aqi)}
          </span>
          <span className="font-mono-tabular">
            Indoor PM2.5:{' '}
            <strong className="text-slate-900">{impact.projectedIndoorPm25} ug/m3</strong> (-
            {impact.indoorPm25ReductionPct}%)
          </span>
          <span className="font-mono-tabular">
            Monthly CO2e Saved:{' '}
            <strong className="text-slate-900">{impact.monthlyCo2SavedKg} kg</strong>
          </span>
          <span className="font-mono-tabular">
            Window: <strong className="text-slate-900">{plan.ventilationWindow}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenAssistant}
          className={`inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 ${FOCUS_RING_DARK}`}
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ask Assistant</span>
        </button>
      </div>
    </section>
  );
}
