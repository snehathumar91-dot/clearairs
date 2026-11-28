// @vitest-environment node
import http from 'node:http';
import { describe, expect, it } from 'vitest';
import { CITY_PRESETS } from '../constants/presets.ts';
import {
  buildAssistantSystemInstruction,
  buildLiveAirPrompt,
  buildSmogPlanPrompt,
} from '../constants/prompts.ts';
import { extractLiveAirMetrics } from '../server/geminiClient.ts';
import { createRateLimiter } from '../server/middleware.ts';
import { parseSmogPlanResponse } from '../server/planParser.ts';
import { createApiApp, type AiServiceHandlers } from '../server/routes.ts';
import {
  parseAirCheckRequest,
  parseAssistantRequest,
  parseGeneratePlanRequest,
} from '../server/validators.ts';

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

describe('Server Routes, Security Headers, Validators & Schema Parsing', () => {
  it('sets strict HTTP security headers and omits X-Powered-By on /api/health', async () => {
    await withTestServer({ aiHandlers: stubHandlers }, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/health`);
      expect(res.status).toBe(200);
      expect(res.headers.get('content-security-policy')).toContain("object-src 'none'");
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('x-frame-options')).toBe('DENY');
      expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
      expect(res.headers.get('permissions-policy')).toBe(
        'camera=(), microphone=(), geolocation=()'
      );
      expect(res.headers.get('x-powered-by')).toBeNull();
      const body = (await res.json()) as { ok: boolean };
      expect(body.ok).toBe(true);
    });
  });

  it('validates payloads directly with runtime type guards', () => {
    expect(parseGeneratePlanRequest(null).ok).toBe(false);
    expect(parseGeneratePlanRequest(['invalid']).ok).toBe(false);
    expect(parseAirCheckRequest({ city: 'a' }).ok).toBe(false);
    expect(parseAssistantRequest({ question: 'hi' }).ok).toBe(false);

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

  it('rejects oversized JSON payloads (>100kb) and enforces rate limiting', async () => {
    await withTestServer({ aiHandlers: stubHandlers, rateLimitMax: 3 }, async (baseUrl) => {
      const oversized = await fetch(`${baseUrl}/api/air-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: 'x'.repeat(120_000) }),
      });
      expect(oversized.status).toBe(413);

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

      const r502 = await fetch(`${baseUrl}/api/air-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: 'Milan' }),
      });
      expect(r502.status).toBe(502);
      const body = (await r502.json()) as { error: string };
      expect(body.error).toBe('Failed to check local air quality.');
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
          timeBlock: 'Evening',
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
    expect(plan.routines[1].category).toBe('Energy');
    expect(plan.routines[0].co2SavedKgPerDay).toBe(0);
    expect(plan.routines[0].indoorPm25ReductionPct).toBe(80);
    expect(plan.iaqHacks[0].costTier).toBe('Free');
    expect(plan.swaps[0].domain).toBe('Waste & Community');
    expect(plan.communityActions).toHaveLength(1);

    const metrics = extractLiveAirMetrics('Current AQI is 245 with PM2.5 around 164.2 ug/m3.');
    expect(metrics.estimatedAqi).toBe(245);
    expect(metrics.estimatedPm25).toBe(164.2);

    expect(buildSmogPlanPrompt(CITY_PRESETS['Delhi NCR'].profile)).toContain('Delhi NCR');
    expect(buildLiveAirPrompt('Milan')).toContain('Milan');
    expect(buildAssistantSystemInstruction(CITY_PRESETS['Milan'].profile, ['HEPA Zone'])).toContain(
      'HEPA Zone'
    );
  });
});
