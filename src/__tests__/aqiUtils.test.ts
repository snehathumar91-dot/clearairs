import { describe, expect, it } from 'vitest';
import { CITY_PRESETS } from '../constants/presets.ts';
import type { IaqHack, RoutineStep, SustainableSwap } from '../types/air.ts';
import {
  classifyAqi,
  estimatePm25FromAqi,
  formatAqiLabel,
  getAqiToneClass,
} from '../utils/aqiUtils.ts';
import {
  buildImpactLedgerItems,
  calculateHouseholdImpact,
  filterRoutines,
  formatMonthlySootGrams,
} from '../utils/impactCalculator.ts';
import {
  isSafeHttpUrl,
  sanitizeInputText,
  sanitizeProfileInput,
  validateProfileInput,
} from '../utils/sanitization.ts';

describe('aqiUtils & impactCalculator', () => {
  it('categorizes AQI across standard tiers and edge cases (0, negative, >500, NaN)', () => {
    expect(classifyAqi(0).label).toBe('Good');
    expect(classifyAqi(-25).label).toBe('Good');
    expect(classifyAqi(Number.NaN).label).toBe('Good');
    expect(classifyAqi(88).label).toBe('Moderate');
    expect(classifyAqi(135).label).toBe('Sensitive Groups');
    expect(classifyAqi(180).label).toBe('Unhealthy');
    expect(classifyAqi(265).label).toBe('Very Unhealthy');
    expect(classifyAqi(340).label).toBe('Hazardous');
    expect(classifyAqi(850).label).toBe('Hazardous');
    expect(formatAqiLabel(-10)).toBe('AQI 0 (Good)');
    expect(getAqiToneClass('severe')).toBe('text-rose-700');
  });

  it('estimates PM2.5 monotonically and handles edge cases safely', () => {
    expect(estimatePm25FromAqi(0)).toBe(0);
    expect(estimatePm25FromAqi(-15)).toBe(0);
    expect(estimatePm25FromAqi(Number.NaN)).toBe(0);
    expect(estimatePm25FromAqi(50)).toBe(12);
    expect(estimatePm25FromAqi(150)).toBeGreaterThan(50);
    expect(estimatePm25FromAqi(150)).toBeLessThanOrEqual(56);
    expect(estimatePm25FromAqi(700)).toBe(500.4);
  });

  it('calculates multiplicative indoor PM2.5 reduction capped at 92% and CO2 savings', () => {
    const routines: RoutineStep[] = [
      {
        id: 'r1',
        timeBlock: 'Morning',
        category: 'Commute',
        title: 'Metro commute',
        action: 'Use rail instead of solo car.',
        directImpactExplanation: 'Cuts tailpipe NOx and CO2.',
        co2SavedKgPerDay: 2.4,
        pm25AvoidedGramsPerDay: 1.2,
        indoorPm25ReductionPct: 0,
      },
    ];
    const hacks: IaqHack[] = [
      {
        id: 'h1',
        title: 'Corsi-Rosenthal Box',
        costTier: 'DIY',
        roomFocus: 'Living Room',
        steps: 'Assemble 4 MERV-13 filters.',
        scienceMechanism: 'Captures fine soot.',
        indoorPm25ReductionPct: 60,
        co2SavedKgPerDay: 0.1,
        pm25AvoidedGramsPerDay: 0.2,
      },
      {
        id: 'h2',
        title: 'Window Weatherstripping',
        costTier: 'Low Cost',
        roomFocus: 'Bedrooms',
        steps: 'Seal window gaps.',
        scienceMechanism: 'Blocks winter infiltration.',
        indoorPm25ReductionPct: 60,
        co2SavedKgPerDay: 0.5,
        pm25AvoidedGramsPerDay: 0.1,
      },
      {
        id: 'h3',
        title: 'Exhaust Hood',
        costTier: 'Free',
        roomFocus: 'Kitchen',
        steps: 'Vent cooking steam.',
        scienceMechanism: 'Removes cooking aerosols.',
        indoorPm25ReductionPct: 60,
        co2SavedKgPerDay: 0.2,
        pm25AvoidedGramsPerDay: 0.3,
      },
    ];
    const swaps: SustainableSwap[] = [];

    const items = buildImpactLedgerItems(routines, hacks, swaps);
    const summary = calculateHouseholdImpact(200, items, ['r1', 'h1', 'h2', 'h3']);

    expect(summary.adoptedCount).toBe(4);
    expect(summary.dailyCo2SavedKg).toBe(3.2);
    expect(summary.monthlyCo2SavedKg).toBe(96);
    expect(summary.indoorPm25ReductionPct).toBe(92);
    expect(summary.baselineIndoorPm25).toBe(130);
    expect(summary.projectedIndoorPm25).toBe(10.4);
    expect(formatMonthlySootGrams(summary.dailyPm25AvoidedGrams)).toBe('54.0 g / month');
  });

  it('handles NaN and negative outdoor PM2.5 inputs in impact calculator', () => {
    const summary = calculateHouseholdImpact(Number.NaN, [], []);
    expect(summary.baselineIndoorPm25).toBe(32.5);
    expect(summary.projectedIndoorPm25).toBe(32.5);
    expect(formatMonthlySootGrams(Number.NaN)).toBe('0.0 g / month');
  });

  it('filters routines by time block and search term', () => {
    const delhiRoutines = CITY_PRESETS['Delhi NCR'].plan.routines;
    expect(filterRoutines(delhiRoutines, 'Morning', '').length).toBe(2);
    expect(filterRoutines(delhiRoutines, 'All', 'inversion').length).toBeGreaterThanOrEqual(1);
    expect(filterRoutines(delhiRoutines, 'Evening', 'nonexistent-query').length).toBe(0);
  });

  it('sanitizes text, validates URLs, and rejects invalid household inputs', () => {
    expect(sanitizeInputText('  <script>Delhi\u0000 NCR</script>  ', 40)).toBe(
      'scriptDelhi NCR/script'
    );
    expect(sanitizeInputText('', 20)).toBe('');
    expect(sanitizeInputText(null, 20)).toBe('');

    expect(isSafeHttpUrl('https://aqicn.org/city/delhi/')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('http://127.0.0.1/admin')).toBe(false);
    expect(isSafeHttpUrl('http://169.254.169.254/latest')).toBe(false);

    const invalid = validateProfileInput({ city: ' ', aqi: Number.NaN, householdSize: -1 });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.city).toBeTruthy();
    expect(invalid.errors.aqi).toBeTruthy();
    expect(invalid.errors.householdSize).toBeTruthy();

    const sanitized = sanitizeProfileInput({
      ...CITY_PRESETS['Delhi NCR'].profile,
      city: '  Lahore\u0000  ',
      aqi: 1400,
      householdSize: 0,
    });
    expect(sanitized.city).toBe('Lahore');
    expect(sanitized.aqi).toBe(999);
    expect(sanitized.householdSize).toBe(1);
  });

  it('validates all city presets have complete sections and unique IDs', () => {
    for (const [name, preset] of Object.entries(CITY_PRESETS)) {
      expect(validateProfileInput(preset.profile).valid, `${name} profile valid`).toBe(true);
      const ledger = buildImpactLedgerItems(
        preset.plan.routines,
        preset.plan.iaqHacks,
        preset.plan.swaps
      );
      expect(new Set(ledger.map((i) => i.id)).size).toBe(ledger.length);
    }
  });
});
