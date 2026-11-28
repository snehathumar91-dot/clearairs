import type { CityPreset, CommunityAction, SustainableSwap } from '../types/air.ts';
import { DELHI_IAQ_HACKS, DELHI_ROUTINES } from './delhiRoutines.ts';

const DELHI_SWAPS: SustainableSwap[] = [
  {
    id: 's-carpool-metro',
    domain: 'Mobility',
    currentHabit: 'Solo 14 km round-trip car commute in stop-and-go winter traffic',
    sustainableAlternative: 'Metro / Rail + Last-Mile Shared E-Rickshaw 4 days/week',
    directImpactExplanation:
      'Stop-and-go idling doubles per-kilometer brake dust and tailpipe NOx, which reacts in winter fog to form secondary nitrate aerosols.',
    co2SavedKgPerDay: 3.1,
    pm25AvoidedGramsPerDay: 2.2,
    indoorPm25ReductionPct: 0,
    monthlySavingsLabel: '$68 / mo fuel saved',
  },
  {
    id: 's-induction-kettle',
    domain: 'Home Heat & Cooking',
    currentHabit: 'Boiling water & slow-simmering meals on open LPG/gas burner',
    sustainableAlternative: 'Electric induction + insulated thermal flask batching',
    directImpactExplanation:
      'Eliminates indoor nitrogen dioxide (NO2) spikes linked to childhood asthma exacerbations while cutting cooking heat loss by 45%.',
    co2SavedKgPerDay: 1.1,
    pm25AvoidedGramsPerDay: 0.6,
    indoorPm25ReductionPct: 22,
    monthlySavingsLabel: '$14 / mo energy saved',
  },
  {
    id: 's-leaf-compost',
    domain: 'Waste & Community',
    currentHabit: 'Neighborhood dry leaf & garden trimmings swept to roadside piles',
    sustainableAlternative: 'Dedicated corner compost bin or municipal mulch drop-off',
    directImpactExplanation:
      'Roadside leaf piles are frequently set alight on cold mornings; smoldering wet leaves emit 15x more PM2.5 per kg than dry wood.',
    co2SavedKgPerDay: 1.4,
    pm25AvoidedGramsPerDay: 4.5,
    indoorPm25ReductionPct: 8,
    monthlySavingsLabel: 'Zero-smoke block impact',
  },
];

const DELHI_COMMUNITY_ACTIONS: CommunityAction[] = [
  {
    id: 'c-school-idle',
    title: 'School Gate Engine-Off Zone',
    participantsTarget: '12–20 carpool families',
    description:
      'Ask your school parent group to adopt a 3-minute turn-off-engine rule while waiting at pickup zones between 14:00 and 15:30.',
    neighborhoodImpact:
      'Cuts localized curb-level PM2.5 and diesel fumes at child lung height by up to 30% during pickup.',
  },
  {
    id: 'c-filter-co-op',
    title: 'Bulk MERV-13 Filter Co-Op Order',
    participantsTarget: '8 households on your street',
    description:
      'Pool a wholesale order of pleated MERV-13 filters and window sealing tape for elderly neighbors and ground-floor renters.',
    neighborhoodImpact:
      'Lowers the per-home cost of building a DIY air purifier by 40% so vulnerable households stay protected.',
  },
  {
    id: 'c-zero-burn',
    title: 'Winter Zero-Burning Watch',
    participantsTarget: 'Building & RWA committee',
    description:
      'Provide security guards with electric warmers and insulated flasks instead of nighttime wood/cardboard fires.',
    neighborhoodImpact:
      'Prevents overnight localized smoke plumes that drift directly into apartment bedroom vents.',
  },
];

/** Complete preset winter smog configuration for Delhi NCR. */
export const DELHI_PRESET: CityPreset = {
  profile: {
    city: 'Delhi NCR',
    aqi: 332,
    pm25: 282.5,
    householdType: 'Parents & Young Kids',
    householdSize: 4,
    commuteMode: 'Car / SUV',
    heatingSource: 'Space Heaters',
    sensitivity: 'Young Infants / Seniors',
    lifestyleNotes: 'School drop-off at 7:45 AM; ground-floor apartment near main road.',
  },
  plan: {
    city: 'Delhi NCR',
    generatedAt: 'Preset Winter Inversion Plan',
    source: 'preset',
    cityBrief:
      'Cold morning thermal inversions trap PM2.5 near street level until midday. Prioritizing sealed indoor filtration between 6:00 AM and 11:30 AM and shifting short car trips to metro or carpool cuts both family lung exposure and neighborhood NOx.',
    ventilationWindow: '13:30 – 15:15',
    ventilationRationale:
      'Afternoon solar warming lifts the boundary layer, typically dropping street-level PM2.5 by 35–45% compared to dawn.',
    routines: DELHI_ROUTINES,
    iaqHacks: DELHI_IAQ_HACKS,
    swaps: DELHI_SWAPS,
    communityActions: DELHI_COMMUNITY_ACTIONS,
    shareablePledgeText:
      'Our household is joining the Winter ClearAir Routine in Delhi NCR: shifting short car trips to shared carpool/metro, keeping windows sealed during morning inversions (opening briefly 13:30–15:15), and helping neighbors build low-cost MERV-13 air filters. Small daily swaps cut our winter PM2.5 exposure and neighborhood emissions together.',
  },
};
