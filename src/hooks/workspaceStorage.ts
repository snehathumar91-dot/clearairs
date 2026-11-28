import { CITY_PRESETS, DEFAULT_CITY_NAME, getStarterAdoptedIds } from '../constants/presets.ts';
import type { HouseholdProfile, SmogPlan } from '../types/air.ts';

const STORAGE_KEY = 'clearair_winter_state_v1';

/** Persisted workspace snapshot stored in browser localStorage. */
export interface PersistedWorkspaceState {
  profile: HouseholdProfile;
  plan: SmogPlan;
  adoptedIds: string[];
}

/**
 * Loads saved workspace state from localStorage or falls back to the default city preset.
 */
export function loadWorkspaceState(): PersistedWorkspaceState {
  const defaultPreset = CITY_PRESETS[DEFAULT_CITY_NAME];
  const defaultAdopted = getStarterAdoptedIds(defaultPreset.plan);

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedWorkspaceState>;
      if (parsed.profile && parsed.plan && Array.isArray(parsed.adoptedIds)) {
        return {
          profile: parsed.profile,
          plan: parsed.plan,
          adoptedIds: parsed.adoptedIds.filter((id): id is string => typeof id === 'string'),
        };
      }
    }
  } catch {
    // Fall back safely when storage is blocked or malformed
  }

  return {
    profile: defaultPreset.profile,
    plan: defaultPreset.plan,
    adoptedIds: defaultAdopted,
  };
}

/**
 * Saves the active household profile, smog plan, and adopted choices to localStorage.
 */
export function saveWorkspaceState(state: PersistedWorkspaceState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}
