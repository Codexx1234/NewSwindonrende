import pino from "pino";

const redactPaths = [
  "req.headers.authorization",
  "req.headers.cookie",
  "headers.authorization",
  "headers.cookie",
  "password",
  "token",
  "accessToken",
  "refreshToken",
  "clientSecret",
  "googleClientSecret",
  "sentryDsn",
  "redisUrl",
  "email",
  "replyTo",
  "phone",
  "message",
  "fullName",
  "companyName",
  "age",
  "currentLevel",
  "courseInterest",
];

export const logger = pino({
  level:
    process.env.LOG_LEVEL ??
    (process.env.NODE_ENV === "test" ? "warn" : "info"),
  redact: {
    paths: redactPaths,
    censor: "[REDACTED]",
  },
  base: {
    service: "newswindon-web",
    environment: process.env.NODE_ENV ?? "development",
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

type SerializedError = {
  name?: string;
  message: string;
  stack?: string;
  cause?: SerializedError;
};

function sanitizeErrorMessage(message: string): string {
  return message
    .replace(/params:[^]*$/i, "params: [REDACTED]")
    .replace(
      /(password|token|secret|authorization|cookie) *[:=][^, ]+/gi,
      "$1=[REDACTED]"
    )
    .slice(0, 500);
}

export function serializeError(error: unknown): SerializedError {
  if (error instanceof Error) {
    const cause = (error as Error & { cause?: unknown }).cause;
    return {
      name: error.name,
      message: sanitizeErrorMessage(error.message),
      stack: error.stack,
      ...(cause !== undefined ? { cause: serializeError(cause) } : {}),
    };
  }
  return { message: sanitizeErrorMessage(String(error)) };
}

export function requestContext(req: {
  method: string;
  originalUrl?: string;
  path?: string;
  headers: Record<string, unknown>;
}) {
  return {
    method: req.method,
    path: req.originalUrl ?? req.path ?? "",
    requestId:
      typeof req.headers["x-request-id"] === "string"
        ? req.headers["x-request-id"]
        : undefined,
  };
}
