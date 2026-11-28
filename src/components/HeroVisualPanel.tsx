import { useState, type ReactElement } from 'react';
import { Wind } from 'lucide-react';
import { HERO_COPY } from '../constants/copy.ts';
import { HERO_IMAGE_PATH } from '../constants/options.ts';

interface HeroVisualPanelProps {
  city: string;
  ventilationWindow: string;
  ventilationRationale: string;
}

/**
 * Hero visual card displaying the indoor air microclimate photo and safest ventilation window.
 */
export function HeroVisualPanel({
  city,
  ventilationWindow,
  ventilationRationale,
}: HeroVisualPanelProps): ReactElement {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="lg:col-span-5">
      <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-200 lg:h-full lg:min-h-[300px]">
        {!imgFailed ? (
          <img
            src={HERO_IMAGE_PATH}
            alt={HERO_COPY.heroImgAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-teal-50 p-6 text-slate-600">
            <Wind className="h-10 w-10 text-teal-700" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium">{HERO_COPY.heroFallbackLabel}</p>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent px-5 pt-12 pb-5 text-white">
          <p className="text-xs font-medium text-slate-200">Safest Ventilation Window · {city}</p>
          <p className="mt-1 font-mono-tabular text-xl font-semibold tracking-tight text-white">
            {ventilationWindow}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-100">{ventilationRationale}</p>
        </div>
      </div>
    </div>
  );
}
