import { PROFILE_BOUNDS } from '../constants/aqi.ts';
import type {
  CommuteMode,
  HeatingSource,
  HouseholdProfile,
  HouseholdType,
  SensitivityLevel,
} from '../types/air.ts';
import { estimatePm25FromAqi } from '../utils/aqiUtils.ts';
import { sanitizeInputText } from '../utils/sanitization.ts';

/** Controlled string values for the household tailor form. */
export interface TailorFormValues {
  city: string;
  aqi: string;
  householdType: HouseholdType;
  householdSize: string;
  commuteMode: CommuteMode;
  heatingSource: HeatingSource;
  sensitivity: SensitivityLevel;
  lifestyleNotes: string;
}

/** Converts a typed HouseholdProfile into controlled form values. */
export function toTailorFormValues(profile: HouseholdProfile): TailorFormValues {
  return {
    city: profile.city,
    aqi: String(profile.aqi),
    householdType: profile.householdType,
    householdSize: String(profile.householdSize),
    commuteMode: profile.commuteMode,
    heatingSource: profile.heatingSource,
    sensitivity: profile.sensitivity,
    lifestyleNotes: profile.lifestyleNotes,
  };
}

/** Converts validated form strings into a sanitized HouseholdProfile payload. */
export function buildSubmittedProfile(
  values: TailorFormValues,
  cleanCity: string,
  numericAqi: number,
  numericSize: number
): HouseholdProfile {
  return {
    city: cleanCity,
    aqi: Math.round(numericAqi),
    pm25: estimatePm25FromAqi(numericAqi),
    householdType: values.householdType,
    householdSize: Math.round(numericSize),
    commuteMode: values.commuteMode,
    heatingSource: values.heatingSource,
    sensitivity: values.sensitivity,
    lifestyleNotes: sanitizeInputText(values.lifestyleNotes, PROFILE_BOUNDS.maxNotesLength),
  };
}
