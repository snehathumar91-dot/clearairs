import React, { useEffect, useState, type ReactElement } from 'react';
import { Loader2 } from 'lucide-react';
import { PROFILE_BOUNDS } from '../constants/aqi.ts';
import { TAILOR_MODAL_COPY } from '../constants/copy.ts';
import { BTN_PRIMARY_TEAL, BTN_SECONDARY } from '../constants/uiStyles.ts';
import type { HouseholdProfile } from '../types/air.ts';
import { sanitizeInputText, validateProfileInput } from '../utils/sanitization.ts';
import {
  buildSubmittedProfile,
  toTailorFormValues,
  type TailorFormValues,
} from './tailorFormUtils.ts';
import { TailorPlanFormFields } from './TailorPlanFormFields.tsx';
import { AlertBanner } from './ui/AlertBanner.tsx';
import { DialogShell } from './ui/DialogShell.tsx';

interface TailorPlanModalProps {
  isOpen: boolean;
  initialProfile: HouseholdProfile;
  isGenerating: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (profile: HouseholdProfile) => Promise<void>;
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
      title={TAILOR_MODAL_COPY.title}
      subtitle={TAILOR_MODAL_COPY.subtitle}
      closeLabel={TAILOR_MODAL_COPY.closeAriaLabel}
      variant="modal"
    >
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <TailorPlanFormFields
          values={values}
          fieldErrors={fieldErrors}
          onChange={handleFieldChange}
        />
        {serverError && <AlertBanner message={serverError} />}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button type="button" onClick={onClose} className={`${BTN_SECONDARY} text-sm`}>
            {TAILOR_MODAL_COPY.cancelCta}
          </button>
          <button
            type="submit"
            disabled={isGenerating}
            className={`${BTN_PRIMARY_TEAL} px-5 text-sm`}
          >
            {isGenerating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>
              {isGenerating ? TAILOR_MODAL_COPY.submitBusy : TAILOR_MODAL_COPY.submitIdle}
            </span>
          </button>
        </div>
      </form>
    </DialogShell>
  );
}
