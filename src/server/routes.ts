import express, { type Express, type RequestHandler } from 'express';
import type { HouseholdProfile, LiveAirCheckResult, SmogPlan } from '../types/air.ts';
import { askSmogAssistant, checkLocalWinterAir, generateTailoredSmogPlan } from './geminiClient.ts';
import { logger } from './logger.ts';
import {
  API_BODY_LIMIT,
  createRateLimitMiddleware,
  securityHeadersMiddleware,
} from './middleware.ts';
import {
  parseAirCheckRequest,
  parseAssistantRequest,
  parseGeneratePlanRequest,
} from './validators.ts';

const DEFAULT_RATE_WINDOW_MS = 60_000;
const DEFAULT_RATE_MAX = 25;

/** Injectable server AI handler signatures for testability. */
export interface AiServiceHandlers {
  generateTailoredSmogPlan: (profile: HouseholdProfile) => Promise<SmogPlan>;
  checkLocalWinterAir: (city: string) => Promise<LiveAirCheckResult>;
  askSmogAssistant: (
    question: string,
    profile: HouseholdProfile,
    adoptedTitles: string[]
  ) => Promise<string>;
}

/** Configuration options for `createApiApp`. */
export interface ApiAppOptions {
  aiHandlers?: AiServiceHandlers;
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
}

function mapAiErrorResponse(
  err: unknown,
  fallbackMessage: string
): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : fallbackMessage;
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: raw };
  }
  return { status: 502, message: fallbackMessage };
}

function hasConfiguredGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() !== '' && key !== 'MY_GEMINI_API_KEY');
}

function buildGeneratePlanHandler(handlers: AiServiceHandlers): RequestHandler {
  return async (req, res) => {
    const parsed = parseGeneratePlanRequest(req.body);
    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error, details: parsed.details });
    }
    try {
      const plan = await handlers.generateTailoredSmogPlan(parsed.data);
      return res.json({ plan });
    } catch (err) {
      logger.error('Failed to generate tailored smog plan');
      const mapped = mapAiErrorResponse(err, 'Failed to generate tailored smog plan.');
      return res.status(mapped.status).json({ error: mapped.message });
    }
  };
}

function buildAirCheckHandler(handlers: AiServiceHandlers): RequestHandler {
  return async (req, res) => {
    const parsed = parseAirCheckRequest(req.body);
    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }
    try {
      const result = await handlers.checkLocalWinterAir(parsed.data.city);
      return res.json({ result });
    } catch (err) {
      logger.error('Failed to check local air quality');
      const mapped = mapAiErrorResponse(err, 'Failed to check local air quality.');
      return res.status(mapped.status).json({ error: mapped.message });
    }
  };
}

function buildAssistantHandler(handlers: AiServiceHandlers): RequestHandler {
  return async (req, res) => {
    const parsed = parseAssistantRequest(req.body);
    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }
    try {
      const answer = await handlers.askSmogAssistant(
        parsed.data.question,
        parsed.data.profile,
        parsed.data.adoptedTitles
      );
      return res.json({ answer });
    } catch (err) {
      logger.error('Assistant request failed');
      const mapped = mapAiErrorResponse(err, 'Assistant request failed.');
      return res.status(mapped.status).json({ error: mapped.message });
    }
  };
}

/**
 * Builds the configured Express API application with security headers,
 * strict payload validation, and per-IP rate limiting.
 */
export function createApiApp(options: ApiAppOptions = {}): Express {
  const handlers: AiServiceHandlers = options.aiHandlers ?? {
    generateTailoredSmogPlan,
    checkLocalWinterAir,
    askSmogAssistant,
  };

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: API_BODY_LIMIT }));
  app.use(securityHeadersMiddleware);

  const enforceAiRateLimit = createRateLimitMiddleware({
    windowMs: options.rateLimitWindowMs ?? DEFAULT_RATE_WINDOW_MS,
    maxRequests: options.rateLimitMax ?? DEFAULT_RATE_MAX,
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasGeminiKey: hasConfiguredGeminiKey() });
  });
  app.post('/api/generate-plan', enforceAiRateLimit, buildGeneratePlanHandler(handlers));
  app.post('/api/air-check', enforceAiRateLimit, buildAirCheckHandler(handlers));
  app.post('/api/assistant', enforceAiRateLimit, buildAssistantHandler(handlers));

  return app;
}
