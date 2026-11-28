import { useMemo } from 'react';
import type {
  AqiClassification,
  HouseholdProfile,
  ImpactLedgerItem,
  ImpactSummary,
  SmogPlan,
} from '../types/air.ts';
import { classifyAqi } from '../utils/aqiUtils.ts';
import { buildImpactLedgerItems, calculateHouseholdImpact } from '../utils/impactCalculator.ts';

export interface AqiImpactState {
  aqiClassification: AqiClassification;
  ledgerItems: ImpactLedgerItem[];
  impactSummary: ImpactSummary;
}

/**
 * Computes memoized AQI severity classification, unified ledger items, and cumulative
 * household exposure/emission savings from the active plan and adopted choices.
 */
export function useAqiImpact(
  profile: HouseholdProfile,
  plan: SmogPlan,
  adoptedIds: string[]
): AqiImpactState {
  const aqiClassification = useMemo(() => classifyAqi(profile.aqi), [profile.aqi]);

  const ledgerItems = useMemo(
    () => buildImpactLedgerItems(plan.routines, plan.iaqHacks, plan.swaps),
    [plan.routines, plan.iaqHacks, plan.swaps]
  );

  const impactSummary = useMemo(
    () => calculateHouseholdImpact(profile.pm25, ledgerItems, adoptedIds),
    [profile.pm25, ledgerItems, adoptedIds]
  );

  return {
    aqiClassification,
    ledgerItems,
    impactSummary,
  };
}
