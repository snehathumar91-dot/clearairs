import { DEFAULT_FALLBACK_AQI } from '../constants/options.ts';
import { CITY_PRESETS, DEFAULT_CITY_NAME } from '../constants/presets.ts';
import type { HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air.ts';
import { estimatePm25FromAqi } from '../utils/aqiUtils.ts';
import { isSafeHttpUrl, sanitizeInputText, sanitizeProfileInput } from '../utils/sanitization.ts';
import { postJson } from './airApi.ts';

function buildFallbackAirCheck(city: string, fallbackAqi?: number): LiveAirCheckResult {
  const aqi = fallbackAqi ?? DEFAULT_FALLBACK_AQI;
  return {
    city,
    summary: `Live lookup is temporarily unavailable. Using local guidance for ${city} based on AQI ${aqi}.`,
    estimatedAqi: aqi,
    estimatedPm25: estimatePm25FromAqi(aqi),
    inversionNote:
      'Keep exterior windows sealed during dawn/evening peaks and ventilate briefly mid-afternoon.',
    sources: [],
  };
}

/**
 * Generates a deterministic offline-safe fallback smog plan tailored to a household's
 * city and AQI when the live AI service is unavailable.
 */
export function buildFallbackSmogPlan(profile: HouseholdProfile): SmogPlan {
  const safeProfile = sanitizeProfileInput(profile);
  const matchingPreset =
    Object.values(CITY_PRESETS).find(
      (preset) => preset.profile.city.toLowerCase() === safeProfile.city.toLowerCase()
    ) ?? CITY_PRESETS[DEFAULT_CITY_NAME];

  const displayCity = safeProfile.city || matchingPreset.plan.city;
  return {
    ...matchingPreset.plan,
    city: displayCity,
    generatedAt: 'Offline Guidance Fallback',
    source: 'fallback',
    cityBrief: `Showing resilient winter smog guidance for ${displayCity} (AQI ${safeProfile.aqi}). Keep windows sealed during morning inversions, run indoor filtration, and use the afternoon thermal-lift window for brief cross-ventilation.`,
  };
}

/**
 * Requests a tailored household smog plan from the server Gemini endpoint,
 * sanitizing inputs and validating the returned plan structure.
 */
export async function generateTailoredPlan(
  profile: HouseholdProfile,
  options?: { allowFallback?: boolean; timeoutMs?: number }
): Promise<SmogPlan> {
  const safeProfile = sanitizeProfileInput(profile);
  try {
    const data = await postJson<{ plan?: SmogPlan }>(
      '/api/generate-plan',
      safeProfile,
      options?.timeoutMs
    );
    if (!data.plan || !Array.isArray(data.plan.routines)) {
      throw new Error('Server returned an incomplete smog plan.');
    }
    return data.plan;
  } catch (err) {
    if (options?.allowFallback) {
      return buildFallbackSmogPlan(safeProfile);
    }
    throw err;
  }
}

/**
 * Requests a grounded local air quality briefing for a city, filtering external URLs
 * and falling back safely when requested.
 */
export async function checkLocalAir(
  city: string,
  options?: { allowFallback?: boolean; fallbackAqi?: number; timeoutMs?: number }
): Promise<LiveAirCheckResult> {
  const cleanCity = sanitizeInputText(city, 100);
  if (cleanCity.length < 2) {
    throw new Error('Enter a valid city name (at least 2 characters).');
  }

  try {
    const data = await postJson<{ result?: LiveAirCheckResult }>(
      '/api/air-check',
      { city: cleanCity },
      options?.timeoutMs
    );
    if (!data.result || typeof data.result.summary !== 'string') {
      throw new Error('Server returned an incomplete air quality briefing.');
    }
    const safeSources = Array.isArray(data.result.sources)
      ? data.result.sources.filter((src) => Boolean(src?.uri && isSafeHttpUrl(src.uri)))
      : [];

    return {
      ...data.result,
      city: sanitizeInputText(data.result.city || cleanCity, 100),
      sources: safeSources,
    };
  } catch (err) {
    if (options?.allowFallback) {
      return buildFallbackAirCheck(cleanCity, options.fallbackAqi);
    }
    throw err;
  }
}

/**
 * Sends a sanitized household question to the ClearAir assistant endpoint.
 */
export async function askAssistant(
  question: string,
  profile: HouseholdProfile,
  adoptedTitles: string[],
  options?: { timeoutMs?: number }
): Promise<string> {
  const cleanQuestion = sanitizeInputText(question, 800);
  if (cleanQuestion.length < 3) {
    throw new Error('Enter at least 3 characters to ask the assistant.');
  }

  const safeProfile = sanitizeProfileInput(profile);
  const safeTitles = adoptedTitles
    .map((title) => sanitizeInputText(title, 120))
    .filter(Boolean)
    .slice(0, 20);

  const data = await postJson<{ answer?: unknown }>(
    '/api/assistant',
    { question: cleanQuestion, profile: safeProfile, adoptedTitles: safeTitles },
    options?.timeoutMs
  );

  if (typeof data.answer !== 'string' || data.answer.trim().length === 0) {
    throw new Error('Assistant returned an empty response. Please try again.');
  }

  return data.answer.trim();
}
