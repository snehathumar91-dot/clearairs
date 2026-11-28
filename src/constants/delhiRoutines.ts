import type { IaqHack, RoutineStep } from '../types/air.ts';

/** Delhi NCR daily low-emission routines across Morning, Midday, and Evening blocks. */
export const DELHI_ROUTINES: RoutineStep[] = [
  {
    id: 'r-morning-seal',
    timeBlock: 'Morning',
    category: 'Indoor Air',
    title: 'Delay dawn ventilation & run bedroom filtration',
    action:
      'Keep exterior windows latched until 13:30 and run your bedroom purifier or DIY MERV-13 box on medium speed before kids wake up.',
    directImpactExplanation:
      'Morning inversion concentrates soot close to ground floors. Delaying window opening avoids drawing peak 300+ AQI plumes indoors, cutting child inhalation by ~48% before school.',
    co2SavedKgPerDay: 0.2,
    pm25AvoidedGramsPerDay: 0.1,
    indoorPm25ReductionPct: 38,
  },
  {
    id: 'r-morning-school',
    timeBlock: 'Morning',
    category: 'Commute',
    title: 'Switch solo school run to 3-family carpool or Metro',
    action:
      'Coordinate with two nearby families for alternating school runs or take the Metro feeder for trips under 6 km, with N95/FFP2 masks during platform walks.',
    directImpactExplanation:
      'Eliminates two cold-start petrol/diesel idling cycles at school gates—cold engines emit up to 4x more unburned hydrocarbons and ultrafine particulates.',
    co2SavedKgPerDay: 2.8,
    pm25AvoidedGramsPerDay: 1.9,
    indoorPm25ReductionPct: 0,
  },
  {
    id: 'r-midday-flush',
    timeBlock: 'Midday',
    category: 'Outdoor Timing',
    title: '15-minute cross-ventilation & outdoor errand window',
    action:
      'Open opposite windows briefly between 13:30 and 15:15 to flush indoor CO2, then close and resume filtration before evening traffic builds.',
    directImpactExplanation:
      'Replaces stale indoor CO2 (which causes afternoon fatigue) during the lowest particulate window of the day without requiring mechanical heating.',
    co2SavedKgPerDay: 0.4,
    pm25AvoidedGramsPerDay: 0.1,
    indoorPm25ReductionPct: 14,
  },
  {
    id: 'r-midday-mop',
    timeBlock: 'Midday',
    category: 'Indoor Air',
    title: 'Wet-mop floors instead of dry sweeping',
    action:
      'Use a damp microfiber mop on tile and wood floors once daily instead of a dry broom or unsealed vacuum.',
    directImpactExplanation:
      'Settled winter smog dust contains heavy metals and black carbon. Dry sweeping resuspends 0.5–2.5 micron particles back into child breathing height (under 1 meter).',
    co2SavedKgPerDay: 0.0,
    pm25AvoidedGramsPerDay: 0.2,
    indoorPm25ReductionPct: 19,
  },
  {
    id: 'r-evening-cook',
    timeBlock: 'Evening',
    category: 'Energy',
    title: 'Lid-on induction cooking & kitchen exhaust isolation',
    action:
      'Close the kitchen door, run the chimney/exhaust fan on medium, and use pressure cookers or covered electric kettles for evening meals.',
    directImpactExplanation:
      'High-heat oil tempering without exhaust spikes indoor PM2.5 above 400 ug/m3 within 10 minutes. Lids and electric kettles trim gas/fuel burn by 35%.',
    co2SavedKgPerDay: 0.9,
    pm25AvoidedGramsPerDay: 0.7,
    indoorPm25ReductionPct: 26,
  },
  {
    id: 'r-evening-heat',
    timeBlock: 'Evening',
    category: 'Energy',
    title: 'Layer thermal curtains & drop heater runtime by 2 hours',
    action:
      'Draw heavy curtains at dusk, place rolled towel draft-stoppers at door sills, and rely on heated blankets or warm layers instead of continuous room heaters.',
    directImpactExplanation:
      'Draft sealing retains passive daytime warmth and cuts peak winter grid demand—often supplied by coal peaker plants during cold snaps.',
    co2SavedKgPerDay: 1.6,
    pm25AvoidedGramsPerDay: 0.8,
    indoorPm25ReductionPct: 12,
  },
];

/** Delhi NCR practical indoor air quality hacks. */
export const DELHI_IAQ_HACKS: IaqHack[] = [
  {
    id: 'h-corsi-cube',
    title: 'DIY Corsi-Rosenthal MERV-13 Filter Cube',
    costTier: 'DIY',
    roomFocus: 'Main Living Room',
    steps:
      'Tape four 20x20x1 MERV-13 pleated furnace filters into a square cube (arrows pointing inward), seal the bottom with cardboard, and tape a 20-inch box fan on top blowing upward.',
    scienceMechanism:
      'Delivers 450–600 CFM of clean air delivery rate (CADR)—matching commercial purifiers costing 5x more—and captures 85%+ of winter PM2.5 soot per pass.',
    indoorPm25ReductionPct: 58,
    co2SavedKgPerDay: 0.1,
    pm25AvoidedGramsPerDay: 0.2,
  },
  {
    id: 'h-door-seals',
    title: 'Door-Sweep & Window Gasket Draft Sealing',
    costTier: 'Low Cost',
    roomFocus: 'Children Bedrooms',
    steps:
      'Apply self-adhesive EPDM foam tape around loose window sashes and attach rubber door sweeps to balcony doors and the main entry.',
    scienceMechanism:
      'Reduces uncontrolled air-changes-per-hour (ACH) of polluted outdoor air by up to 40%, allowing existing filters to keep indoor PM2.5 below WHO 24-hour limits.',
    indoorPm25ReductionPct: 32,
    co2SavedKgPerDay: 0.7,
    pm25AvoidedGramsPerDay: 0.3,
  },
  {
    id: 'h-zero-incense',
    title: 'Zero Indoor Combustion & Candle Swap',
    costTier: 'Free',
    roomFocus: 'Whole Home',
    steps:
      'Pause incense sticks, scented paraffin candles, and mosquito coils on high-AQI days; use essential oil steam bowls or electric diffusers instead.',
    scienceMechanism:
      'A single burning incense stick indoors releases ~45 mg of PM2.5—more than four cigarettes—multiplying trapped winter smog toxins.',
    indoorPm25ReductionPct: 24,
    co2SavedKgPerDay: 0.1,
    pm25AvoidedGramsPerDay: 0.5,
  },
  {
    id: 'h-shoe-entry',
    title: 'Entryway Shoe-Off & Damp Mat Zone',
    costTier: 'Free',
    roomFocus: 'Entryway',
    steps:
      'Keep outdoor shoes and jackets on a covered porch or sealed entryway bin and wipe pet paws with a damp cloth after walks.',
    scienceMechanism:
      'Prevents tracked-in brake-wear dust, tire rubber, and polycyclic aromatic hydrocarbons (PAHs) from embedding in living room rugs.',
    indoorPm25ReductionPct: 15,
    co2SavedKgPerDay: 0,
    pm25AvoidedGramsPerDay: 0.1,
  },
];
