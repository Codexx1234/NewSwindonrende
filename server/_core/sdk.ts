/**
 * SDK interno reemplazado - Sin dependencia de Manus OAuth.
 * Usa JWT propio para sesiones y login local por email/password.
 */
import { randomUUID } from "node:crypto";
import { COOKIE_NAME, SESSION_EXPIRATION_MS } from "@shared/const";
import { ForbiddenError } from "@shared/_core/errors";
import { parse as parseCookieHeader } from "cookie";
import type { Request } from "express";
import { SignJWT, jwtVerify } from "jose";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { ENV } from "./env";
import { redisExists, redisKey, redisSet } from "./redis";

export type SessionPayload = {
  openId: string;
  appId: string;
  name: string;
  jti?: string;
  exp?: number;
};

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

const localRevokedSessions = new Map<string, number>();
const MAX_LOCAL_REVOCATIONS = 10_000;

function pruneLocalRevocations(now = Date.now()) {
  localRevokedSessions.forEach((expiresAt, jti) => {
    if (expiresAt <= now) localRevokedSessions.delete(jti);
  });

  while (localRevokedSessions.size > MAX_LOCAL_REVOCATIONS) {
    const oldestJti = localRevokedSessions.keys().next().value as
      | string
      | undefined;
    if (!oldestJti) break;
    localRevokedSessions.delete(oldestJti);
  }
}

class SDKServer {
  private getSessionSecret(): Uint8Array {
    return new TextEncoder().encode(ENV.cookieSecret);
  }

  private parseCookies(cookieHeader: string | undefined): Map<string, string> {
    if (!cookieHeader) return new Map();
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }

  async createSessionToken(
    openId: string,
    options: { expiresInMs?: number; name?: string } = {}
  ): Promise<string> {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? SESSION_EXPIRATION_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1000);
    const secretKey = this.getSessionSecret();

    return new SignJWT({
      openId,
      appId: ENV.appId,
      name: options.name || "",
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setJti(randomUUID())
      .setIssuedAt(Math.floor(issuedAt / 1000))
      .setExpirationTime(expirationSeconds)
      .sign(secretKey);
  }

  async verifySession(
    cookieValue: string | undefined | null
  ): Promise<SessionPayload | null> {
    if (!cookieValue) return null;

    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"],
      });
      const { openId, appId, name, jti, exp } = payload as Record<
        string,
        unknown
      >;

      if (
        !isNonEmptyString(openId) ||
        !isNonEmptyString(appId) ||
        appId !== ENV.appId
      ) {
        return null;
      }

      if (isNonEmptyString(jti)) {
        pruneLocalRevocations();
        if (
          localRevokedSessions.has(jti) ||
          (await redisExists(redisKey("session-revoked", jti)))
        ) {
          return null;
        }
      }

      return {
        openId,
        appId,
        name: typeof name === "string" ? name : "",
        ...(isNonEmptyString(jti) ? { jti } : {}),
        ...(typeof exp === "number" ? { exp } : {}),
      };
    } catch {
      return null;
    }
  }

  async revokeSessionToken(
    cookieValue: string | undefined | null
  ): Promise<void> {
    if (!cookieValue) return;

    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"],
        clockTolerance: 5,
      });
      const { jti, exp, appId } = payload as Record<string, unknown>;
      if (!isNonEmptyString(jti) || appId !== ENV.appId) return;

      const expiresAt =
        typeof exp === "number"
          ? exp * 1000
          : Date.now() + SESSION_EXPIRATION_MS;
      const ttlSeconds = Math.max(
        1,
        Math.ceil((expiresAt - Date.now()) / 1000)
      );
      localRevokedSessions.set(jti, expiresAt);
      pruneLocalRevocations();
      await redisSet(redisKey("session-revoked", jti), "1", ttlSeconds);
    } catch {
      // Invalid or expired cookies are already unusable; do not make logout fail.
    }
  }

  async authenticateRequest(req: Request): Promise<User> {
    const cookies = this.parseCookies(req.headers.cookie);
    const sessionCookie = cookies.get(COOKIE_NAME);
    const session = await this.verifySession(sessionCookie);

    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }

    const user = await db.getUserByOpenId(session.openId);

    if (!user) {
      throw ForbiddenError("User not found");
    }

    return user;
  }
}

export const sdk = new SDKServer();

export function getSessionCookie(req: Request): string | undefined {
  const cookies = parseCookieHeader(req.headers.cookie ?? "");
  return cookies[COOKIE_NAME];
}
