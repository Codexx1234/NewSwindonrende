const DEFAULT_API_TIMEOUT_MS = 20_000;

export class ApiTimeoutError extends Error {
  constructor(timeoutMs = DEFAULT_API_TIMEOUT_MS) {
    super(`La API no respondió en ${Math.round(timeoutMs / 1000)} segundos.`);
    this.name = "ApiTimeoutError";
  }
}

export function fetchWithClientTimeout(
  input: RequestInfo | URL,
  init?: RequestInit,
  timeoutMs = DEFAULT_API_TIMEOUT_MS
) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  return globalThis
    .fetch(input, {
      ...(init ?? {}),
      credentials: "include",
      signal: controller.signal,
    })
    .catch(error => {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new ApiTimeoutError(timeoutMs);
      }
      throw error;
    })
    .finally(() => window.clearTimeout(timeout));
}
