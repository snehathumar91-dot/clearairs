import type { ReactElement } from 'react';
import { PROFILE_BOUNDS } from '../constants/aqi.ts';
import {
  COMMUTE_MODES,
  HEATING_SOURCES,
  HOUSEHOLD_TYPES,
  SENSITIVITY_LEVELS,
} from '../constants/options.ts';
import { INPUT_BASE_CLASS } from '../constants/uiStyles.ts';
import type { CommuteMode, HeatingSource, HouseholdType, SensitivityLevel } from '../types/air.ts';
import { SelectField } from './SelectField.tsx';
import { FormInputField } from './ui/FormInputField.tsx';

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

interface TailorPlanFormFieldsProps {
  values: TailorFormValues;
  fieldErrors: Record<string, string>;
  onChange: <K extends keyof TailorFormValues>(field: K, value: TailorFormValues[K]) => void;
}

/**
 * Controlled form fields for household location, AQI, commute, fuel, and sensitivity inputs.
 */
export function TailorPlanFormFields({
  values,
  fieldErrors,
  onChange,
}: TailorPlanFormFieldsProps): ReactElement {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInputField
          id="profile-city"
          label="City or Neighborhood"
          type="text"
          value={values.city}
          error={fieldErrors.city}
          placeholder="e.g., Delhi NCR, Lahore, Milan"
          onChange={(v) => onChange('city', v)}
        />
        <FormInputField
          id="profile-aqi"
          label={`Current Local AQI (${PROFILE_BOUNDS.minAqi}–${PROFILE_BOUNDS.maxAqi})`}
          type="number"
          min={PROFILE_BOUNDS.minAqi}
          max={PROFILE_BOUNDS.maxAqi}
          value={values.aqi}
          error={fieldErrors.aqi}
          mono
          onChange={(v) => onChange('aqi', v)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          id="profile-household-type"
          label="Household Composition"
          value={values.householdType}
          options={HOUSEHOLD_TYPES}
          onChange={(v) => onChange('householdType', v)}
          className={INPUT_BASE_CLASS}
        />
        <FormInputField
          id="profile-size"
          label="Household Size (People)"
          type="number"
          min={PROFILE_BOUNDS.minHouseholdSize}
          max={PROFILE_BOUNDS.maxHouseholdSize}
          value={values.householdSize}
          error={fieldErrors.householdSize}
          mono
          onChange={(v) => onChange('householdSize', v)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          id="profile-commute"
          label="Primary Daily Commute"
          value={values.commuteMode}
          options={COMMUTE_MODES}
          onChange={(v) => onChange('commuteMode', v)}
          className={INPUT_BASE_CLASS}
        />
        <SelectField
          id="profile-heating"
          label="Heating & Cooking Fuel"
          value={values.heatingSource}
          options={HEATING_SOURCES}
          onChange={(v) => onChange('heatingSource', v)}
          className={INPUT_BASE_CLASS}
        />
      </div>

      <SelectField
        id="profile-sensitivity"
        label="Respiratory Sensitivity"
        value={values.sensitivity}
        options={SENSITIVITY_LEVELS}
        onChange={(v) => onChange('sensitivity', v)}
        className={INPUT_BASE_CLASS}
      />

      <div>
        <label htmlFor="profile-notes" className="block text-xs font-medium text-slate-700">
          Lifestyle & Schedule Notes (Optional)
        </label>
        <textarea
          id="profile-notes"
          rows={2}
          value={values.lifestyleNotes}
          onChange={(e) => onChange('lifestyleNotes', e.target.value)}
          placeholder="e.g., 7:30 AM school walk, ground floor apartment, toddler naps at noon..."
          className={INPUT_BASE_CLASS}
        />
      </div>
    </>
  );
}
