import crypto from "node:crypto";
import type { InsertContact } from "../../drizzle/schema";
import { ENV } from "./env";
import { logger, serializeError } from "./logger";

const ENVELOPE_VERSION = "v1";
const IV_BYTES = 12;

export const CONTACT_SENSITIVE_FIELDS = [
  "phone",
  "age",
  "currentLevel",
  "courseInterest",
  "message",
  "companyName",
  "employeeCount",
  "utmSource",
  "utmMedium",
  "utmCampaign",
  "referrer",
  "notes",
] as const;

export type ContactSensitiveField = (typeof CONTACT_SENSITIVE_FIELDS)[number];
export type ContactSensitiveData = Partial<
  Pick<InsertContact, ContactSensitiveField>
>;

function getEncryptionKey(): Buffer | null {
  const raw = ENV.dataEncryptionKey;
  if (!raw) return null;

  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }

  if (/^[A-Za-z0-9_-]{43}$/.test(raw)) {
    const decoded = Buffer.from(raw, "base64url");
    if (decoded.length === 32) return decoded;
  }

  return null;
}

export function isFieldEncryptionConfigured() {
  return getEncryptionKey() !== null;
}

export function encryptText(value: string): string | null {
  const key = getEncryptionKey();
  if (!key) return null;

  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    ENVELOPE_VERSION,
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function decryptText(value: string | null | undefined): string | null {
  if (value == null) return null;
  if (!value.startsWith(`${ENVELOPE_VERSION}.`)) return value;

  const key = getEncryptionKey();
  if (!key) return null;

  try {
    const [, ivEncoded, authTagEncoded, encryptedEncoded] = value.split(".");
    if (!ivEncoded || !authTagEncoded || !encryptedEncoded) return null;
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      key,
      Buffer.from(ivEncoded, "base64url")
    );
    decipher.setAuthTag(Buffer.from(authTagEncoded, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(encryptedEncoded, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch (error) {
    logger.warn(
      { err: serializeError(error) },
      "Unable to decrypt a sensitive field envelope"
    );
    return null;
  }
}

export function encryptJson(data: ContactSensitiveData): string | null {
  const entries = Object.entries(data).filter(
    ([, value]) => value !== undefined
  );
  if (entries.length === 0) return null;
  return encryptText(JSON.stringify(Object.fromEntries(entries)));
}

export function decryptJson(
  value: string | null | undefined
): ContactSensitiveData {
  if (!value) return {};
  const plaintext = decryptText(value);
  if (!plaintext) return {};

  try {
    const parsed = JSON.parse(plaintext) as Record<string, unknown>;
    const result: ContactSensitiveData = {};
    for (const field of CONTACT_SENSITIVE_FIELDS) {
      const fieldValue = parsed[field];
      if (typeof fieldValue === "string") {
        result[field] = fieldValue;
      }
    }
    return result;
  } catch (error) {
    logger.warn(
      { err: serializeError(error) },
      "Unable to parse a sensitive field envelope"
    );
    return {};
  }
}

export function splitContactSensitiveData(input: Partial<InsertContact>) {
  const clear: Record<string, unknown> = { ...input };
  const sensitive: ContactSensitiveData = {};

  for (const field of CONTACT_SENSITIVE_FIELDS) {
    if (field in clear) {
      sensitive[field] = clear[field] as never;
      delete clear[field];
    }
  }

  return { clear, sensitive };
}

export function mergeContactSensitiveData(
  contact: ContactSensitiveData,
  updates: ContactSensitiveData
): ContactSensitiveData {
  return { ...contact, ...updates };
}
