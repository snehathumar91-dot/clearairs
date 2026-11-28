import { DEFAULT_API_TIMEOUT_MS } from '../constants/options.ts';

const HTTP_TIMEOUT_STATUS = 408;

/**
 * Typed HTTP error carrying server status code when available.
 */
export class ApiRequestError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

async function parseJsonResponse<TResponse>(response: Response): Promise<TResponse> {
  let parsed: unknown;
  try {
    parsed = await response.json();
  } catch {
    throw new ApiRequestError('Received an unreadable response from the server.', response.status);
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new ApiRequestError('Unexpected response format from server.', response.status);
  }

  const record = parsed as Record<string, unknown>;
  if (!response.ok) {
    const serverMessage =
      typeof record.error === 'string' && record.error.trim().length > 0
        ? record.error.trim()
        : 'Request failed. Please try again.';
    throw new ApiRequestError(serverMessage, response.status);
  }

  return parsed as TResponse;
}

function normalizeFetchError(err: unknown): ApiRequestError {
  if (err instanceof ApiRequestError) {
    return err;
  }
  if (err instanceof Error && err.name === 'AbortError') {
    return new ApiRequestError('Request timed out. Please try again.', HTTP_TIMEOUT_STATUS);
  }
  return new ApiRequestError('Network error while contacting ClearAir service.', 0);
}

/**
 * Executes a JSON POST request with an AbortController timeout and safe error parsing.
 */
export async function postJson<TResponse>(
  url: string,
  payload: unknown,
  timeoutMs = DEFAULT_API_TIMEOUT_MS
): Promise<TResponse> {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    return await parseJsonResponse<TResponse>(response);
  } catch (err) {
    throw normalizeFetchError(err);
  } finally {
    clearTimeout(timerId);
  }
}
