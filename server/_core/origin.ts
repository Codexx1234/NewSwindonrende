import type { Request } from "express";

function normalizedOrigin(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}

export function isAllowedMutationOrigin(
  req: Pick<Request, "get" | "protocol">,
  publicSiteUrl = ""
) {
  const origin = req.get("origin");
  // Requests without Origin include server-to-server integrations and CLI smoke tests.
  if (!origin) return true;

  const requestHost = req.get("host");
  if (!requestHost) return false;

  const forwardedProto = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const requestProtocol =
    forwardedProto?.toLowerCase() === "https" ? "https" : req.protocol;
  if (requestProtocol !== "http" && requestProtocol !== "https") return false;

  const allowedOrigins = new Set([`${requestProtocol}://${requestHost}`]);
  const configuredOrigin = publicSiteUrl
    ? normalizedOrigin(publicSiteUrl)
    : null;
  if (configuredOrigin) allowedOrigins.add(configuredOrigin);

  const normalizedRequestOrigin = normalizedOrigin(origin);
  return Boolean(
    normalizedRequestOrigin && allowedOrigins.has(normalizedRequestOrigin)
  );
}
