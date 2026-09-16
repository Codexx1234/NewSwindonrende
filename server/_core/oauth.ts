import crypto from "node:crypto";
import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME, SESSION_EXPIRATION_MS } from "@shared/const";
import * as db from "../db";
import { sdk } from "./sdk";
import { ENV } from "./env";
import { getSessionCookieOptions } from "./cookies";
import { logger, serializeError } from "./logger";
import { fetchWithTimeout } from "./http";

const STATE_COOKIE = "newswindon_google_oauth_state";
const RETURN_TO_COOKIE = "newswindon_google_oauth_return_to";
const CODE_VERIFIER_COOKIE = "newswindon_google_oauth_code_verifier";
const STATE_TTL_MS = 10 * 60 * 1000;

function getCookies(req: Request) {
  return parseCookieHeader(req.headers.cookie ?? "");
}

function getOrigin(req: Request) {
  const host = req.get("host");
  if (!host) return "";

  const forwardedProto = String(
    req.headers["x-forwarded-proto"] ?? req.protocol
  )
    .split(",")[0]
    .trim();
  return `${forwardedProto === "https" ? "https" : "http"}://${host}`;
}

function getRedirectUri(req: Request) {
  if (ENV.googleRedirectUri) return ENV.googleRedirectUri;
  if (ENV.isProduction) return "";

  const origin = getOrigin(req);
  return origin ? `${origin}/api/oauth/google/callback` : "";
}

function getAllowedEmails() {
  return new Set(ENV.googleAllowedEmails);
}

function getClientIp(req: Request) {
  return String(req.ip || req.socket?.remoteAddress || "unknown").slice(0, 128);
}

function recordAudit(
  action: string,
  req: Request,
  userId?: number,
  details?: Record<string, unknown>
) {
  void db
    .createAuditLog({
      userId,
      action,
      entityType: "auth",
      entityId: userId,
      details: details ? JSON.stringify(details) : undefined,
      ipAddress: getClientIp(req),
    })
    .catch(error =>
      logger.warn(
        { err: serializeError(error), action },
        "Unable to persist OAuth audit event"
      )
    );
}

function safeReturnTo(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/admin";
  }
  return value.startsWith("/admin") ? value : "/admin";
}

function oauthCookieOptions(req: Request) {
  return {
    ...getSessionCookieOptions(req),
    sameSite: "lax" as const,
    maxAge: STATE_TTL_MS,
  };
}

function redirectWithError(res: Response, error: string) {
  res.redirect(`/admin/login?error=${encodeURIComponent(error)}`);
}

export function createPkcePair() {
  const verifier = crypto.randomBytes(32).toString("base64url");
  const challenge = crypto
    .createHash("sha256")
    .update(verifier)
    .digest("base64url");
  return { verifier, challenge };
}

export function timingSafeStringEqual(expected: string, actual: string) {
  if (!expected || !actual || expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(actual));
}

async function exchangeCodeForGoogleTokens(
  code: string,
  redirectUri: string,
  codeVerifier: string
) {
  const response = await fetchWithTimeout(
    "https://oauth2.googleapis.com/token",
    {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: ENV.googleClientId,
        client_secret: ENV.googleClientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: codeVerifier,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Google token exchange failed");
  }

  const data = (await response.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("Google access token missing");
  return data.access_token;
}

async function getGoogleProfile(accessToken: string) {
  const response = await fetchWithTimeout(
    "https://openidconnect.googleapis.com/v1/userinfo",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) throw new Error("Google profile request failed");

  const data = (await response.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
  };

  if (!data.sub || !data.email || data.email_verified !== true) {
    throw new Error("Google account is not verified");
  }

  return {
    openId: `google_${data.sub}`,
    email: data.email.trim().toLowerCase(),
    name: data.name?.trim() || data.email.split("@")[0],
  };
}

async function signInGoogleAdmin(
  req: Request,
  res: Response,
  code: string,
  codeVerifier: string,
  returnTo: string
) {
  const redirectUri = getRedirectUri(req);
  if (!ENV.googleClientId || !ENV.googleClientSecret || !redirectUri) {
    redirectWithError(res, "google_not_configured");
    return;
  }

  const allowedEmails = getAllowedEmails();
  if (allowedEmails.size === 0) {
    redirectWithError(res, "google_not_configured");
    return;
  }

  const accessToken = await exchangeCodeForGoogleTokens(
    code,
    redirectUri,
    codeVerifier
  );
  const profile = await getGoogleProfile(accessToken);

  if (!allowedEmails.has(profile.email)) {
    recordAudit("auth.google_denied", req, undefined, {
      reason: "email_not_allowed",
    });
    redirectWithError(res, "google_not_allowed");
    return;
  }

  const [existingByOpenId, existingByEmail] = await Promise.all([
    db.getUserByOpenId(profile.openId),
    db.getUserByEmail(profile.email),
  ]);

  if (
    existingByOpenId &&
    existingByEmail &&
    existingByOpenId.id !== existingByEmail.id
  ) {
    recordAudit("auth.google_denied", req, existingByOpenId.id, {
      reason: "identity_collision",
    });
    redirectWithError(res, "google_account_conflict");
    return;
  }

  let user = existingByOpenId ?? existingByEmail;

  if (user && user.role !== "admin" && user.role !== "super_admin") {
    recordAudit("auth.google_denied", req, user.id, {
      reason: "role_not_allowed",
    });
    redirectWithError(res, "google_not_allowed");
    return;
  }

  if (!user) {
    const ownerEmail = ENV.initialAdminEmail.trim().toLowerCase();
    user = await db.createUser({
      openId: profile.openId,
      name: profile.name,
      email: profile.email,
      loginMethod: "google",
      role: profile.email === ownerEmail ? "super_admin" : "admin",
    });
  } else if (
    user.openId !== profile.openId ||
    user.loginMethod !== "google" ||
    user.name !== profile.name
  ) {
    user =
      (await db.updateUser(user.id, {
        openId: profile.openId,
        name: profile.name,
        email: profile.email,
        loginMethod: "google",
        lastSignedIn: new Date(),
      })) ?? user;
  } else {
    user = (await db.updateUser(user.id, { lastSignedIn: new Date() })) ?? user;
  }

  const sessionToken = await sdk.createSessionToken(user.openId, {
    expiresInMs: SESSION_EXPIRATION_MS,
    name: user.name || user.email || "Admin",
  });

  res.cookie(COOKIE_NAME, sessionToken, {
    ...getSessionCookieOptions(req),
    maxAge: SESSION_EXPIRATION_MS,
  });
  recordAudit("auth.google_login", req, user.id, { method: "google" });
  res.redirect(safeReturnTo(returnTo));
}

export function registerOAuthRoutes(app: Express, basePath = "/api/oauth") {
  app.get(`${basePath}/google`, (req, res) => {
    const redirectUri = getRedirectUri(req);
    if (
      !ENV.googleClientId ||
      !ENV.googleClientSecret ||
      !redirectUri ||
      getAllowedEmails().size === 0
    ) {
      redirectWithError(res, "google_not_configured");
      return;
    }

    const state = crypto.randomBytes(32).toString("hex");
    const { verifier: codeVerifier, challenge: codeChallenge } =
      createPkcePair();
    const returnTo = safeReturnTo(
      typeof req.query.returnTo === "string" ? req.query.returnTo : "/admin"
    );
    const options = oauthCookieOptions(req);

    res.cookie(STATE_COOKIE, state, options);
    res.cookie(RETURN_TO_COOKIE, returnTo, options);
    res.cookie(CODE_VERIFIER_COOKIE, codeVerifier, options);

    const authorizationUrl = new URL(
      "https://accounts.google.com/o/oauth2/v2/auth"
    );
    authorizationUrl.search = new URLSearchParams({
      client_id: ENV.googleClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      prompt: "select_account",
    }).toString();

    res.redirect(authorizationUrl.toString());
  });

  app.get(`${basePath}/google/callback`, async (req, res) => {
    const cookies = getCookies(req);
    const expectedState = cookies[STATE_COOKIE];
    const expectedVerifier = cookies[CODE_VERIFIER_COOKIE];
    const returnTo = safeReturnTo(cookies[RETURN_TO_COOKIE]);
    const clearOptions = { ...oauthCookieOptions(req), maxAge: 0 };

    res.clearCookie(STATE_COOKIE, clearOptions);
    res.clearCookie(RETURN_TO_COOKIE, clearOptions);
    res.clearCookie(CODE_VERIFIER_COOKIE, clearOptions);

    if (typeof req.query.error === "string") {
      recordAudit("auth.google_cancelled", req, undefined, {
        reason: req.query.error.slice(0, 64),
      });
      redirectWithError(res, "google_cancelled");
      return;
    }

    const state = typeof req.query.state === "string" ? req.query.state : "";
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const stateMatches = timingSafeStringEqual(expectedState ?? "", state);
    if (!stateMatches || !code || !expectedVerifier) {
      recordAudit("auth.google_invalid_state", req, undefined, {
        reason: "state_or_verifier_mismatch",
      });
      redirectWithError(res, "google_invalid_state");
      return;
    }

    try {
      await signInGoogleAdmin(req, res, code, expectedVerifier, returnTo);
    } catch (error) {
      logger.error({ err: serializeError(error) }, "Google sign-in failed");
      recordAudit("auth.google_error", req, undefined, {
        reason: "provider_or_database_error",
      });
      redirectWithError(res, "google_unavailable");
    }
  });
}
