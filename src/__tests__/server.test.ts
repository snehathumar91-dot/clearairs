// @vitest-environment node
import http from 'node:http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CITY_PRESETS } from '../constants/presets.ts';
import {
  buildAssistantSystemInstruction,
  buildLiveAirPrompt,
  buildSmogPlanPrompt,
} from '../constants/prompts.ts';

const { mockGenerateContent } = vi.hoisted(() => ({
  mockGenerateContent: vi.fn(),
}));

vi.mock('@google/genai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@google/genai')>();
  return {
    ...actual,
    GoogleGenAI: class MockGoogleGenAI {
      public models = {
        generateContent: mockGenerateContent,
      };
    },
  };
});

import {
  askSmogAssistant,
  checkLocalWinterAir,
  extractLiveAirMetrics,
  generateTailoredSmogPlan,
} from '../server/geminiClient.ts';
import { createRateLimiter } from '../server/middleware.ts';
import { parseSmogPlanResponse } from '../server/planParser.ts';
import { createApiApp, type AiServiceHandlers } from '../server/routes.ts';
import {
  parseAirCheckRequest,
  parseAssistantRequest,
  parseGeneratePlanRequest,
} from '../server/validators.ts';

afterEach(() => {
  vi.unstubAllEnvs();
  mockGenerateContent.mockReset();
});

async function withTestServer(
  options: Parameters<typeof createApiApp>[0],
  run: (baseUrl: string) => Promise<void>
): Promise<void> {
  const app = createApiApp(options);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address !== 'object') {
    throw new Error('Failed to bind test server');
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

const stubHandlers: AiServiceHandlers = {
  async generateTailoredSmogPlan(profile) {
    return { ...CITY_PRESETS['Delhi NCR'].plan, city: profile.city, source: 'ai' };
  },
  async checkLocalWinterAir(city) {
    return {
      city,
      summary: `Moderate winter haze in ${city} with AQI around 145.`,
      estimatedAqi: 145,
      estimatedPm25: 53.5,
      inversionNote: 'Ventilate briefly around 14:00.',
      sources: [{ title: 'AirNow', uri: 'https://www.airnow.gov/' }],
    };
  },
  async askSmogAssistant(question, profile) {
    return `For ${profile.city} (AQI ${profile.aqi}): answer to "${question}".`;
  },
};

describe('Server Routes, Security Headers, Validators & Gemini Client', () => {
  it('sets HTTP security headers and omits X-Powered-By on /api/health', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'MY_GEMINI_API_KEY');
    await withTestServer({ aiHandlers: stubHandlers }, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/health`);
      expect(res.status).toBe(200);
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
      expect(res.headers.get('permissions-policy')).toBe(
        'camera=(), microphone=(), geolocation=()'
      );
      expect(res.headers.get('x-permitted-cross-domain-policies')).toBe('none');
      expect(res.headers.get('x-powered-by')).toBeNull();
      const body = (await res.json()) as { ok: boolean; hasGeminiKey: boolean };
      expect(body.ok).toBe(true);
      expect(body.hasGeminiKey).toBe(false);
    });
  });

  it('validates payloads directly with runtime type guards', () => {
    expect(parseGeneratePlanRequest(null).ok).toBe(false);
    expect(parseGeneratePlanRequest(['invalid']).ok).toBe(false);
    expect(parseAirCheckRequest({ city: 'a' }).ok).toBe(false);
    expect(parseAssistantRequest({ question: 'hi' }).ok).toBe(false);

    const outOfRange = parseGeneratePlanRequest({
      city: 'Salt Lake City',
      aqi: 999,
      householdSize: 25,
    });
    expect(outOfRange.ok).toBe(false);

    const validFallback = parseGeneratePlanRequest({
      city: 'Salt Lake City',
      aqi: 185.6,
      householdSize: 4,
      commuteMode: 'Helicopter',
    });
    expect(validFallback.ok).toBe(true);
    if (validFallback.ok) {
      expect(validFallback.data.aqi).toBe(186);
      expect(validFallback.data.commuteMode).toBe('Car / SUV');
    }

    const validAssistant = parseAssistantRequest({
      question: 'Is morning outdoor play safe today?',
      profile: CITY_PRESETS['Milan'].profile,
      adoptedTitles: ['Bedroom HEPA Zone', ''],
    });
    expect(validAssistant.ok).toBe(true);
    if (validAssistant.ok) {
      expect(validAssistant.data.adoptedTitles).toEqual(['Bedroom HEPA Zone']);
    }
  });

  it('returns clean JSON for malformed/oversized bodies and enforces rate limiting', async () => {
    await withTestServer({ aiHandlers: stubHandlers, rateLimitMax: 3 }, async (baseUrl) => {
      const malformed = await fetch(`${baseUrl}/api/air-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"city":',
      });
      expect(malformed.status).toBe(400);
      expect((await malformed.json()) as { error: string }).toEqual({
        error: 'Malformed JSON request payload.',
      });

      const oversized = await fetch(`${baseUrl}/api/air-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: 'x'.repeat(120_000) }),
      });
      expect(oversized.status).toBe(413);
      expect((await oversized.json()) as { error: string }).toEqual({
        error: 'Request payload exceeds 100kb limit.',
      });

      const badAir = await fetch(`${baseUrl}/api/air-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: 'x' }),
      });
      expect(badAir.status).toBe(400);

      const goodPlan = await fetch(`${baseUrl}/api/generate-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: 'Lahore\u0000', aqi: 290, householdSize: 4 }),
      });
      expect(goodPlan.status).toBe(200);
      const planBody = (await goodPlan.json()) as { plan: { city: string } };
      expect(planBody.plan.city).toBe('Lahore');

      const chatRes = await fetch(`${baseUrl}/api/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: 'Is morning walking safe?',
          profile: CITY_PRESETS['Milan'].profile,
          adoptedTitles: ['Bedroom HEPA Zone'],
        }),
      });
      expect(chatRes.status).toBe(200);

      const limited = await fetch(`${baseUrl}/api/air-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: 'Delhi NCR' }),
      });
      expect(limited.status).toBe(429);
      expect(limited.headers.get('retry-after')).toBeTruthy();
    });
  });

  it('maps missing GEMINI_API_KEY to 503 and hides upstream error internals behind 502', async () => {
    const failingHandlers: AiServiceHandlers = {
      async generateTailoredSmogPlan() {
        throw new Error('GEMINI_API_KEY is not configured.');
      },
      async checkLocalWinterAir() {
        throw new Error('sensitive stack trace');
      },
      async askSmogAssistant() {
        throw new Error('upstream timeout');
      },
    };

    await withTestServer({ aiHandlers: failingHandlers }, async (baseUrl) => {
      const r503 = await fetch(`${baseUrl}/api/generate-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(CITY_PRESETS['Milan'].profile),
      });
      expect(r503.status).toBe(503);

      const r502Air = await fetch(`${baseUrl}/api/air-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: 'Milan' }),
      });
      expect(r502Air.status).toBe(502);
      expect((await r502Air.json()) as { error: string }).toEqual({
        error: 'Failed to check local air quality.',
      });

      const r502Chat = await fetch(`${baseUrl}/api/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: 'Should we run the purifier overnight?',
          profile: CITY_PRESETS['Milan'].profile,
        }),
      });
      expect(r502Chat.status).toBe(502);
      expect((await r502Chat.json()) as { error: string }).toEqual({
        error: 'Assistant request failed.',
      });
    });
  });

  it('enforces per-key rate limits and window resets', () => {
    const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 2 });
    const t0 = 1_000_000;
    expect(limiter('1.2.3.4', t0).allowed).toBe(true);
    expect(limiter('1.2.3.4', t0 + 100).allowed).toBe(true);
    expect(limiter('1.2.3.4', t0 + 200).allowed).toBe(false);
    expect(limiter('5.6.7.8', t0 + 200).allowed).toBe(true);
    expect(limiter('1.2.3.4', t0 + 10_001).allowed).toBe(true);
  });

  it('executes geminiClient functions with mocked SDK responses and missing-key guards', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    await expect(checkLocalWinterAir('Milan')).rejects.toThrow(/GEMINI_API_KEY/);

    vi.stubEnv('GEMINI_API_KEY', 'unit-test-gemini-key');
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({
        cityBrief: 'Cold inversion.',
        ventilationWindow: '14:00 - 15:00',
        ventilationRationale: 'Surface mixing.',
        routines: [],
        iaqHacks: [],
        swaps: [],
        communityActions: [],
        shareablePledgeText: 'Clean air pledge.',
      }),
    });
    const plan = await generateTailoredSmogPlan(CITY_PRESETS['Milan'].profile);
    expect(plan.city).toBe('Milan');
    expect(plan.source).toBe('ai');

    mockGenerateContent.mockResolvedValueOnce({ text: '   ' });
    await expect(generateTailoredSmogPlan(CITY_PRESETS['Milan'].profile)).rejects.toThrow(
      /empty response/i
    );

    mockGenerateContent.mockResolvedValueOnce({
      text: 'Current AQI around 162 with PM2.5 of 74.5 ug/m3 in Milan.',
      candidates: [
        {
          groundingMetadata: {
            groundingChunks: [
              { web: { title: 'AirNow', uri: 'https://www.airnow.gov/' } },
              { web: { title: 'Blocked', uri: 'http://127.0.0.1/secret' } },
              { web: { title: 'Script', uri: 'javascript:alert(1)' } },
            ],
          },
        },
      ],
    });
    const airCheck = await checkLocalWinterAir('Milan');
    expect(airCheck.estimatedAqi).toBe(162);
    expect(airCheck.estimatedPm25).toBe(74.5);
    expect(airCheck.sources).toEqual([{ title: 'AirNow', uri: 'https://www.airnow.gov/' }]);

    mockGenerateContent.mockResolvedValueOnce({ text: 'Use a Corsi-Rosenthal box.' });
    const answer = await askSmogAssistant(
      'How do I clean bedroom air?',
      CITY_PRESETS['Milan'].profile,
      ['Bedroom HEPA Zone']
    );
    expect(answer).toBe('Use a Corsi-Rosenthal box.');

    mockGenerateContent.mockResolvedValueOnce({ text: '' });
    await expect(askSmogAssistant('How?', CITY_PRESETS['Milan'].profile, [])).rejects.toThrow(
      /No response generated/i
    );
  });

  it('normalizes Gemini plan enums, builds prompts, and extracts live metrics safely', () => {
    const raw = JSON.stringify({
      cityBrief: 'Cold inversion keeps PM2.5 elevated.',
      ventilationWindow: '13:00 - 14:30',
      ventilationRationale: 'Afternoon sun disperses surface soot.',
      routines: [
        {
          id: '1',
          timeBlock: 'Afternoon',
          category: 'Transit Commute',
          title: 'Take metro',
          action: 'Use rail instead of driving.',
          directImpactExplanation: 'Cuts cold-start tailpipe emissions.',
          co2SavedKgPerDay: -5,
          pm25AvoidedGramsPerDay: 2.34,
          indoorPm25ReductionPct: 95,
        },
        {
          id: '2',
          timeBlock: 'Night',
          category: 'Outdoor Venting',
          title: 'Flush room air',
          action: 'Crack windows briefly.',
          directImpactExplanation: 'Drops indoor CO2.',
          co2SavedKgPerDay: 0.2,
          pm25AvoidedGramsPerDay: 0.1,
          indoorPm25ReductionPct: 12,
        },
        {
          id: '3',
          timeBlock: 'Morning',
          category: 'Home Heating',
          title: 'Seal windows',
          action: 'Close drafts.',
          directImpactExplanation: 'Keeps warmth in.',
          co2SavedKgPerDay: 1.1,
          pm25AvoidedGramsPerDay: 0.4,
          indoorPm25ReductionPct: 20,
        },
      ],
      iaqHacks: [
        {
          id: 'h1',
          title: 'Zero incense',
          costTier: 'Free',
          roomFocus: 'All',
          steps: 'Avoid burning sticks.',
          scienceMechanism: 'Prevents indoor smoke.',
          indoorPm25ReductionPct: 25,
          co2SavedKgPerDay: 0.1,
          pm25AvoidedGramsPerDay: 0.5,
        },
        {
          id: 'h2',
          title: 'Box fan cube',
          costTier: 'DIY build',
          roomFocus: 'Living room',
          steps: 'Tape four filters.',
          scienceMechanism: 'Captures PM2.5.',
          indoorPm25ReductionPct: 45,
          co2SavedKgPerDay: 0.3,
          pm25AvoidedGramsPerDay: 1.2,
        },
      ],
      swaps: [
        {
          id: 's1',
          domain: 'Community Waste',
          currentHabit: 'Burning leaves',
          sustainableAlternative: 'Compost bin',
          directImpactExplanation: 'Eliminates wet-leaf PM2.5.',
          co2SavedKgPerDay: 1.4,
          pm25AvoidedGramsPerDay: 4.5,
          indoorPm25ReductionPct: 8,
          monthlySavingsLabel: 'Zero-smoke block',
        },
        {
          id: 's2',
          domain: 'Daily Car Commute',
          currentHabit: 'Short car trips',
          sustainableAlternative: 'Walk or transit',
          directImpactExplanation: 'Avoids cold-start soot.',
          co2SavedKgPerDay: 2.1,
          pm25AvoidedGramsPerDay: 1.9,
          indoorPm25ReductionPct: 5,
          monthlySavingsLabel: '$45 fuel saved',
        },
      ],
      communityActions: [
        {
          id: 'c1',
          title: 'Idle-free school',
          participantsTarget: '20 families',
          description: 'Turn off engines.',
          neighborhoodImpact: 'Cuts curb fumes.',
        },
      ],
      shareablePledgeText: 'Join our clean winter routine.',
    });

    const plan = parseSmogPlanResponse(raw, 'Lahore', 'AI Tailored · 09:00');
    expect(plan.routines[0].timeBlock).toBe('Midday');
    expect(plan.routines[0].category).toBe('Commute');
    expect(plan.routines[1].timeBlock).toBe('Evening');
    expect(plan.routines[1].category).toBe('Outdoor Timing');
    expect(plan.routines[2].category).toBe('Energy');
    expect(plan.routines[0].co2SavedKgPerDay).toBe(0);
    expect(plan.routines[0].indoorPm25ReductionPct).toBe(80);
    expect(plan.iaqHacks[0].costTier).toBe('Free');
    expect(plan.iaqHacks[1].costTier).toBe('DIY');
    expect(plan.swaps[0].domain).toBe('Waste & Community');
    expect(plan.swaps[1].domain).toBe('Mobility');
    expect(plan.communityActions).toHaveLength(1);

    const metrics = extractLiveAirMetrics('Current AQI is 245 with PM2.5 around 164.2 ug/m3.');
    expect(metrics.estimatedAqi).toBe(245);
    expect(metrics.estimatedPm25).toBe(164.2);
    expect(extractLiveAirMetrics('No numeric metrics listed.')).toEqual({
      estimatedAqi: null,
      estimatedPm25: null,
    });

    expect(buildSmogPlanPrompt(CITY_PRESETS['Delhi NCR'].profile)).toContain('Delhi NCR');
    expect(buildLiveAirPrompt('Milan')).toContain('Milan');
    expect(buildAssistantSystemInstruction(CITY_PRESETS['Milan'].profile, ['HEPA Zone'])).toContain(
      'HEPA Zone'
    );
  });
});
