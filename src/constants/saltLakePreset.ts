import type { CityPreset } from '../types/air.ts';

/** Complete preset winter smog configuration for Salt Lake City. */
export const SALT_LAKE_PRESET: CityPreset = {
  profile: {
    city: 'Salt Lake City',
    aqi: 168,
    pm25: 88.2,
    householdType: 'School-Age Family',
    householdSize: 4,
    commuteMode: 'Car / SUV',
    heatingSource: 'Natural Gas',
    sensitivity: 'Asthma / Respiratory',
    lifestyleNotes: 'Valley inversion week; two school kids with winter sports.',
  },
  plan: {
    city: 'Salt Lake City',
    generatedAt: 'Preset Valley Inversion Plan',
    source: 'preset',
    cityBrief:
      'Cold high-pressure air over the Wasatch basin traps valley emissions under a low lid. Reducing cold-start vehicle trips, skipping wood-burning fireplaces, and keeping indoor air scrubbed with MERV-13 HVAC filters protects respiratory health until the next storm front.',
    ventilationWindow: '14:00 – 15:30',
    ventilationRationale:
      'Mid-afternoon sun creates minor vertical mixing on valley slopes before evening commute stagnation sets in.',
    routines: [
      {
        id: 'slc-r1',
        timeBlock: 'Morning',
        category: 'Indoor Air',
        title: 'Set HVAC fan to Circulate with MERV-13 filter',
        action:
          'Verify furnace filter is MERV-13 (not fiberglass) and run fan circulation 20 minutes per hour during morning inversion.',
        directImpactExplanation:
          'Turns existing central ductwork into a whole-home particle scrubber, reducing fine ammonium nitrate haze indoors by ~44%.',
        co2SavedKgPerDay: 0.3,
        pm25AvoidedGramsPerDay: 0.2,
        indoorPm25ReductionPct: 44,
      },
      {
        id: 'slc-r2',
        timeBlock: 'Morning',
        category: 'Commute',
        title: 'Trip-chain errands & ride TRAX for downtown work',
        action:
          'Combine school drop-off with grocery stops on a single warm-engine loop or transfer at a TRAX park-and-ride.',
        directImpactExplanation:
          'Prevents multiple cold-start catalytic converter cycles, which generate the majority of valley VOCs that bake into winter PM2.5.',
        co2SavedKgPerDay: 3.4,
        pm25AvoidedGramsPerDay: 1.5,
        indoorPm25ReductionPct: 0,
      },
      {
        id: 'slc-r3',
        timeBlock: 'Midday',
        category: 'Outdoor Timing',
        title: 'Move youth sports practice to indoor gym on red days',
        action:
          'Coordinate with coaches to shift vigorous cardio indoors when AQI exceeds 150; allow brief light recess only in early afternoon.',
        directImpactExplanation:
          'Heavy exercise increases minute ventilation 6–10x, pulling fine particulates deep into pediatric bronchioles.',
        co2SavedKgPerDay: 0,
        pm25AvoidedGramsPerDay: 0.1,
        indoorPm25ReductionPct: 15,
      },
      {
        id: 'slc-r4',
        timeBlock: 'Evening',
        category: 'Energy',
        title: 'Keep wood fireplace completely unlit & close flue damper',
        action:
          'Confirm fireplace damper is sealed shut so cold downdrafts do not pull neighborhood smoke down the chimney.',
        directImpactExplanation:
          'One evening of recreational wood burning emits as much PM2.5 as driving a modern passenger car 2,500+ miles.',
        co2SavedKgPerDay: 2.1,
        pm25AvoidedGramsPerDay: 14.0,
        indoorPm25ReductionPct: 22,
      },
    ],
    iaqHacks: [
      {
        id: 'slc-h1',
        title: 'HVAC MERV-13 Upgrade + Seal Return Ducts',
        costTier: 'Low Cost',
        roomFocus: 'Whole House',
        steps:
          'Swap basic MERV-8 furnace filters for pleated MERV-13 (check blower compatibility) and tape leaky basement return seams with foil tape.',
        scienceMechanism:
          'Foil-taping return plenums stops dusty crawlspace air from bypassing the filter and pressurizes rooms slightly against outdoor leaks.',
        indoorPm25ReductionPct: 52,
        co2SavedKgPerDay: 0.4,
        pm25AvoidedGramsPerDay: 0.3,
      },
      {
        id: 'slc-h2',
        title: 'Range Hood Capture Discipline',
        costTier: 'Free',
        roomFocus: 'Kitchen',
        steps:
          'Cook on back burners and turn on the exterior-vented range hood 5 minutes before searing or baking.',
        scienceMechanism:
          'Back burners sit directly under the capture plume, preventing gas NO2 and cooking aerosols from drifting into bedrooms.',
        indoorPm25ReductionPct: 24,
        co2SavedKgPerDay: 0.1,
        pm25AvoidedGramsPerDay: 0.4,
      },
    ],
    swaps: [
      {
        id: 'slc-s1',
        domain: 'Mobility',
        currentHabit: 'Idling car 10 minutes in driveway to defrost windshield',
        sustainableAlternative: 'Windshield frost cover + 30-second gentle drive warm-up',
        directImpactExplanation:
          'Engines warm 2x faster under light driving than idling; eliminating 10-minute morning idles cuts neighborhood cold-start PM.',
        co2SavedKgPerDay: 1.3,
        pm25AvoidedGramsPerDay: 0.9,
        indoorPm25ReductionPct: 0,
        monthlySavingsLabel: '$24 / mo fuel saved',
      },
      {
        id: 'slc-s2',
        domain: 'Home Heat & Cooking',
        currentHabit: 'Uncontrolled 72°F indoor thermostat all night',
        sustainableAlternative: 'Programmable 64°F night setback + thermal sleepwear',
        directImpactExplanation:
          'Reduces natural gas furnace NOx exhaust entering the valley inversion basin overnight.',
        co2SavedKgPerDay: 2.2,
        pm25AvoidedGramsPerDay: 0.6,
        indoorPm25ReductionPct: 6,
        monthlySavingsLabel: '$32 / mo gas saved',
      },
    ],
    communityActions: [
      {
        id: 'slc-c1',
        title: 'PTA Idle-Free Carpool Pledge',
        participantsTarget: '25 school families',
        description:
          'Distribute windshield frost covers and set up shared morning walk-train routes.',
        neighborhoodImpact: 'Cuts school-zone morning PM spikes during inversion alerts.',
      },
    ],
    shareablePledgeText:
      'Our family is cutting winter inversion emissions in Salt Lake City: no fireplace burning, no driveway idling, MERV-13 indoor filtration, and chained errands / TRAX transit during Red Air Days.',
  },
};
