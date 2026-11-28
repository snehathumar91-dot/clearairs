import { useMemo, useState, type ReactElement } from 'react';
import { Wind } from 'lucide-react';
import {
  COST_FILTERS,
  DIY_FILTER_IMAGE_PATH,
  INDOOR_SPOTLIGHT_SPECS,
} from '../constants/options.ts';
import { BTN_SECONDARY } from '../constants/uiStyles.ts';
import type { CostTier, IaqHack } from '../types/air.ts';
import { IndoorHackCard } from './IndoorHackCard.tsx';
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
  const [imgFailed, setImgFailed] = useState(false);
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
      <div className="grid grid-cols-1 gap-8 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-5">
          <div className="h-56 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 lg:h-full">
            {!imgFailed ? (
              <img
                src={DIY_FILTER_IMAGE_PATH}
                alt="DIY Corsi-Rosenthal air purifier cube built from pleated MERV-13 filters and a box fan"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-slate-500">
                <Wind className="h-8 w-8 text-teal-700" aria-hidden="true" />
                <p className="mt-2 text-xs font-medium">MERV-13 Cube Filtration Blueprint</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Indoor Air Engineering</span>
              <span aria-hidden="true">·</span>
              <span>{city}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">Window timing {ventilationWindow}</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900">
              Build a High-Flow MERV-13 Room Scrubber & Seal Thermal Leaks
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              During winter thermal inversions, up to 65% of outdoor PM2.5 infiltrates through
              window sashes, door sills, and kitchen vents. Combining basic weatherstripping with a
              four-sided MERV-13 filter cube cleans a 400 sq ft living room every 12 minutes at a
              fraction of proprietary HEPA cartridge costs.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            {INDOOR_SPOTLIGHT_SPECS.map((spec) => (
              <div key={spec.label}>
                <p className="text-xs text-slate-500">{spec.label}</p>
                <p
                  className={`mt-0.5 font-mono-tabular text-sm font-semibold ${
                    spec.accent ? 'text-teal-800' : 'text-slate-900'
                  }`}
                >
                  {spec.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
            Tailored Indoor Air Quality Hacks
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Toggle any household hack to simulate its cumulative drop in indoor PM2.5 concentration.
          </p>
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
            Show All Hacks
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
