import { PROFILE_BOUNDS } from '../constants/aqi.ts';
import type { HouseholdProfile, ProfileValidationResult } from '../types/air.ts';

const HTML_ANGLE_REGEX = /[<>]/g;

function stripControlChars(value: string): string {
  let out = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    const isControl =
      code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127;
    if (!isControl) {
      out += value[i];
    }
  }
  return out;
}

/**
 * Strips ASCII control characters, angle brackets, and excess whitespace from user text.
 */
export function sanitizeInputText(raw: unknown, maxLength = 400): string {
  if (raw === null || raw === undefined) return '';
  const limit = Number.isFinite(maxLength) && maxLength > 0 ? Math.floor(maxLength) : 400;
  const str = typeof raw === 'string' ? raw : String(raw);
  return stripControlChars(str).replace(HTML_ANGLE_REGEX, '').trim().slice(0, limit);
}

/**
 * Validates that an external URL uses http/https and targets a non-private public host.
 */
export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates household profile fields against domain bounds and returns field-level errors.
 */
export function validateProfileInput(input: Partial<HouseholdProfile>): ProfileValidationResult {
  const errors: Record<string, string> = {};
  const city = sanitizeInputText(input.city, PROFILE_BOUNDS.maxCityLength);
  if (city.length < PROFILE_BOUNDS.minCityLength) {
    errors.city = `Enter a city or neighborhood (at least ${PROFILE_BOUNDS.minCityLength} characters).`;
  }

  const aqi = Number(input.aqi);
  if (!Number.isFinite(aqi) || aqi < PROFILE_BOUNDS.minAqi || aqi > PROFILE_BOUNDS.maxAqi) {
    errors.aqi = `Enter a valid AQI between ${PROFILE_BOUNDS.minAqi} and ${PROFILE_BOUNDS.maxAqi}.`;
  }

  const size = Number(input.householdSize);
  if (
    !Number.isFinite(size) ||
    size < PROFILE_BOUNDS.minHouseholdSize ||
    size > PROFILE_BOUNDS.maxHouseholdSize
  ) {
    errors.householdSize = `Household size must be between ${PROFILE_BOUNDS.minHouseholdSize} and ${PROFILE_BOUNDS.maxHouseholdSize} people.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Produces a sanitized copy of a household profile safe for API transport and prompts.
 */
export function sanitizeProfileInput(profile: HouseholdProfile): HouseholdProfile {
  const safeAqi = Number.isFinite(profile.aqi)
    ? Math.min(PROFILE_BOUNDS.maxAqi, Math.max(PROFILE_BOUNDS.minAqi, Math.round(profile.aqi)))
    : 150;
  const safeSize = Number.isFinite(profile.householdSize)
    ? Math.min(
        PROFILE_BOUNDS.maxHouseholdSize,
        Math.max(PROFILE_BOUNDS.minHouseholdSize, Math.round(profile.householdSize))
      )
    : 3;
  const safePm25 =
    Number.isFinite(profile.pm25) && profile.pm25 > 0 ? Math.round(profile.pm25 * 10) / 10 : 50;

  return {
    ...profile,
    city: sanitizeInputText(profile.city, PROFILE_BOUNDS.maxCityLength),
    aqi: safeAqi,
    pm25: safePm25,
    householdSize: safeSize,
    lifestyleNotes: sanitizeInputText(profile.lifestyleNotes, PROFILE_BOUNDS.maxNotesLength),
  };
}
