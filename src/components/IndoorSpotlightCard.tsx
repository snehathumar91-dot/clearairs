import { useState, type ReactElement } from 'react';
import { Wind } from 'lucide-react';
import { INDOOR_COPY } from '../constants/copy.ts';
import { DIY_FILTER_IMAGE_PATH, INDOOR_SPOTLIGHT_SPECS } from '../constants/options.ts';

interface IndoorSpotlightCardProps {
  city: string;
  ventilationWindow: string;
}

/**
 * Featured DIY MERV-13 scrubber engineering card serving as the primary h1 for the Indoor Air tab.
 */
export function IndoorSpotlightCard({
  city,
  ventilationWindow,
}: IndoorSpotlightCardProps): ReactElement {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-8 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:items-stretch">
      <div className="lg:col-span-5">
        <div className="h-56 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 lg:h-full">
          {!imgFailed ? (
            <img
              src={DIY_FILTER_IMAGE_PATH}
              alt={INDOOR_COPY.blueprintImgAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-slate-500">
              <Wind className="h-8 w-8 text-teal-700" aria-hidden="true" />
              <p className="mt-2 text-xs font-medium">{INDOOR_COPY.blueprintFallbackLabel}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-between lg:col-span-7">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{INDOOR_COPY.badgeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{city}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">Window timing {ventilationWindow}</span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900">
            {INDOOR_COPY.heading}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{INDOOR_COPY.description}</p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
          {INDOOR_SPOTLIGHT_SPECS.map((spec) => (
            <div key={spec.label}>
              <p className="text-xs text-slate-500">{spec.label}</p>
              <p
                className={`mt-0.5 font-mono-tabular text-sm font-semibold ${
                  spec.accent ? 'text-teal-800' : 'text-slate-900'
                }`}
              >
                {spec.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
