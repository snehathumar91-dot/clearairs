/** Structured log level supported by the server logger. */
export type LogLevel = 'info' | 'warn' | 'error';

/** Lightweight typed server logger interface. */
export interface ServerLogger {
  info: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  error: (message: string, meta?: Record<string, unknown>) => void;
}

function formatPayload(level: LogLevel, message: string, meta?: Record<string, unknown>): string {
  const timestamp = new Date().toISOString();
  const suffix = meta ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${suffix}`;
}

/**
 * Lightweight typed logger utility restricted to server modules.
 */
export const logger: ServerLogger = {
  info(message: string, meta?: Record<string, unknown>): void {
    console.info(formatPayload('info', message, meta));
  },
  warn(message: string, meta?: Record<string, unknown>): void {
    console.warn(formatPayload('warn', message, meta));
  },
  error(message: string, meta?: Record<string, unknown>): void {
    console.error(formatPayload('error', message, meta));
  },
};
