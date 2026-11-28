import {
  DEFAULT_OUTDOOR_PM25_UG_M3,
  INDOOR_INFILTRATION_RATIO,
  MAX_INDOOR_REDUCTION_PCT,
  MAX_SINGLE_ITEM_REDUCTION_PCT,
  MIN_OUTDOOR_PM25_UG_M3,
  TREE_MONTHLY_CO2_KG,
} from '../constants/aqi.ts';
import type {
  IaqHack,
  ImpactLedgerItem,
  ImpactSummary,
  RoutineStep,
  SustainableSwap,
  TimeBlock,
} from '../types/air.ts';

const DAYS_PER_MONTH = 30;
const DAYS_PER_YEAR = 365;

interface AccumulatedTotals {
  dailyCo2SavedKg: number;
  dailyPm25AvoidedGrams: number;
  remainingIndoorFraction: number;
}

function roundToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

function clampNonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function accumulateAdoptedItems(adoptedItems: ImpactLedgerItem[]): AccumulatedTotals {
  let dailyCo2SavedKg = 0;
  let dailyPm25AvoidedGrams = 0;
  let remainingIndoorFraction = 1;

  for (const item of adoptedItems) {
    dailyCo2SavedKg += clampNonNegative(item.co2SavedKgPerDay);
    dailyPm25AvoidedGrams += clampNonNegative(item.pm25AvoidedGramsPerDay);
    const rawPct = Number.isFinite(item.indoorPm25ReductionPct) ? item.indoorPm25ReductionPct : 0;
    const clampedPct = Math.max(0, Math.min(MAX_SINGLE_ITEM_REDUCTION_PCT, rawPct));
    if (clampedPct > 0) {
      remainingIndoorFraction *= 1 - clampedPct / 100;
    }
  }

  return { dailyCo2SavedKg, dailyPm25AvoidedGrams, remainingIndoorFraction };
}

/**
 * Combines routines, IAQ hacks, and lifestyle swaps into a unified impact ledger list.
 */
export function buildImpactLedgerItems(
  routines: RoutineStep[],
  iaqHacks: IaqHack[],
  swaps: SustainableSwap[]
): ImpactLedgerItem[] {
  const routineItems: ImpactLedgerItem[] = routines.map((r) => ({
    id: r.id,
    title: r.title,
    kind: 'Routine',
    directImpactExplanation: r.directImpactExplanation,
    co2SavedKgPerDay: r.co2SavedKgPerDay,
    pm25AvoidedGramsPerDay: r.pm25AvoidedGramsPerDay,
    indoorPm25ReductionPct: r.indoorPm25ReductionPct,
  }));
  const hackItems: ImpactLedgerItem[] = iaqHacks.map((h) => ({
    id: h.id,
    title: h.title,
    kind: 'Indoor Hack',
    directImpactExplanation: h.scienceMechanism,
    co2SavedKgPerDay: h.co2SavedKgPerDay,
    pm25AvoidedGramsPerDay: h.pm25AvoidedGramsPerDay,
    indoorPm25ReductionPct: h.indoorPm25ReductionPct,
  }));
  const swapItems: ImpactLedgerItem[] = swaps.map((s) => ({
    id: s.id,
    title: s.sustainableAlternative,
    kind: 'Sustainable Swap',
    directImpactExplanation: s.directImpactExplanation,
    co2SavedKgPerDay: s.co2SavedKgPerDay,
    pm25AvoidedGramsPerDay: s.pm25AvoidedGramsPerDay,
    indoorPm25ReductionPct: s.indoorPm25ReductionPct,
  }));
  return [...routineItems, ...hackItems, ...swapItems];
}

/**
 * Calculates cumulative household indoor PM2.5 exposure drops and emission savings
 * using a multiplicative diminishing-returns model capped at 92%.
 */
export function calculateHouseholdImpact(
  outdoorPm25: number,
  items: ImpactLedgerItem[],
  adoptedIds: string[]
): ImpactSummary {
  const safeOutdoorPm25 = Number.isFinite(outdoorPm25)
    ? Math.max(MIN_OUTDOOR_PM25_UG_M3, outdoorPm25)
    : DEFAULT_OUTDOOR_PM25_UG_M3;
  const baselineIndoorPm25 = roundToTenth(safeOutdoorPm25 * INDOOR_INFILTRATION_RATIO);

  const adoptedSet = new Set(adoptedIds);
  const adoptedItems = items.filter((item) => adoptedSet.has(item.id));
  const totals = accumulateAdoptedItems(adoptedItems);

  const rawReductionPct = (1 - totals.remainingIndoorFraction) * 100;
  const indoorPm25ReductionPct = Math.min(MAX_INDOOR_REDUCTION_PCT, Math.round(rawReductionPct));
  const projectedIndoorPm25 = roundToTenth(baselineIndoorPm25 * (1 - indoorPm25ReductionPct / 100));

  const dailyCo2SavedKg = roundToTenth(totals.dailyCo2SavedKg);
  const monthlyCo2SavedKg = roundToTenth(dailyCo2SavedKg * DAYS_PER_MONTH);

  return {
    adoptedCount: adoptedItems.length,
    totalAvailableCount: items.length,
    dailyCo2SavedKg,
    monthlyCo2SavedKg,
    yearlyCo2SavedKg: Math.round(dailyCo2SavedKg * DAYS_PER_YEAR),
    dailyPm25AvoidedGrams: roundToTenth(totals.dailyPm25AvoidedGrams),
    baselineIndoorPm25,
    indoorPm25ReductionPct,
    projectedIndoorPm25,
    equivalentTreesMonthly: roundToTenth(monthlyCo2SavedKg / TREE_MONTHLY_CO2_KG),
  };
}

/**
 * Filters routine steps by time-of-day block and case-insensitive search query.
 */
export function filterRoutines(
  routines: RoutineStep[],
  timeFilter: 'All' | TimeBlock,
  searchQuery: string
): RoutineStep[] {
  const query = searchQuery.trim().toLowerCase();
  return routines.filter((step) => {
    if (timeFilter !== 'All' && step.timeBlock !== timeFilter) return false;
    if (!query) return true;
    return (
      step.title.toLowerCase().includes(query) ||
      step.action.toLowerCase().includes(query) ||
      step.directImpactExplanation.toLowerCase().includes(query) ||
      step.category.toLowerCase().includes(query)
    );
  });
}

/**
 * Formats daily soot grams avoided into a monthly gram total string.
 */
export function formatMonthlySootGrams(dailyGrams: number): string {
  const safe = clampNonNegative(dailyGrams);
  return `${(safe * DAYS_PER_MONTH).toFixed(1)} g / month`;
}
