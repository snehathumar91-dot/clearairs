import React, { useEffect, useState, type ReactElement } from 'react';
import { Loader2 } from 'lucide-react';
import { PROFILE_BOUNDS } from '../constants/aqi.ts';
import { ALERT_BANNER_CLASS, BTN_PRIMARY_TEAL, BTN_SECONDARY } from '../constants/uiStyles.ts';
import type { HouseholdProfile } from '../types/air.ts';
import { estimatePm25FromAqi } from '../utils/aqiUtils.ts';
import { sanitizeInputText, validateProfileInput } from '../utils/sanitization.ts';
import { TailorPlanFormFields, type TailorFormValues } from './TailorPlanFormFields.tsx';
import { DialogShell } from './ui/DialogShell.tsx';

interface TailorPlanModalProps {
  isOpen: boolean;
  initialProfile: HouseholdProfile;
  isGenerating: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (profile: HouseholdProfile) => Promise<void>;
}

function toTailorFormValues(profile: HouseholdProfile): TailorFormValues {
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

function buildSubmittedProfile(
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

/**
 * Accessible modal dialog allowing households to customize their city, AQI,
 * commute, and heating fuel to generate a tailored winter smog plan.
 */
export function TailorPlanModal({
  isOpen,
  initialProfile,
  isGenerating,
  serverError,
  onClose,
  onSubmit,
}: TailorPlanModalProps): ReactElement | null {
  const [values, setValues] = useState<TailorFormValues>(() => toTailorFormValues(initialProfile));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setValues(toTailorFormValues(initialProfile));
      setFieldErrors({});
    }
  }, [isOpen, initialProfile]);

  const handleFieldChange = <K extends keyof TailorFormValues>(
    field: K,
    value: TailorFormValues[K]
  ): void => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (isGenerating) return;
    const cleanCity = sanitizeInputText(values.city, PROFILE_BOUNDS.maxCityLength);
    const numericAqi = Number(values.aqi);
    const numericSize = Number(values.householdSize);
    const check = validateProfileInput({
      city: cleanCity,
      aqi: numericAqi,
      householdSize: numericSize,
    });

    if (!check.valid) {
      setFieldErrors(check.errors);
      return;
    }
    setFieldErrors({});
    await onSubmit(buildSubmittedProfile(values, cleanCity, numericAqi, numericSize));
  };

  return (
    <DialogShell
      isOpen={isOpen}
      onClose={onClose}
      titleId="tailor-modal-title"
      title="Tailor Your Household Smog Plan"
      subtitle="ClearAir generates a custom routine, indoor filtration guide, and impact ledger for your location and lifestyle."
      closeLabel="Close tailor plan dialog"
      variant="modal"
    >
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <TailorPlanFormFields
          values={values}
          fieldErrors={fieldErrors}
          onChange={handleFieldChange}
        />
        {serverError && (
          <div role="alert" className={ALERT_BANNER_CLASS}>
            {serverError}
          </div>
        )}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button type="button" onClick={onClose} className={`${BTN_SECONDARY} text-sm`}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={isGenerating}
            className={`${BTN_PRIMARY_TEAL} px-5 text-sm`}
          >
            {isGenerating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{isGenerating ? 'Generating AI Plan...' : 'Generate Tailored Plan'}</span>
          </button>
        </div>
      </form>
    </DialogShell>
  );
}
