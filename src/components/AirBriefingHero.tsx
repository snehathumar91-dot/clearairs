import type { ReactElement } from 'react';
import { HERO_COPY } from '../constants/copy.ts';
import type {
  AqiClassification,
  HouseholdProfile,
  ImpactSummary,
  LiveAirCheckResult,
  SmogPlan,
} from '../types/air.ts';
import { formatAqiLabel, getAqiToneClass } from '../utils/aqiUtils.ts';
import { CompactAirSummary } from './CompactAirSummary.tsx';
import { HeroActionControls } from './HeroActionControls.tsx';
import { HeroVisualPanel } from './HeroVisualPanel.tsx';
import { ImpactKpiStrip } from './ImpactKpiStrip.tsx';
import { LiveAirBriefingCard } from './LiveAirBriefingCard.tsx';
import { AlertBanner } from './ui/AlertBanner.tsx';

interface AirBriefingHeroProps {
  compact?: boolean;
  profile: HouseholdProfile;
  plan: SmogPlan;
  aqiInfo: AqiClassification;
  impact: ImpactSummary;
  presetCities: string[];
  onSelectPresetCity: (city: string) => void;
  onOpenTailorModal: () => void;
  onOpenAssistant: () => void;
  onCheckLiveAir: () => void;
  liveAirLoading: boolean;
  liveAirError: string | null;
  liveAirResult: LiveAirCheckResult | null;
  onApplyLiveAqi: (aqi: number, pm25?: number | null) => void;
}

/**
 * Primary air-quality briefing hero with city presets, live air lookup, and KPI strip.
 */
export function AirBriefingHero(props: AirBriefingHeroProps): ReactElement {
  const { compact = false, profile, plan, aqiInfo, impact, onOpenAssistant } = props;

  if (compact) {
    return (
      <CompactAirSummary
        profile={profile}
        plan={plan}
        aqiInfo={aqiInfo}
        impact={impact}
        onOpenAssistant={onOpenAssistant}
      />
    );
  }

  return (
    <section aria-label="Air quality briefing" className="mx-auto max-w-6xl px-4 pt-8 pb-6 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div
              aria-live="polite"
              className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500"
            >
              <span className="text-slate-900">{profile.city}</span>
              <span className={`font-mono-tabular font-semibold ${getAqiToneClass(aqiInfo.tone)}`}>
                {formatAqiLabel(profile.aqi)}
              </span>
              <span className="font-mono-tabular">PM2.5 {profile.pm25} ug/m3</span>
              <span>{profile.householdType}</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl">
              {HERO_COPY.headline}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              {plan.cityBrief}
            </p>
            {props.liveAirError && <AlertBanner message={props.liveAirError} className="mt-3" />}
            {props.liveAirResult && (
              <LiveAirBriefingCard
                result={props.liveAirResult}
                onApplyLiveAqi={props.onApplyLiveAqi}
              />
            )}
          </div>

          <HeroActionControls
            presetCities={props.presetCities}
            activeCity={profile.city}
            liveAirLoading={props.liveAirLoading}
            onSelectPresetCity={props.onSelectPresetCity}
            onCheckLiveAir={props.onCheckLiveAir}
            onOpenAssistant={onOpenAssistant}
            onOpenTailorModal={props.onOpenTailorModal}
          />
        </div>

        <HeroVisualPanel
          city={profile.city}
          ventilationWindow={plan.ventilationWindow}
          ventilationRationale={plan.ventilationRationale}
        />
      </div>
      <ImpactKpiStrip impact={impact} aqiInfo={aqiInfo} />
    </section>
  );
}
