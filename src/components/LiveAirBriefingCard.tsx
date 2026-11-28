import type { ReactElement } from 'react';
import { ExternalLink } from 'lucide-react';
import { FOCUS_RING_TEAL_TIGHT } from '../constants/uiStyles.ts';
import type { LiveAirCheckResult } from '../types/air.ts';
import { isSafeHttpUrl } from '../utils/sanitization.ts';

interface LiveAirBriefingCardProps {
  result: LiveAirCheckResult;
  onApplyLiveAqi: (aqi: number, pm25?: number | null) => void;
}

/**
 * Renders the grounded local air quality briefing returned by `/api/air-check`,
 * verifying external source links before rendering.
 */
export function LiveAirBriefingCard({
  result,
  onApplyLiveAqi,
}: LiveAirBriefingCardProps): ReactElement {
  const safeSources = result.sources.filter((src) => isSafeHttpUrl(src.uri));
  const liveAqi = result.estimatedAqi;

  return (
    <div
      aria-live="polite"
      className="mt-3 rounded-lg border border-teal-200 bg-teal-50/60 p-3.5 text-xs text-slate-700"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-slate-900">Live Air Briefing · {result.city}</span>
        {liveAqi !== null && (
          <button
            type="button"
            onClick={() => onApplyLiveAqi(liveAqi, result.estimatedPm25)}
            className={`rounded font-medium text-teal-800 underline underline-offset-2 hover:text-teal-950 ${FOCUS_RING_TEAL_TIGHT}`}
          >
            Sync AQI {liveAqi} to Plan
          </button>
        )}
      </div>
      <p className="mt-1.5 leading-relaxed text-slate-700">{result.summary}</p>
      {safeSources.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-teal-200/70 pt-2">
          <span className="text-slate-500">Sources:</span>
          {safeSources.map((src) => (
            <a
              key={src.uri}
              href={src.uri}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 rounded text-teal-800 hover:underline ${FOCUS_RING_TEAL_TIGHT}`}
            >
              <span className="max-w-[180px] truncate">{src.title}</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
