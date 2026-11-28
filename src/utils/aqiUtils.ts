import {
  AQI_THRESHOLDS,
  EPA_PM25_BREAKPOINTS,
  HAZARDOUS_CLASSIFICATION,
} from '../constants/aqi.ts';
import type { AqiClassification, AqiTone } from '../types/air.ts';

/**
 * Classifies an AQI number into an EPA-aligned severity tier and protective guidance.
 * Clamps negative, NaN, and >500 inputs safely.
 */
export function classifyAqi(aqi: number): AqiClassification {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, Math.round(aqi)) : 0;
  for (const threshold of AQI_THRESHOLDS) {
    if (safeAqi <= threshold.maxAqi) {
      return threshold.classification;
    }
  }
  return HAZARDOUS_CLASSIFICATION;
}

/**
 * Converts an AQI reading into an estimated PM2.5 concentration (ug/m3)
 * using piecewise-linear US EPA breakpoints.
 */
export function estimatePm25FromAqi(aqi: number): number {
  if (!Number.isFinite(aqi) || aqi <= 0) {
    return 0;
  }
  const clamped = Math.min(500, Math.round(aqi));
  for (const [iLow, iHigh, cLow, cHigh] of EPA_PM25_BREAKPOINTS) {
    if (clamped >= iLow && clamped <= iHigh) {
      const pm = ((clamped - iLow) / (iHigh - iLow || 1)) * (cHigh - cLow) + cLow;
      return Math.round(pm * 10) / 10;
    }
  }
  return 500.4;
}

/**
 * Maps an AQI severity tone to an accessible Tailwind text color token.
 */
export function getAqiToneClass(tone: AqiTone): string {
  switch (tone) {
    case 'good':
      return 'text-emerald-700';
    case 'moderate':
      return 'text-amber-700';
    case 'caution':
      return 'text-amber-800';
    case 'alert':
    case 'severe':
      return 'text-rose-700';
  }
}

/**
 * Formats an AQI reading and severity label for display.
 */
export function formatAqiLabel(aqi: number): string {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, Math.round(aqi)) : 0;
  const { label } = classifyAqi(safeAqi);
  return `AQI ${safeAqi} (${label})`;
}
