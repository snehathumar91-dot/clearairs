import { useMemo, useState, type ReactElement } from 'react';
import { PLANNER_COPY, SEARCH_DEBOUNCE_MS } from '../constants/copy.ts';
import { BTN_SECONDARY, FOCUS_RING_TEAL } from '../constants/uiStyles.ts';
import { useDebouncedValue } from '../hooks/useDebouncedValue.ts';
import type { HouseholdProfile, RoutineStep, SustainableSwap, TimeBlock } from '../types/air.ts';
import { filterRoutines } from '../utils/impactCalculator.ts';
import { DailyRoutineHeader } from './DailyRoutineHeader.tsx';
import { RoutineCard } from './RoutineCard.tsx';
import { SwapCard } from './SwapCard.tsx';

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
      <DailyRoutineHeader
        profile={profile}
        timeFilter={timeFilter}
        searchQuery={searchQuery}
        onSelectTimeFilter={setTimeFilter}
        onChangeSearchQuery={setSearchQuery}
      />

      {visibleRoutines.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-900">{PLANNER_COPY.emptyTitle}</p>
          <p className="mt-1 text-xs text-slate-500">{PLANNER_COPY.emptySubtitle}</p>
          <button
            type="button"
            onClick={() => {
              setTimeFilter('All');
              setSearchQuery('');
            }}
            className={`${BTN_SECONDARY} mt-4`}
          >
            {PLANNER_COPY.resetFiltersCta}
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
              {PLANNER_COPY.swapsHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{PLANNER_COPY.swapsSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onJumpToImpact}
            className={`rounded text-xs font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950 whitespace-nowrap shrink-0 ${FOCUS_RING_TEAL}`}
          >
            {PLANNER_COPY.jumpToImpactCta}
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
