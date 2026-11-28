import { Type } from '@google/genai';

/**
 * Gemini structured JSON response schema for tailored household winter smog plans.
 */
export const SMOG_PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    cityBrief: { type: Type.STRING },
    ventilationWindow: { type: Type.STRING },
    ventilationRationale: { type: Type.STRING },
    routines: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          timeBlock: { type: Type.STRING },
          category: { type: Type.STRING },
          title: { type: Type.STRING },
          action: { type: Type.STRING },
          directImpactExplanation: { type: Type.STRING },
          co2SavedKgPerDay: { type: Type.NUMBER },
          pm25AvoidedGramsPerDay: { type: Type.NUMBER },
          indoorPm25ReductionPct: { type: Type.NUMBER },
        },
        required: [
          'id',
          'timeBlock',
          'category',
          'title',
          'action',
          'directImpactExplanation',
          'co2SavedKgPerDay',
          'pm25AvoidedGramsPerDay',
          'indoorPm25ReductionPct',
        ],
      },
    },
    iaqHacks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          costTier: { type: Type.STRING },
          roomFocus: { type: Type.STRING },
          steps: { type: Type.STRING },
          scienceMechanism: { type: Type.STRING },
          indoorPm25ReductionPct: { type: Type.NUMBER },
          co2SavedKgPerDay: { type: Type.NUMBER },
          pm25AvoidedGramsPerDay: { type: Type.NUMBER },
        },
        required: [
          'id',
          'title',
          'costTier',
          'roomFocus',
          'steps',
          'scienceMechanism',
          'indoorPm25ReductionPct',
          'co2SavedKgPerDay',
          'pm25AvoidedGramsPerDay',
        ],
      },
    },
    swaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          domain: { type: Type.STRING },
          currentHabit: { type: Type.STRING },
          sustainableAlternative: { type: Type.STRING },
          directImpactExplanation: { type: Type.STRING },
          co2SavedKgPerDay: { type: Type.NUMBER },
          pm25AvoidedGramsPerDay: { type: Type.NUMBER },
          indoorPm25ReductionPct: { type: Type.NUMBER },
          monthlySavingsLabel: { type: Type.STRING },
        },
        required: [
          'id',
          'domain',
          'currentHabit',
          'sustainableAlternative',
          'directImpactExplanation',
          'co2SavedKgPerDay',
          'pm25AvoidedGramsPerDay',
          'indoorPm25ReductionPct',
          'monthlySavingsLabel',
        ],
      },
    },
    communityActions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          participantsTarget: { type: Type.STRING },
          description: { type: Type.STRING },
          neighborhoodImpact: { type: Type.STRING },
        },
        required: ['id', 'title', 'participantsTarget', 'description', 'neighborhoodImpact'],
      },
    },
    shareablePledgeText: { type: Type.STRING },
  },
  required: [
    'cityBrief',
    'ventilationWindow',
    'ventilationRationale',
    'routines',
    'iaqHacks',
    'swaps',
    'communityActions',
    'shareablePledgeText',
  ],
};
