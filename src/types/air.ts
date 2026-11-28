/** Supported household demographic compositions. */
export type HouseholdType =
  'Parents & Young Kids' | 'Multi-Gen with Seniors' | 'School-Age Family' | 'Couple / Single';

/** Supported primary commuting modes. */
export type CommuteMode =
  'Car / SUV' | 'Two-Wheeler' | 'Public Transit' | 'Walk / Cycle' | 'Work From Home';

/** Supported residential heating and cooking fuel sources. */
export type HeatingSource =
  'Natural Gas' | 'Electric / Heat Pump' | 'Wood / Coal / Solid Fuel' | 'Space Heaters';

/** Household respiratory vulnerability profiles. */
export type SensitivityLevel = 'Standard' | 'Asthma / Respiratory' | 'Young Infants / Seniors';

/** Complete household context used for tailoring smog guidance and impact math. */
export interface HouseholdProfile {
  city: string;
  aqi: number;
  pm25: number;
  householdType: HouseholdType;
  householdSize: number;
  commuteMode: CommuteMode;
  heatingSource: HeatingSource;
  sensitivity: SensitivityLevel;
  lifestyleNotes: string;
}

/** Daily thermal-inversion time blocks. */
export type TimeBlock = 'Morning' | 'Midday' | 'Evening';

/** Categories for daily low-emission actions. */
export type RoutineCategory = 'Commute' | 'Indoor Air' | 'Outdoor Timing' | 'Energy';

/** Actionable daily routine step with direct impact rationale. */
export interface RoutineStep {
  id: string;
  timeBlock: TimeBlock;
  category: RoutineCategory;
  title: string;
  action: string;
  directImpactExplanation: string;
  co2SavedKgPerDay: number;
  pm25AvoidedGramsPerDay: number;
  indoorPm25ReductionPct: number;
}

/** Cost classification for indoor air quality hacks. */
export type CostTier = 'Free' | 'Low Cost' | 'DIY';

/** Practical indoor air quality engineering intervention. */
export interface IaqHack {
  id: string;
  title: string;
  costTier: CostTier;
  roomFocus: string;
  steps: string;
  scienceMechanism: string;
  indoorPm25ReductionPct: number;
  co2SavedKgPerDay: number;
  pm25AvoidedGramsPerDay: number;
}

/** Lifestyle domain for sustainable alternatives. */
export type SwapDomain = 'Mobility' | 'Home Heat & Cooking' | 'Waste & Community';

/** Comparison between a high-emission habit and a lower-emission alternative. */
export interface SustainableSwap {
  id: string;
  domain: SwapDomain;
  currentHabit: string;
  sustainableAlternative: string;
  directImpactExplanation: string;
  co2SavedKgPerDay: number;
  pm25AvoidedGramsPerDay: number;
  indoorPm25ReductionPct: number;
  monthlySavingsLabel: string;
}

/** Neighborhood or school-zone collective smog action. */
export interface CommunityAction {
  id: string;
  title: string;
  participantsTarget: string;
  description: string;
  neighborhoodImpact: string;
}

/** Complete structured winter smog plan for a household. */
export interface SmogPlan {
  city: string;
  generatedAt: string;
  source: 'preset' | 'ai' | 'fallback';
  cityBrief: string;
  ventilationWindow: string;
  ventilationRationale: string;
  routines: RoutineStep[];
  iaqHacks: IaqHack[];
  swaps: SustainableSwap[];
  communityActions: CommunityAction[];
  shareablePledgeText: string;
}

/** Verified web source returned by Google Search grounding. */
export interface GroundingSource {
  title: string;
  uri: string;
}

/** Result of a live local winter air quality lookup. */
export interface LiveAirCheckResult {
  city: string;
  summary: string;
  estimatedAqi: number | null;
  estimatedPm25: number | null;
  inversionNote: string;
  sources: GroundingSource[];
}

/** Conversational message inside the ClearAir assistant drawer. */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

/** Primary workspace navigation tab identifiers. */
export type WorkspaceTab = 'planner' | 'indoor' | 'impact' | 'community';

/** EPA-aligned air quality severity tiers. */
export type AqiLabel =
  'Good' | 'Moderate' | 'Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';

/** Visual severity tone token. */
export type AqiTone = 'good' | 'moderate' | 'caution' | 'alert' | 'severe';

/** Classified AQI risk assessment with protective guidance. */
export interface AqiClassification {
  label: AqiLabel;
  tone: AqiTone;
  guidance: string;
}

/** Unified ledger row combining routines, IAQ hacks, and lifestyle swaps. */
export interface ImpactLedgerItem {
  id: string;
  title: string;
  kind: 'Routine' | 'Indoor Hack' | 'Sustainable Swap';
  directImpactExplanation: string;
  co2SavedKgPerDay: number;
  pm25AvoidedGramsPerDay: number;
  indoorPm25ReductionPct: number;
}

/** Aggregated household exposure and emission reductions. */
export interface ImpactSummary {
  adoptedCount: number;
  totalAvailableCount: number;
  dailyCo2SavedKg: number;
  monthlyCo2SavedKg: number;
  yearlyCo2SavedKg: number;
  dailyPm25AvoidedGrams: number;
  baselineIndoorPm25: number;
  indoorPm25ReductionPct: number;
  projectedIndoorPm25: number;
  equivalentTreesMonthly: number;
}

/** Field-level profile validation result. */
export interface ProfileValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/** Paired default profile and smog plan for a preset city. */
export interface CityPreset {
  profile: HouseholdProfile;
  plan: SmogPlan;
}
