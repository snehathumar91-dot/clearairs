import type { ReactElement } from 'react';
import { getSegmentButtonClass, SEGMENT_GROUP_CLASS } from '../../constants/uiStyles.ts';

interface SegmentedFilterBarProps<T extends string> {
  label: string;
  options: ReadonlyArray<T>;
  selected: T;
  onSelect: (option: T) => void;
  activeTone?: 'teal' | 'dark';
  matchCaseInsensitive?: boolean;
}

/**
 * Accessible segmented button group used for preset cities and category/time filters.
 */
export function SegmentedFilterBar<T extends string>({
  label,
  options,
  selected,
  onSelect,
  activeTone = 'teal',
  matchCaseInsensitive = false,
}: SegmentedFilterBarProps<T>): ReactElement {
  return (
    <div role="group" aria-label={label} className={SEGMENT_GROUP_CLASS}>
      {options.map((option) => {
        const active = matchCaseInsensitive
          ? selected.toLowerCase() === option.toLowerCase()
          : selected === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(option)}
            className={getSegmentButtonClass(active, activeTone)}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
