import type { CityPreset, SmogPlan } from '../types/air.ts';
import { DELHI_PRESET } from './delhiPreset.ts';
import { MILAN_PRESET } from './milanPreset.ts';
import { SALT_LAKE_PRESET } from './saltLakePreset.ts';

/** Default city loaded when no saved workspace exists. */
export const DEFAULT_CITY_NAME = 'Delhi NCR';

/** Deterministic winter smog city presets for zero-latency startup and safe fallback. */
export const CITY_PRESETS: Record<string, CityPreset> = {
  'Delhi NCR': DELHI_PRESET,
  'Salt Lake City': SALT_LAKE_PRESET,
  Milan: MILAN_PRESET,
};

/** Returns starter adopted action IDs for a newly selected smog plan. */
export function getStarterAdoptedIds(plan: SmogPlan): string[] {
  return [plan.routines[0]?.id, plan.routines[1]?.id, plan.iaqHacks[0]?.id].filter(
    (id): id is string => Boolean(id)
  );
}
