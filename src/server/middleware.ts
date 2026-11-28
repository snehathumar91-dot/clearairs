import type { RequestHandler } from 'express';

/** Maximum JSON payload size accepted by ClearAir API endpoints. */
export const API_BODY_LIMIT = '100kb';

const DEFAULT_RATE_BUCKET_CAP = 500;
const MS_PER_SECOND = 1000;

/** Content-Security-Policy header allowing local assets, Google Fonts, and AI Studio frame preview. */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self' https://aistudio.google.com https://*.google.com",
].join('; ');

/** Decision returned by the in-memory per-key fixed-window rate limiter. */
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function pruneExpiredBuckets(
  buckets: Map<string, { count: number; resetAt: number }>,
  now: number
): void {
  if (buckets.size <= DEFAULT_RATE_BUCKET_CAP) return;
  for (const [k, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(k);
    }
  }
}

/**
 * Creates a bounded in-memory per-key fixed-window rate limiter.
 */
export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
}): (key: string, now?: number) => RateLimitResult {
  const { windowMs, maxRequests } = options;
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return function checkLimit(key: string, now = Date.now()): RateLimitResult {
    pruneExpiredBuckets(buckets, now);
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, remaining: Math.max(0, maxRequests - 1), retryAfterSeconds: 0 };
    }

    if (existing.count >= maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / MS_PER_SECOND));
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    existing.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - existing.count),
      retryAfterSeconds: 0,
    };
  };
}

/**
 * Applies standard HTTP security headers across all Express responses.
 */
export const securityHeadersMiddleware: RequestHandler = (_req, res, next) => {
  res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  next();
};

/**
 * Builds an Express rate-limiting middleware enforcing per-IP request caps.
 */
export function createRateLimitMiddleware(options: {
  windowMs: number;
  maxRequests: number;
}): RequestHandler {
  const limiter = createRateLimiter(options);

  return (req, res, next) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const check = limiter(clientIp);
    if (!check.allowed) {
      res.setHeader('Retry-After', String(check.retryAfterSeconds));
      return res.status(429).json({
        error: 'Too many AI requests. Please wait a moment before trying again.',
      });
    }
    return next();
  };
}
