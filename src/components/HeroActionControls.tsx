import type { ReactElement } from 'react';
import { Globe, Loader2, MessageSquare, SlidersHorizontal } from 'lucide-react';
import { HERO_COPY } from '../constants/copy.ts';
import { BTN_DARK, BTN_SECONDARY } from '../constants/uiStyles.ts';
import { SegmentedFilterBar } from './ui/SegmentedFilterBar.tsx';

interface HeroActionControlsProps {
  presetCities: string[];
  activeCity: string;
  liveAirLoading: boolean;
  onSelectPresetCity: (city: string) => void;
  onCheckLiveAir: () => void;
  onOpenAssistant: () => void;
  onOpenTailorModal: () => void;
}

/**
 * Preset city switcher, live local air check button, and primary hero CTAs.
 */
export function HeroActionControls({
  presetCities,
  activeCity,
  liveAirLoading,
  onSelectPresetCity,
  onCheckLiveAir,
  onOpenAssistant,
  onOpenTailorModal,
}: HeroActionControlsProps): ReactElement {
  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <SegmentedFilterBar
          label="Preset winter cities"
          options={presetCities}
          selected={activeCity}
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
          <span>{liveAirLoading ? HERO_COPY.checkAirBusy : HERO_COPY.checkAirIdle}</span>
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
        <button type="button" onClick={onOpenAssistant} className={BTN_DARK}>
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>{HERO_COPY.askAssistantCta}</span>
        </button>
        <button
          type="button"
          onClick={onOpenTailorModal}
          className={`${BTN_SECONDARY} px-4 py-2.5 text-sm`}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>{HERO_COPY.editProfileCta}</span>
        </button>
      </div>
    </>
  );
}
