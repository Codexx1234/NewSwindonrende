import crypto from "node:crypto";
import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME, SESSION_EXPIRATION_MS } from "@shared/const";
import * as db from "../db";
import { sdk } from "./sdk";
import { ENV } from "./env";
import { getSessionCookieOptions } from "./cookies";

const STATE_COOKIE = "newswindon_google_oauth_state";
const RETURN_TO_COOKIE = "newswindon_google_oauth_return_to";
const STATE_TTL_MS = 10 * 60 * 1000;

function getCookies(req: Request) {
  return parseCookieHeader(req.headers.cookie ?? "");
}

function getOrigin(req: Request) {
  const forwardedProto = String(req.headers["x-forwarded-proto"] ?? req.protocol)
    .split(",")[0]
    .trim();
  const host = req.get("host");
  return `${forwardedProto === "https" ? "https" : "http"}://${host}`;
}

function getRedirectUri(req: Request) {
  return ENV.googleRedirectUri || (!ENV.isProduction ? `${getOrigin(req)}/api/oauth/google/callback` : "");
}

function getAllowedEmails() {
  return new Set(ENV.googleAllowedEmails);
}

function safeReturnTo(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/admin";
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

async function exchangeCodeForGoogleTokens(code: string, redirectUri: string) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: ENV.googleClientId,
      client_secret: ENV.googleClientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!response.ok) {
    throw new Error("Google token exchange failed");
  }

  const data = (await response.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("Google access token missing");
  return data.access_token;
}

async function getGoogleProfile(accessToken: string) {
  const response = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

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

async function signInGoogleAdmin(req: Request, res: Response, code: string, returnTo: string) {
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

  const accessToken = await exchangeCodeForGoogleTokens(code, redirectUri);
  const profile = await getGoogleProfile(accessToken);

  if (!allowedEmails.has(profile.email)) {
    redirectWithError(res, "google_not_allowed");
    return;
  }

  const existingByOpenId = await db.getUserByOpenId(profile.openId);
  const existingByEmail = await db.getUserByEmail(profile.email);
  let user = existingByOpenId ?? existingByEmail;

  if (user && user.role !== "admin" && user.role !== "super_admin") {
    redirectWithError(res, "google_not_allowed");
    return;
  }

  if (!user) {
    user = await db.createUser({
      openId: profile.openId,
      name: profile.name,
      email: profile.email,
      loginMethod: "google",
      role: "super_admin",
    });
  } else if (user.openId !== profile.openId || user.loginMethod !== "google" || user.name !== profile.name) {
    user = (await db.updateUser(user.id, {
      openId: profile.openId,
      name: profile.name,
      email: profile.email,
      loginMethod: "google",
      lastSignedIn: new Date(),
    })) ?? user;
  }

  const sessionToken = await sdk.createSessionToken(user.openId, {
    expiresInMs: SESSION_EXPIRATION_MS,
    name: user.name || user.email || "Admin",
  });

  res.cookie(COOKIE_NAME, sessionToken, {
    ...getSessionCookieOptions(req),
    maxAge: SESSION_EXPIRATION_MS,
  });
  res.redirect(safeReturnTo(returnTo));
}

export function registerOAuthRoutes(app: Express, basePath = "/api/oauth") {
  app.get(`${basePath}/google`, (req, res) => {
    const redirectUri = getRedirectUri(req);
    if (!ENV.googleClientId || !ENV.googleClientSecret || !redirectUri || getAllowedEmails().size === 0) {
      redirectWithError(res, "google_not_configured");
      return;
    }

    const state = crypto.randomBytes(32).toString("hex");
    const returnTo = safeReturnTo(typeof req.query.returnTo === "string" ? req.query.returnTo : "/admin");
    const options = oauthCookieOptions(req);

    res.cookie(STATE_COOKIE, state, options);
    res.cookie(RETURN_TO_COOKIE, returnTo, options);

    const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorizationUrl.search = new URLSearchParams({
      client_id: ENV.googleClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account",
    }).toString();

    res.redirect(authorizationUrl.toString());
  });

  app.get(`${basePath}/google/callback`, async (req, res) => {
    const cookies = getCookies(req);
    const expectedState = cookies[STATE_COOKIE];
    const returnTo = safeReturnTo(cookies[RETURN_TO_COOKIE]);
    const clearOptions = { ...oauthCookieOptions(req), maxAge: 0 };

    res.clearCookie(STATE_COOKIE, clearOptions);
    res.clearCookie(RETURN_TO_COOKIE, clearOptions);

    if (typeof req.query.error === "string") {
      redirectWithError(res, "google_cancelled");
      return;
    }

    const state = typeof req.query.state === "string" ? req.query.state : "";
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const stateMatches = Boolean(expectedState && state && expectedState.length === state.length && crypto.timingSafeEqual(Buffer.from(expectedState), Buffer.from(state)));
    if (!stateMatches || !code) {
      redirectWithError(res, "google_invalid_state");
      return;
    }

    try {
      await signInGoogleAdmin(req, res, code, returnTo);
    } catch (error) {
      console.error("[OAuth] Google sign-in failed:", error instanceof Error ? error.message : "unknown error");
      redirectWithError(res, "google_unavailable");
    }
  });
}
