import { useState, type ReactElement } from 'react';
import { Globe, Loader2, MessageSquare, SlidersHorizontal, Wind } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../constants/options.ts';
import { ALERT_BANNER_CLASS, BTN_DARK, BTN_SECONDARY } from '../constants/uiStyles.ts';
import type {
  AqiClassification,
  HouseholdProfile,
  ImpactSummary,
  LiveAirCheckResult,
  SmogPlan,
} from '../types/air.ts';
import { formatAqiLabel, getAqiToneClass } from '../utils/aqiUtils.ts';
import { CompactAirSummary } from './CompactAirSummary.tsx';
import { ImpactKpiStrip } from './ImpactKpiStrip.tsx';
import { LiveAirBriefingCard } from './LiveAirBriefingCard.tsx';
import { SegmentedFilterBar } from './ui/SegmentedFilterBar.tsx';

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
  const {
    compact = false,
    profile,
    plan,
    aqiInfo,
    impact,
    presetCities,
    onSelectPresetCity,
    onOpenTailorModal,
    onOpenAssistant,
    onCheckLiveAir,
    liveAirLoading,
    liveAirError,
    liveAirResult,
    onApplyLiveAqi,
  } = props;
  const [imgFailed, setImgFailed] = useState(false);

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
              Navigate winter smog with measurable daily choices.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              {plan.cityBrief}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <SegmentedFilterBar
                label="Preset winter cities"
                options={presetCities}
                selected={profile.city}
                onSelect={onSelectPresetCity}
                activeTone="dark"
                matchCaseInsensitive
              />
              <button
                type="button"
                onClick={onCheckLiveAir}
                disabled={liveAirLoading}
                className={BTN_SECONDARY}
              >
                {liveAirLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Globe className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                )}
                <span>{liveAirLoading ? 'Checking Local Air...' : 'Check Live Local Air'}</span>
              </button>
            </div>
            {liveAirError && (
              <div role="alert" className={`${ALERT_BANNER_CLASS} mt-3`}>
                {liveAirError}
              </div>
            )}
            {liveAirResult && (
              <LiveAirBriefingCard result={liveAirResult} onApplyLiveAqi={onApplyLiveAqi} />
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
            <button type="button" onClick={onOpenAssistant} className={BTN_DARK}>
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Ask ClearAir Assistant</span>
            </button>
            <button
              type="button"
              onClick={onOpenTailorModal}
              className={`${BTN_SECONDARY} px-4 py-2.5 text-sm`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Edit Household Profile</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-200 lg:h-full lg:min-h-[300px]">
            {!imgFailed ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Bright winter living room with an air purifier and indoor plants beside tall windows"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-teal-50 p-6 text-slate-600">
                <Wind className="h-10 w-10 text-teal-700" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium">Protected Winter Indoor Microclimate</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent px-5 pt-12 pb-5 text-white">
              <p className="text-xs font-medium text-slate-200">
                Safest Ventilation Window · {profile.city}
              </p>
              <p className="mt-1 font-mono-tabular text-xl font-semibold tracking-tight text-white">
                {plan.ventilationWindow}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-100">
                {plan.ventilationRationale}
              </p>
            </div>
          </div>
        </div>
      </div>
      <ImpactKpiStrip impact={impact} aqiInfo={aqiInfo} />
    </section>
  );
}
