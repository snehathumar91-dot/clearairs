import { PROFILE_BOUNDS } from '../constants/aqi.ts';
import {
  COMMUTE_MODES,
  HEATING_SOURCES,
  HOUSEHOLD_TYPES,
  SENSITIVITY_LEVELS,
} from '../constants/options.ts';
import type { HouseholdProfile } from '../types/air.ts';
import { sanitizeInputText, validateProfileInput } from '../utils/sanitization.ts';

const MAX_QUESTION_LENGTH = 800;
const MIN_QUESTION_LENGTH = 3;
const MAX_ADOPTED_TITLES = 20;
const MAX_TITLE_LENGTH = 120;
const DEFAULT_PM25 = 50;

/** Discriminated validation outcome returned by request body parsers. */
export type ValidationOutcome<T> =
  { ok: true; data: T } | { ok: false; error: string; details?: Record<string, string> };

/** Validated assistant request payload. */
export interface AssistantRequestPayload {
  question: string;
  profile: HouseholdProfile;
  adoptedTitles: string[];
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pickEnumValue<T extends string>(raw: unknown, allowed: ReadonlyArray<T>, fallback: T): T {
  return typeof raw === 'string' && allowed.includes(raw as T) ? (raw as T) : fallback;
}

function normalizeProfileRecord(raw: Record<string, unknown>, cleanCity: string): HouseholdProfile {
  const pm25Raw = Number(raw.pm25);
  return {
    city: cleanCity,
    aqi: Math.round(Number(raw.aqi)),
    pm25: Number.isFinite(pm25Raw) && pm25Raw > 0 ? pm25Raw : DEFAULT_PM25,
    householdType: pickEnumValue(raw.householdType, HOUSEHOLD_TYPES, 'Parents & Young Kids'),
    householdSize: Math.round(Number(raw.householdSize)),
    commuteMode: pickEnumValue(raw.commuteMode, COMMUTE_MODES, 'Car / SUV'),
    heatingSource: pickEnumValue(raw.heatingSource, HEATING_SOURCES, 'Natural Gas'),
    sensitivity: pickEnumValue(raw.sensitivity, SENSITIVITY_LEVELS, 'Standard'),
    lifestyleNotes: sanitizeInputText(raw.lifestyleNotes, PROFILE_BOUNDS.maxNotesLength),
  };
}

/**
 * Validates and sanitizes an incoming `/api/generate-plan` request body.
 */
export function parseGeneratePlanRequest(body: unknown): ValidationOutcome<HouseholdProfile> {
  if (!isPlainRecord(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const cleanCity = sanitizeInputText(body.city, PROFILE_BOUNDS.maxCityLength);
  const validation = validateProfileInput({
    city: cleanCity,
    aqi: Number(body.aqi),
    householdSize: Number(body.householdSize),
  });
  if (!validation.valid) {
    return {
      ok: false,
      error: 'Invalid household profile input.',
      details: validation.errors,
    };
  }
  return { ok: true, data: normalizeProfileRecord(body, cleanCity) };
}

/**
 * Validates and sanitizes an incoming `/api/air-check` request body.
 */
export function parseAirCheckRequest(body: unknown): ValidationOutcome<{ city: string }> {
  if (!isPlainRecord(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const city = sanitizeInputText(body.city, PROFILE_BOUNDS.maxCityLength);
  if (city.length < PROFILE_BOUNDS.minCityLength) {
    return { ok: false, error: 'Please provide a valid city name (2–100 chars).' };
  }
  return { ok: true, data: { city } };
}

/**
 * Validates and sanitizes an incoming `/api/assistant` request body.
 */
export function parseAssistantRequest(body: unknown): ValidationOutcome<AssistantRequestPayload> {
  if (!isPlainRecord(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const question = sanitizeInputText(body.question, MAX_QUESTION_LENGTH);
  if (question.length < MIN_QUESTION_LENGTH) {
    return { ok: false, error: 'Enter a question between 3 and 800 characters.' };
  }
  const profileCheck = parseGeneratePlanRequest(body.profile);
  if (!profileCheck.ok) {
    return { ok: false, error: 'Invalid or missing active household profile.' };
  }
  const adoptedTitles = Array.isArray(body.adoptedTitles)
    ? body.adoptedTitles
        .map((t: unknown) => sanitizeInputText(t, MAX_TITLE_LENGTH))
        .filter(Boolean)
        .slice(0, MAX_ADOPTED_TITLES)
    : [];

  return {
    ok: true,
    data: { question, profile: profileCheck.data, adoptedTitles },
  };
}
