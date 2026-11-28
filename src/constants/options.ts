import type {
  CommuteMode,
  CostTier,
  HeatingSource,
  HouseholdType,
  SensitivityLevel,
  TimeBlock,
  WorkspaceTab,
} from '../types/air.ts';

/** Timing and fallback defaults shared across client views and services. */
export const SEARCH_DEBOUNCE_MS = 120;
export const CLIPBOARD_RESET_MS = 2000;
export const DEFAULT_API_TIMEOUT_MS = 25_000;
export const DEFAULT_FALLBACK_AQI = 180;

/** Top-level workspace navigation items. */
export const WORKSPACE_NAV_ITEMS: ReadonlyArray<{ id: WorkspaceTab; label: string }> = [
  { id: 'planner', label: 'Daily Planner' },
  { id: 'indoor', label: 'Indoor Air' },
  { id: 'impact', label: 'Impact Ledger' },
  { id: 'community', label: 'Community' },
];

/** Household composition selector options. */
export const HOUSEHOLD_TYPES: ReadonlyArray<HouseholdType> = [
  'Parents & Young Kids',
  'Multi-Gen with Seniors',
  'School-Age Family',
  'Couple / Single',
];

/** Primary daily commute selector options. */
export const COMMUTE_MODES: ReadonlyArray<CommuteMode> = [
  'Car / SUV',
  'Two-Wheeler',
  'Public Transit',
  'Walk / Cycle',
  'Work From Home',
];

/** Residential heating and cooking fuel selector options. */
export const HEATING_SOURCES: ReadonlyArray<HeatingSource> = [
  'Natural Gas',
  'Electric / Heat Pump',
  'Wood / Coal / Solid Fuel',
  'Space Heaters',
];

/** Respiratory sensitivity selector options. */
export const SENSITIVITY_LEVELS: ReadonlyArray<SensitivityLevel> = [
  'Standard',
  'Asthma / Respiratory',
  'Young Infants / Seniors',
];

/** Routine time-of-day filter options. */
export const TIME_FILTERS: ReadonlyArray<'All' | TimeBlock> = [
  'All',
  'Morning',
  'Midday',
  'Evening',
];

/** Indoor air quality hack cost tier filters. */
export const COST_FILTERS: ReadonlyArray<'All' | CostTier> = ['All', 'Free', 'Low Cost', 'DIY'];

/** Local visual asset paths. */
export const HERO_IMAGE_PATH = '/src/assets/images/hero_winter_air_1795790588582.jpg';
export const DIY_FILTER_IMAGE_PATH = '/src/assets/images/guide_diy_filter_1795790588000.jpg';

/** Static engineering specifications displayed in the Indoor Air spotlight card. */
export const INDOOR_SPOTLIGHT_SPECS: ReadonlyArray<{
  label: string;
  value: string;
  accent?: boolean;
}> = [
  { label: 'Target Filter Grade', value: 'MERV-13 / F7+' },
  { label: 'Typical Build Time', value: '20 minutes' },
  { label: 'Single-Pass Capture', value: '85%+ PM2.5 soot', accent: true },
];
