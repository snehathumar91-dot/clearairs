import { useMemo, useState, type ReactElement } from 'react';
import { Search } from 'lucide-react';
import { SEARCH_DEBOUNCE_MS, TIME_FILTERS } from '../constants/options.ts';
import { BTN_SECONDARY, FOCUS_RING_TEAL } from '../constants/uiStyles.ts';
import { useDebouncedValue } from '../hooks/useDebouncedValue.ts';
import type { HouseholdProfile, RoutineStep, SustainableSwap, TimeBlock } from '../types/air.ts';
import { filterRoutines } from '../utils/impactCalculator.ts';
import { RoutineCard } from './RoutineCard.tsx';
import { SwapCard } from './SwapCard.tsx';
import { SegmentedFilterBar } from './ui/SegmentedFilterBar.tsx';

interface DailyPlannerViewProps {
  profile: HouseholdProfile;
  routines: RoutineStep[];
  swaps: SustainableSwap[];
  adoptedIds: string[];
  onToggleAdopt: (id: string) => void;
  onJumpToImpact: () => void;
}

/**
 * Primary daily planner section featuring time-of-day filtering, debounced keyword search,
 * routine checklists, and high-leverage lifestyle swaps.
 */
export function DailyPlannerView({
  profile,
  routines,
  swaps,
  adoptedIds,
  onToggleAdopt,
  onJumpToImpact,
}: DailyPlannerViewProps): ReactElement {
  const [timeFilter, setTimeFilter] = useState<'All' | TimeBlock>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebouncedValue(searchQuery, SEARCH_DEBOUNCE_MS);
  const adoptedSet = useMemo(() => new Set(adoptedIds), [adoptedIds]);
  const visibleRoutines = useMemo(
    () => filterRoutines(routines, timeFilter, debouncedQuery),
    [routines, timeFilter, debouncedQuery]
  );

  return (
    <section
      aria-label="Low-emission daily planner"
      className="mx-auto max-w-6xl px-4 pb-16 sm:px-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Low-Emission Daily Routine
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Tailored for {profile.householdSize} people ({profile.householdType}) commuting via{' '}
            {profile.commuteMode} with {profile.heatingSource}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SegmentedFilterBar
            label="Filter routines by time of day"
            options={TIME_FILTERS}
            selected={timeFilter}
            onSelect={setTimeFilter}
          />
          <div className="relative w-full sm:w-56">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search daily routine steps"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search routines or impact..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-500 focus:border-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1"
            />
          </div>
        </div>
      </div>

      {visibleRoutines.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-900">No routine steps match your filter.</p>
          <p className="mt-1 text-xs text-slate-500">
            Clear your search query or switch back to All times of day.
          </p>
          <button
            type="button"
            onClick={() => {
              setTimeFilter('All');
              setSearchQuery('');
            }}
            className={`${BTN_SECONDARY} mt-4`}
          >
            Reset Routine Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {visibleRoutines.map((step) => (
            <RoutineCard
              key={step.id}
              step={step}
              isAdopted={adoptedSet.has(step.id)}
              onToggleAdopt={onToggleAdopt}
            />
          ))}
        </div>
      )}

      <div className="mt-12 border-t border-slate-200 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
              High-Leverage Lifestyle Swaps
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Comparing everyday winter habits against lower-emission alternatives.
            </p>
          </div>
          <button
            type="button"
            onClick={onJumpToImpact}
            className={`rounded text-xs font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950 whitespace-nowrap shrink-0 ${FOCUS_RING_TEAL}`}
          >
            Open Full Impact Ledger
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {swaps.map((swap) => (
            <SwapCard
              key={swap.id}
              swap={swap}
              isAdopted={adoptedSet.has(swap.id)}
              onToggleAdopt={onToggleAdopt}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
