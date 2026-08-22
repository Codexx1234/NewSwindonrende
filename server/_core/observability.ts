import * as Sentry from "@sentry/node";
import { ENV } from "./env";
import { logger, serializeError } from "./logger";

let sentryInitialized = false;

export function initObservability() {
  if (!ENV.sentryDsn || sentryInitialized) return false;

  Sentry.init({
    dsn: ENV.sentryDsn,
    environment: process.env.NODE_ENV ?? "development",
    tracesSampleRate: ENV.sentryTracesSampleRate,
    sendDefaultPii: false,
    integrations: [],
  });
  sentryInitialized = true;
  logger.info({ sampleRate: ENV.sentryTracesSampleRate }, "Sentry initialized");
  return true;
}

export function captureException(
  error: unknown,
  context?: Record<string, unknown>
) {
  logger.error(
    { err: serializeError(error), ...context },
    "Unhandled application error"
  );
  if (!sentryInitialized) return;
  Sentry.withScope(scope => {
    if (context) {
      for (const [key, value] of Object.entries(context))
        scope.setExtra(key, value);
    }
    Sentry.captureException(error);
  });
}

export function flushObservability(timeoutMs = 2000) {
  return sentryInitialized ? Sentry.flush(timeoutMs) : Promise.resolve(true);
}
