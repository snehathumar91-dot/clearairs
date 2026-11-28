import type { ReactElement } from 'react';
import { Search } from 'lucide-react';
import { PLANNER_COPY } from '../constants/copy.ts';
import { TIME_FILTERS } from '../constants/options.ts';
import type { HouseholdProfile, TimeBlock } from '../types/air.ts';
import { SegmentedFilterBar } from './ui/SegmentedFilterBar.tsx';

interface DailyRoutineHeaderProps {
  profile: HouseholdProfile;
  timeFilter: 'All' | TimeBlock;
  searchQuery: string;
  onSelectTimeFilter: (filter: 'All' | TimeBlock) => void;
  onChangeSearchQuery: (query: string) => void;
}

/**
 * Header and filter toolbar for the Daily Routine section.
 */
export function DailyRoutineHeader({
  profile,
  timeFilter,
  searchQuery,
  onSelectTimeFilter,
  onChangeSearchQuery,
}: DailyRoutineHeaderProps): ReactElement {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          {PLANNER_COPY.heading}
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
          onSelect={onSelectTimeFilter}
        />
        <div className="relative w-full sm:w-56">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={PLANNER_COPY.searchLabel}
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            placeholder={PLANNER_COPY.searchPlaceholder}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-500 focus:border-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1"
          />
        </div>
      </div>
    </div>
  );
}
