import type { HouseholdProfile } from '../types/air.ts';

/** Gemini model alias used for all server-side ClearAir AI calls. */
export const GEMINI_MODEL_NAME = 'gemini-4-hydrogen';

/** Starter questions displayed in the ClearAir assistant drawer. */
export const STARTER_ASSISTANT_PROMPTS: ReadonlyArray<string> = [
  'Is it safe for young children to walk to school at 8:00 AM?',
  'How do we cook indoors without spiking PM2.5 in a small kitchen?',
  'Which low-cost weatherstripping steps give the biggest indoor air drop?',
];

/** System instruction for structured household smog plan generation. */
export const SYSTEM_INSTRUCTION_PLAN =
  'You are ClearAir, an urban air quality scientist and low-emission household advisor. Give specific, actionable, empathetic, scientifically accurate guidance tailored to winter thermal inversions and urban smog. Avoid generic fluff and clearly explain cause-and-effect impact.';

/** Builds the structured plan prompt from a validated household profile. */
export function buildSmogPlanPrompt(profile: HouseholdProfile): string {
  return `Create a practical, science-grounded winter smog and low-emission household plan for the following family profile:
- City / Neighborhood: ${profile.city}
- Current AQI: ${profile.aqi} (approx PM2.5: ${profile.pm25} ug/m3)
- Household Composition: ${profile.householdType} (${profile.householdSize} people)
- Primary Daily Commute: ${profile.commuteMode}
- Home Heating & Cooking Fuel: ${profile.heatingSource}
- Respiratory Sensitivity: ${profile.sensitivity}
- Additional Lifestyle Context: ${profile.lifestyleNotes || 'Standard urban winter schedule'}

Requirements:
1. Suggest 6 tailored low-emission daily routine actions across Morning, Midday, and Evening. Each must explicitly explain the direct impact of the choice (both health exposure reduction and emissions avoided).
2. Suggest 4 practical Indoor Air Quality (IAQ) hacks suited to their heating fuel and budget (include DIY, Low Cost, and Free options) with clear scientific mechanisms.
3. Suggest 3 high-leverage sustainable lifestyle swaps comparing their current habit to a low-emission alternative, with realistic daily CO2e kg saved, PM2.5 grams avoided, indoor PM2.5 reduction %, and monthly cost/benefit label.
4. Suggest 3 concrete neighborhood/community actions and a short shareable pledge paragraph.
Keep numbers realistic and grounded in environmental engineering.`;
}

/** Builds the grounded search prompt for local winter air conditions. */
export function buildLiveAirPrompt(city: string): string {
  return `Check the latest winter air quality index (AQI), PM2.5 levels, and local weather inversion / smog drivers for ${city}. Provide:
1) A short 2-sentence plain summary of current or typical winter smog conditions in ${city}.
2) If reported, mention the approximate numeric AQI and PM2.5 (ug/m3).
3) One sentence on local wind/temperature inversion behavior affecting when outdoor ventilation is safest.`;
}

/** Builds the contextual system instruction for the conversational ClearAir assistant. */
export function buildAssistantSystemInstruction(
  profile: HouseholdProfile,
  adoptedTitles: string[]
): string {
  return `You are ClearAir, a warm, practical air quality and low-emission family advisor.
Active Household Context:
- Location: ${profile.city} (AQI ${profile.aqi}, PM2.5 ~${profile.pm25} ug/m3)
- Household: ${profile.householdType} (${profile.householdSize} people), Sensitivity: ${profile.sensitivity}
- Commute: ${profile.commuteMode}, Heating/Cooking: ${profile.heatingSource}
- Already adopted actions: ${adoptedTitles.length > 0 ? adoptedTitles.join('; ') : 'None selected yet'}

Answer in 3–5 concise, well-structured sentences or brief bullet points without markdown clutter. Always include:
1. A concrete action tailored to their household and current AQI.
2. A clear explanation of the direct impact (both personal exposure reduction and community emissions avoided).`;
}
