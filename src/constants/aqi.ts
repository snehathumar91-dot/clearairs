import type { AqiClassification } from '../types/air.ts';

/** US EPA AQI breakpoints mapping [iLow, iHigh, pmLow, pmHigh]. */
export const EPA_PM25_BREAKPOINTS: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 50, 0, 12.0],
  [51, 100, 12.1, 35.4],
  [101, 150, 35.5, 55.4],
  [151, 200, 55.5, 150.4],
  [201, 300, 150.5, 250.4],
  [301, 500, 250.5, 500.4],
];

/** Ordered AQI severity thresholds with guidance copy. */
export const AQI_THRESHOLDS: ReadonlyArray<{
  maxAqi: number;
  classification: AqiClassification;
}> = [
  {
    maxAqi: 50,
    classification: {
      label: 'Good',
      tone: 'good',
      guidance: 'Outdoor ventilation is safe throughout daylight hours.',
    },
  },
  {
    maxAqi: 100,
    classification: {
      label: 'Moderate',
      tone: 'moderate',
      guidance: 'Sensitive individuals should limit prolonged heavy exertion near traffic.',
    },
  },
  {
    maxAqi: 150,
    classification: {
      label: 'Sensitive Groups',
      tone: 'caution',
      guidance: 'Children, seniors, and asthma households should shorten outdoor rush-hour trips.',
    },
  },
  {
    maxAqi: 200,
    classification: {
      label: 'Unhealthy',
      tone: 'alert',
      guidance: 'Keep windows sealed during morning inversion; run indoor filtration.',
    },
  },
  {
    maxAqi: 300,
    classification: {
      label: 'Very Unhealthy',
      tone: 'severe',
      guidance: 'Shift exercise indoors, wear N95/FFP2 masks outside, and avoid combustion.',
    },
  },
];

/** Hazardous tier classification applied above AQI 300. */
export const HAZARDOUS_CLASSIFICATION: AqiClassification = {
  label: 'Hazardous',
  tone: 'severe',
  guidance: 'Strict indoor shelter recommended with continuous HEPA/MERV-13 filtration.',
};

/** Fraction of ambient outdoor PM2.5 that infiltrates unfiltered winter homes. */
export const INDOOR_INFILTRATION_RATIO = 0.65;

/** Realistic physical ceiling (%) for combined indoor particulate filtration. */
export const MAX_INDOOR_REDUCTION_PCT = 92;

/** Maximum per-item indoor PM2.5 reduction percentage used in calculations. */
export const MAX_SINGLE_ITEM_REDUCTION_PCT = 90;

/** Minimum outdoor PM2.5 floor (ug/m3) to avoid zero-division or negative baselines. */
export const MIN_OUTDOOR_PM25_UG_M3 = 5;

/** Fallback outdoor PM2.5 (ug/m3) when invalid values are passed. */
export const DEFAULT_OUTDOOR_PM25_UG_M3 = 50;

/** Monthly CO2e absorption per urban tree-month (kg). */
export const TREE_MONTHLY_CO2_KG = 1.8;

/** Validation bounds for household profile fields. */
export const PROFILE_BOUNDS = {
  minCityLength: 2,
  maxCityLength: 100,
  minAqi: 10,
  maxAqi: 999,
  minHouseholdSize: 1,
  maxHouseholdSize: 20,
  maxNotesLength: 400,
} as const;
