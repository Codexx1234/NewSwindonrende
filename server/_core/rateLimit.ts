import rateLimit from "express-rate-limit";

const LOGIN_FAILURE_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 5;
const MAX_LOGIN_FAILURE_RECORDS = 10_000;

type LoginFailureRecord = {
  failures: number;
  firstFailureAt: number;
  lockedUntil: number;
};

const loginFailures = new Map<string, LoginFailureRecord>();

function cleanupExpiredLoginFailures(now = Date.now()) {
  loginFailures.forEach((record, key) => {
    const expired =
      record.lockedUntil <= now &&
      now - record.firstFailureAt > LOGIN_FAILURE_WINDOW_MS;
    if (expired) loginFailures.delete(key);
  });
}

function enforceLoginFailureCapacity() {
  if (loginFailures.size <= MAX_LOGIN_FAILURE_RECORDS) return;

  let oldestKey: string | undefined;
  let oldestTimestamp = Number.POSITIVE_INFINITY;
  loginFailures.forEach((record, key) => {
    if (record.firstFailureAt < oldestTimestamp) {
      oldestKey = key;
      oldestTimestamp = record.firstFailureAt;
    }
  });
  if (oldestKey) loginFailures.delete(oldestKey);
}

function loginKey(email: string, ip: string) {
  return `${ip}:${email.trim().toLowerCase()}`;
}

export function getLoginLockoutRemainingMs(email: string, ip: string): number {
  cleanupExpiredLoginFailures();
  const record = loginFailures.get(loginKey(email, ip));
  if (!record || record.lockedUntil <= Date.now()) return 0;
  return record.lockedUntil - Date.now();
}

export function recordFailedLogin(email: string, ip: string): number {
  const now = Date.now();
  cleanupExpiredLoginFailures(now);
  const key = loginKey(email, ip);
  const current = loginFailures.get(key);
  const withinWindow =
    current && now - current.firstFailureAt <= LOGIN_FAILURE_WINDOW_MS;
  const record: LoginFailureRecord = withinWindow
    ? current
    : { failures: 0, firstFailureAt: now, lockedUntil: 0 };

  record.failures += 1;
  if (record.failures >= LOGIN_MAX_FAILURES) {
    record.lockedUntil = now + LOGIN_LOCKOUT_MS;
  }
  loginFailures.set(key, record);
  enforceLoginFailureCapacity();
  return Math.max(0, record.lockedUntil - now);
}

export function resetLoginFailures(email: string, ip: string) {
  loginFailures.delete(loginKey(email, ip));
}

const skipInAutomatedTests = () =>
  process.env.NODE_ENV === "test" ||
  process.env.CI === "true" ||
  process.env.CI === "1";

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    error:
      "Demasiados intentos de inicio de sesión. Por favor, intentá de nuevo en 15 minutos.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const contactRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: {
    error:
      "Has enviado demasiados mensajes. Por favor, intentá de nuevo más tarde.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const chatbotRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    error: "Demasiadas consultas al asistente. Por favor, intentá de nuevo más tarde.",
  },
  skip: skipInAutomatedTests,
  standardHeaders: true,
  legacyHeaders: false,
});

export const vitalsRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: {
    error: "Demasiadas métricas. Por favor, esperá un momento.",
  },
  skip: skipInAutomatedTests,
  standardHeaders: true,
  legacyHeaders: false,
});

export const globalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: {
    error: "Demasiadas peticiones. Por favor, esperá un momento.",
  },
  skip: skipInAutomatedTests,
  standardHeaders: true,
  legacyHeaders: false,
});

export const LOGIN_LOCKOUT_CONFIG = {
  maxFailures: LOGIN_MAX_FAILURES,
  windowMs: LOGIN_FAILURE_WINDOW_MS,
  lockoutMs: LOGIN_LOCKOUT_MS,
} as const;
