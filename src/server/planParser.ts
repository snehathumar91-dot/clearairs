import type {
  CommunityAction,
  IaqHack,
  RoutineStep,
  SmogPlan,
  SustainableSwap,
} from '../types/air.ts';

function normalizeTimeBlock(val: string): RoutineStep['timeBlock'] {
  if (val === 'Morning' || val === 'Midday' || val === 'Evening') return val;
  if (/midday|afternoon|noon/i.test(val)) return 'Midday';
  if (/evening|night/i.test(val)) return 'Evening';
  return 'Morning';
}

function normalizeCategory(val: string): RoutineStep['category'] {
  if (val === 'Commute' || val === 'Indoor Air' || val === 'Outdoor Timing' || val === 'Energy') {
    return val;
  }
  if (/commute|travel|car|transit/i.test(val)) return 'Commute';
  if (/outdoor|vent|window/i.test(val)) return 'Outdoor Timing';
  if (/energy|heat|cook/i.test(val)) return 'Energy';
  return 'Indoor Air';
}

function normalizeCostTier(val: string): IaqHack['costTier'] {
  if (val === 'Free' || val === 'Low Cost' || val === 'DIY') return val;
  if (/free/i.test(val)) return 'Free';
  if (/diy/i.test(val)) return 'DIY';
  return 'Low Cost';
}

function normalizeDomain(val: string): SustainableSwap['domain'] {
  if (val === 'Mobility' || val === 'Home Heat & Cooking' || val === 'Waste & Community') {
    return val;
  }
  if (/mobil|commute|car|transport/i.test(val)) return 'Mobility';
  if (/waste|community|burn/i.test(val)) return 'Waste & Community';
  return 'Home Heat & Cooking';
}

function clampNonNegative(value: unknown, max = 500): number {
  const num = Number(value);
  return Number.isFinite(num) ? Math.min(max, Math.max(0, Math.round(num * 10) / 10)) : 0;
}

function clampPct(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) ? Math.min(80, Math.max(0, Math.round(num))) : 0;
}

function mapRoutineStep(item: Record<string, unknown>, idx: number): RoutineStep {
  return {
    id: `ai-r-${idx}-${String(item.id ?? idx)}`,
    timeBlock: normalizeTimeBlock(String(item.timeBlock ?? 'Morning')),
    category: normalizeCategory(String(item.category ?? 'Indoor Air')),
    title: String(item.title ?? 'Routine Action'),
    action: String(item.action ?? ''),
    directImpactExplanation: String(item.directImpactExplanation ?? ''),
    co2SavedKgPerDay: clampNonNegative(item.co2SavedKgPerDay, 100),
    pm25AvoidedGramsPerDay: clampNonNegative(item.pm25AvoidedGramsPerDay, 100),
    indoorPm25ReductionPct: clampPct(item.indoorPm25ReductionPct),
  };
}

function mapIaqHack(item: Record<string, unknown>, idx: number): IaqHack {
  return {
    id: `ai-h-${idx}-${String(item.id ?? idx)}`,
    title: String(item.title ?? 'Indoor Air Hack'),
    costTier: normalizeCostTier(String(item.costTier ?? 'Low Cost')),
    roomFocus: String(item.roomFocus ?? 'Living Area'),
    steps: String(item.steps ?? ''),
    scienceMechanism: String(item.scienceMechanism ?? ''),
    indoorPm25ReductionPct: clampPct(item.indoorPm25ReductionPct),
    co2SavedKgPerDay: clampNonNegative(item.co2SavedKgPerDay, 100),
    pm25AvoidedGramsPerDay: clampNonNegative(item.pm25AvoidedGramsPerDay, 100),
  };
}

function mapSustainableSwap(item: Record<string, unknown>, idx: number): SustainableSwap {
  return {
    id: `ai-s-${idx}-${String(item.id ?? idx)}`,
    domain: normalizeDomain(String(item.domain ?? 'Mobility')),
    currentHabit: String(item.currentHabit ?? ''),
    sustainableAlternative: String(item.sustainableAlternative ?? ''),
    directImpactExplanation: String(item.directImpactExplanation ?? ''),
    co2SavedKgPerDay: clampNonNegative(item.co2SavedKgPerDay, 100),
    pm25AvoidedGramsPerDay: clampNonNegative(item.pm25AvoidedGramsPerDay, 100),
    indoorPm25ReductionPct: clampPct(item.indoorPm25ReductionPct),
    monthlySavingsLabel: String(item.monthlySavingsLabel ?? 'Emission reduction'),
  };
}

function mapCommunityAction(item: Record<string, unknown>, idx: number): CommunityAction {
  return {
    id: `ai-c-${idx}-${String(item.id ?? idx)}`,
    title: String(item.title ?? 'Community Action'),
    participantsTarget: String(item.participantsTarget ?? 'Neighborhood group'),
    description: String(item.description ?? ''),
    neighborhoodImpact: String(item.neighborhoodImpact ?? ''),
  };
}

/**
 * Parses, normalizes enums, and clamps numeric impact metrics on raw Gemini JSON output.
 */
export function parseSmogPlanResponse(
  rawJson: string,
  city: string,
  timestampLabel?: string
): SmogPlan {
  const parsed = JSON.parse(rawJson) as Record<string, unknown>;
  const generatedAt =
    timestampLabel ??
    `AI Tailored · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  return {
    city,
    generatedAt,
    source: 'ai',
    cityBrief: String(parsed.cityBrief ?? ''),
    ventilationWindow: String(parsed.ventilationWindow ?? '13:30 – 15:00'),
    ventilationRationale: String(parsed.ventilationRationale ?? ''),
    routines: Array.isArray(parsed.routines) ? parsed.routines.map(mapRoutineStep) : [],
    iaqHacks: Array.isArray(parsed.iaqHacks) ? parsed.iaqHacks.map(mapIaqHack) : [],
    swaps: Array.isArray(parsed.swaps) ? parsed.swaps.map(mapSustainableSwap) : [],
    communityActions: Array.isArray(parsed.communityActions)
      ? parsed.communityActions.map(mapCommunityAction)
      : [],
    shareablePledgeText: String(parsed.shareablePledgeText ?? ''),
  };
}
