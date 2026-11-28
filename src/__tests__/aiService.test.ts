import { describe, expect, it, vi } from 'vitest';
import { CITY_PRESETS } from '../constants/presets.ts';
import { askAssistant, checkLocalAir, generateTailoredPlan } from '../services/aiService.ts';

describe('aiService', () => {
  const sampleProfile = CITY_PRESETS['Delhi NCR'].profile;

  it('returns parsed SmogPlan on successful Gemini API response', async () => {
    const mockPlan = { ...CITY_PRESETS['Milan'].plan, source: 'ai' as const };
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ plan: mockPlan }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const plan = await generateTailoredPlan(sampleProfile);
    expect(plan.city).toBe('Milan');
    expect(plan.source).toBe('ai');
    expect(plan.routines.length).toBeGreaterThan(0);
  });

  it('rejects malformed JSON responses and uses safe fallback when enabled', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('not-valid-json{{{', { status: 200 })
    );

    await expect(generateTailoredPlan(sampleProfile)).rejects.toThrow(
      'Received an unreadable response from the server.'
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('not-valid-json{{{', { status: 200 })
    );

    const fallbackPlan = await generateTailoredPlan(sampleProfile, { allowFallback: true });
    expect(fallbackPlan.source).toBe('fallback');
    expect(fallbackPlan.city).toBe('Delhi NCR');
    expect(fallbackPlan.routines.length).toBeGreaterThan(0);
  });

  it('handles network failures and falls back safely for live air checks', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(checkLocalAir('Delhi NCR')).rejects.toThrow(
      'Network error while contacting ClearAir service.'
    );

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const fallbackAir = await checkLocalAir('Delhi NCR', {
      allowFallback: true,
      fallbackAqi: 290,
    });
    expect(fallbackAir.city).toBe('Delhi NCR');
    expect(fallbackAir.estimatedAqi).toBe(290);
    expect(fallbackAir.sources).toEqual([]);
  });

  it('filters unsafe grounding URLs from live air check results', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: {
            city: 'Milan',
            summary: 'Stagnant winter fog with AQI around 142.',
            estimatedAqi: 142,
            estimatedPm25: 52.1,
            inversionNote: 'Ventilate briefly around 13:00.',
            sources: [
              { title: 'AirNow', uri: 'https://www.airnow.gov/' },
              { title: 'Unsafe', uri: 'javascript:alert(1)' },
            ],
          },
        }),
        { status: 200 }
      )
    );

    const result = await checkLocalAir('Milan');
    expect(result.sources).toEqual([{ title: 'AirNow', uri: 'https://www.airnow.gov/' }]);
  });

  it('surfaces server errors cleanly and validates short assistant questions', async () => {
    await expect(askAssistant('hi', sampleProfile, [])).rejects.toThrow(
      'Enter at least 3 characters'
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Too many AI requests.' }), { status: 429 })
    );

    await expect(askAssistant('Is morning exercise safe?', sampleProfile, [])).rejects.toThrow(
      'Too many AI requests.'
    );
  });
});
