import { useMemo, useState, type ReactElement } from 'react';
import { INDOOR_COPY } from '../constants/copy.ts';
import { COST_FILTERS } from '../constants/options.ts';
import { BTN_SECONDARY } from '../constants/uiStyles.ts';
import type { CostTier, IaqHack } from '../types/air.ts';
import { IndoorHackCard } from './IndoorHackCard.tsx';
import { IndoorSpotlightCard } from './IndoorSpotlightCard.tsx';
import { SegmentedFilterBar } from './ui/SegmentedFilterBar.tsx';

interface IndoorAirViewProps {
  city: string;
  ventilationWindow: string;
  hacks: IaqHack[];
  adoptedIds: string[];
  onToggleAdopt: (id: string) => void;
}

/**
 * Indoor Air Engineering view showcasing the DIY MERV-13 filter blueprint
 * and cost-filterable household air quality interventions.
 */
export function IndoorAirView({
  city,
  ventilationWindow,
  hacks,
  adoptedIds,
  onToggleAdopt,
}: IndoorAirViewProps): ReactElement {
  const [costFilter, setCostFilter] = useState<'All' | CostTier>('All');
  const adoptedSet = useMemo(() => new Set(adoptedIds), [adoptedIds]);
  const filteredHacks = useMemo(
    () => (costFilter === 'All' ? hacks : hacks.filter((h) => h.costTier === costFilter)),
    [hacks, costFilter]
  );

  return (
    <section
      aria-label="Indoor air quality engineering"
      className="mx-auto max-w-6xl px-4 pb-16 sm:px-6"
    >
      <IndoorSpotlightCard city={city} ventilationWindow={ventilationWindow} />

      <div className="mt-10 flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
            {INDOOR_COPY.hacksHeading}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{INDOOR_COPY.hacksSubtitle}</p>
        </div>

        <SegmentedFilterBar
          label="Filter indoor air hacks by cost"
          options={COST_FILTERS}
          selected={costFilter}
          onSelect={setCostFilter}
        />
      </div>

      {filteredHacks.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-900">
            No hacks found for the "{costFilter}" tier in this plan.
          </p>
          <button
            type="button"
            onClick={() => setCostFilter('All')}
            className={`${BTN_SECONDARY} mt-3`}
          >
            {INDOOR_COPY.showAllCta}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredHacks.map((hack) => (
            <IndoorHackCard
              key={hack.id}
              hack={hack}
              isAdopted={adoptedSet.has(hack.id)}
              onToggleAdopt={onToggleAdopt}
            />
          ))}
        </div>
      )}
    </section>
  );
}
