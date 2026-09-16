import { createHash } from "node:crypto";
import { SignJWT } from "jose";
import { afterEach, describe, expect, it } from "vitest";
import { ENV } from "./_core/env";
import { createPkcePair, timingSafeStringEqual } from "./_core/oauth";
import {
  decryptJson,
  decryptText,
  encryptJson,
  encryptText,
} from "./_core/fieldEncryption";
import { sdk } from "./_core/sdk";
import { isAllowedMutationOrigin } from "./_core/origin";

describe("PKCE helpers", () => {
  it("creates a verifier and S256 challenge pair", () => {
    const { verifier, challenge } = createPkcePair();
    expect(verifier).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(challenge).toBe(
      createHash("sha256").update(verifier).digest("base64url")
    );
    expect(challenge).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("compares OAuth state without accepting different-length values", () => {
    expect(timingSafeStringEqual("same-state", "same-state")).toBe(true);
    expect(timingSafeStringEqual("same-state", "same-stats")).toBe(false);
    expect(timingSafeStringEqual("same-state", "same")).toBe(false);
  });
});

describe("field encryption", () => {
  const originalKey = ENV.dataEncryptionKey;

  afterEach(() => {
    ENV.dataEncryptionKey = originalKey;
  });

  it("encrypts and decrypts a versioned AES-256-GCM envelope", () => {
    ENV.dataEncryptionKey =
      "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    const encrypted = encryptText("dato sensible");
    expect(encrypted).toMatch(/^v1\./);
    expect(decryptText(encrypted)).toBe("dato sensible");
  });

  it("round-trips only selected contact fields", () => {
    ENV.dataEncryptionKey =
      "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    const encrypted = encryptJson({
      phone: "+54 11 5555 5555",
      message: "consulta privada",
    });
    expect(decryptJson(encrypted)).toEqual({
      phone: "+54 11 5555 5555",
      message: "consulta privada",
    });
  });

  it("returns plaintext legacy values when no envelope is present", () => {
    ENV.dataEncryptionKey = "";
    expect(decryptText("legacy-value")).toBe("legacy-value");
  });
});

describe("mutation origin validation", () => {
  const request = (
    origin: string | undefined,
    host = "newswindon-web.onrender.com"
  ) => ({
    protocol: "https",
    get(name: string) {
      if (name === "origin") return origin;
      if (name === "host") return host;
      if (name === "x-forwarded-proto") return "https";
      return undefined;
    },
  });

  it("allows same-origin browser mutations", () => {
    expect(
      isAllowedMutationOrigin(request("https://newswindon-web.onrender.com"))
    ).toBe(true);
  });

  it("allows the configured public origin behind Render", () => {
    expect(
      isAllowedMutationOrigin(
        request("https://newswindon.com"),
        "https://newswindon.com"
      )
    ).toBe(true);
  });

  it("rejects cross-site browser mutations and allows requests without Origin", () => {
    expect(isAllowedMutationOrigin(request("https://evil.example"))).toBe(
      false
    );
    expect(isAllowedMutationOrigin(request(undefined))).toBe(true);
  });
});

describe("JWT revocation", () => {
  it("rejects a token after it is revoked", async () => {
    ENV.dataEncryptionKey = "";
    const token = await sdk.createSessionToken("security-test-user", {
      expiresInMs: 60_000,
    });
    expect(await sdk.verifySession(token)).not.toBeNull();
    await sdk.revokeSessionToken(token);
    expect(await sdk.verifySession(token)).toBeNull();
  });

  it("rejects a correctly signed token issued for another app id", async () => {
    const secret = new TextEncoder().encode(ENV.cookieSecret);
    const token = await new SignJWT({
      openId: "cross-app-user",
      appId: `${ENV.appId}-other`,
      name: "Cross app",
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setJti("cross-app-test-jti")
      .setIssuedAt()
      .setExpirationTime("1m")
      .sign(secret);

    expect(await sdk.verifySession(token)).toBeNull();
  });
});
