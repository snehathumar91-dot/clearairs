import { useCallback, useEffect, useMemo, useState } from 'react';
import { CITY_PRESETS, getStarterAdoptedIds } from '../constants/presets.ts';
import type {
  AqiClassification,
  ChatMessage,
  HouseholdProfile,
  ImpactLedgerItem,
  ImpactSummary,
  LiveAirCheckResult,
  SmogPlan,
} from '../types/air.ts';
import { estimatePm25FromAqi } from '../utils/aqiUtils.ts';
import { useAqiImpact } from './useAqiImpact.ts';
import { useWorkspaceAiActions } from './useWorkspaceAiActions.ts';
import { loadWorkspaceState, saveWorkspaceState } from './workspaceStorage.ts';

/** Explicit contract returned by `useClearAirWorkspace`. */
export interface ClearAirWorkspace {
  profile: HouseholdProfile;
  plan: SmogPlan;
  adoptedIds: string[];
  aqiClassification: AqiClassification;
  ledgerItems: ImpactLedgerItem[];
  impactSummary: ImpactSummary;
  isGeneratingPlan: boolean;
  planError: string | null;
  setPlanError: (err: string | null) => void;
  messages: ChatMessage[];
  isSendingChat: boolean;
  chatError: string | null;
  setChatError: (err: string | null) => void;
  liveAirLoading: boolean;
  liveAirError: string | null;
  liveAirResult: LiveAirCheckResult | null;
  toggleAdopt: (id: string) => void;
  adoptAll: () => void;
  clearAdopted: () => void;
  selectPresetCity: (cityName: string) => void;
  generatePlan: (nextProfile: HouseholdProfile) => Promise<boolean>;
  checkLiveAir: () => Promise<void>;
  applyLiveAqi: (aqi: number, pm25?: number | null) => void;
  sendAssistantQuestion: (question: string) => Promise<void>;
}

/**
 * Central React hook managing ClearAir household state, persistence, AQI impact math,
 * and deduplicated AI service requests.
 */
export function useClearAirWorkspace(): ClearAirWorkspace {
  const initial = useMemo(() => loadWorkspaceState(), []);
  const [profile, setProfile] = useState<HouseholdProfile>(initial.profile);
  const [plan, setPlan] = useState<SmogPlan>(initial.plan);
  const [adoptedIds, setAdoptedIds] = useState<string[]>(initial.adoptedIds);

  useEffect(() => {
    saveWorkspaceState({ profile, plan, adoptedIds });
  }, [profile, plan, adoptedIds]);

  const { aqiClassification, ledgerItems, impactSummary } = useAqiImpact(profile, plan, adoptedIds);

  const onApplyGeneratedPlan = useCallback(
    (nextProfile: HouseholdProfile, nextPlan: SmogPlan, starterIds: string[]): void => {
      setProfile(nextProfile);
      setPlan(nextPlan);
      setAdoptedIds(starterIds);
    },
    []
  );

  const aiActions = useWorkspaceAiActions({
    profile,
    ledgerItems,
    adoptedIds,
    onApplyGeneratedPlan,
  });

  const toggleAdopt = useCallback((id: string): void => {
    setAdoptedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const adoptAll = useCallback((): void => {
    setAdoptedIds(ledgerItems.map((item) => item.id));
  }, [ledgerItems]);

  const clearAdopted = useCallback((): void => {
    setAdoptedIds([]);
  }, []);

  const selectPresetCity = useCallback(
    (cityName: string): void => {
      const preset = CITY_PRESETS[cityName];
      if (!preset) return;
      setProfile(preset.profile);
      setPlan(preset.plan);
      aiActions.clearLiveAirState();
      setAdoptedIds(getStarterAdoptedIds(preset.plan));
    },
    [aiActions]
  );

  const applyLiveAqi = useCallback((aqi: number, pm25?: number | null): void => {
    setProfile((prev) => ({
      ...prev,
      aqi: Math.round(aqi),
      pm25: pm25 && pm25 > 0 ? pm25 : estimatePm25FromAqi(aqi),
    }));
  }, []);

  return {
    profile,
    plan,
    adoptedIds,
    aqiClassification,
    ledgerItems,
    impactSummary,
    ...aiActions,
    toggleAdopt,
    adoptAll,
    clearAdopted,
    selectPresetCity,
    applyLiveAqi,
  };
}
