import type { CityPreset } from '../types/air.ts';

/** Complete preset winter smog configuration for Milan. */
export const MILAN_PRESET: CityPreset = {
  profile: {
    city: 'Milan',
    aqi: 142,
    pm25: 52.1,
    householdType: 'Multi-Gen with Seniors',
    householdSize: 3,
    commuteMode: 'Public Transit',
    heatingSource: 'Natural Gas',
    sensitivity: 'Young Infants / Seniors',
    lifestyleNotes: 'Po Valley winter stagnation; caring for elderly parent.',
  },
  plan: {
    city: 'Milan',
    generatedAt: 'Preset Po Valley Plan',
    source: 'preset',
    cityBrief:
      'High humidity and stagnant Po Valley winds raise secondary particulate formation. Keeping senior bedrooms sealed during evening traffic peaks and avoiding pellet/wood stoves keeps indoor exposure low while transit habits keep district emissions down.',
    ventilationWindow: '12:30 – 14:30',
    ventilationRationale:
      'Solar heating briefly disperses surface fog and lowers afternoon street-canyon concentrations.',
    routines: [
      {
        id: 'mil-r1',
        timeBlock: 'Morning',
        category: 'Outdoor Timing',
        title: 'Shift senior morning walks to 13:00–14:30',
        action:
          'Reschedule morning errands and park walks for elderly relatives from 08:30 to early afternoon when street-canyon NO2 drops.',
        directImpactExplanation:
          'Avoids peak commuter diesel and cold-boiler plumes trapped under morning valley fog.',
        co2SavedKgPerDay: 0.2,
        pm25AvoidedGramsPerDay: 0.1,
        indoorPm25ReductionPct: 28,
      },
      {
        id: 'mil-r2',
        timeBlock: 'Midday',
        category: 'Indoor Air',
        title: 'Targeted 10-minute shock ventilation at 13:00',
        action:
          'Open windows wide for 10 minutes rather than leaving tilt-windows cracked all day, then seal and run HEPA purifier.',
        directImpactExplanation:
          'Shock ventilation refreshes oxygen rapidly without chilling interior walls or letting evening smog seep in continuously.',
        co2SavedKgPerDay: 0.8,
        pm25AvoidedGramsPerDay: 0.2,
        indoorPm25ReductionPct: 24,
      },
      {
        id: 'mil-r3',
        timeBlock: 'Evening',
        category: 'Energy',
        title: 'Lower radiator setpoint to 19°C and bleed radiators',
        action:
          'Bleed trapped air from hydronic radiators and keep living spaces at 19°C rather than 22°C.',
        directImpactExplanation:
          'Every 1°C reduction trims household heating gas burn and boiler NOx emissions by ~7%.',
        co2SavedKgPerDay: 1.9,
        pm25AvoidedGramsPerDay: 0.5,
        indoorPm25ReductionPct: 8,
      },
    ],
    iaqHacks: [
      {
        id: 'mil-h1',
        title: 'Bedroom HEPA Zone + Under-Door Draft Guard',
        costTier: 'Low Cost',
        roomFocus: 'Senior Bedroom',
        steps:
          'Place a quiet HEPA purifier 1.5 meters from the bed on sleep mode and seal hallway door gaps.',
        scienceMechanism:
          'Maintains a low-particulate microclimate for 8+ overnight hours, easing cardiovascular strain for seniors.',
        indoorPm25ReductionPct: 55,
        co2SavedKgPerDay: 0.1,
        pm25AvoidedGramsPerDay: 0.2,
      },
    ],
    swaps: [
      {
        id: 'mil-s1',
        domain: 'Home Heat & Cooking',
        currentHabit: 'Supplementing apartment warmth with decorative wood/pellet burner',
        sustainableAlternative: 'Radiator reflector panels + electric throw blankets',
        directImpactExplanation:
          'Biomass burning accounts for over 40% of Po Valley winter primary PM2.5; removing indoor combustion protects the entire courtyard block.',
        co2SavedKgPerDay: 2.0,
        pm25AvoidedGramsPerDay: 11.5,
        indoorPm25ReductionPct: 30,
        monthlySavingsLabel: '$40 / mo fuel saved',
      },
    ],
    communityActions: [
      {
        id: 'mil-c1',
        title: 'Condominio Courtyard Boiler Tune-Up',
        participantsTarget: 'Building residents assembly',
        description:
          'Request winter combustion efficiency check and 19°C cap on shared building heating.',
        neighborhoodImpact: 'Cuts building-wide NOx and gas costs by 10–15%.',
      },
    ],
    shareablePledgeText:
      'Joining ClearAir in Milan: shock-ventilating only at midday (12:30–14:30), capping indoor heating at 19°C, and keeping transit & zero-biomass habits active all winter.',
  },
};
