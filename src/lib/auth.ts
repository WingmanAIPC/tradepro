import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Shared-password gate.
 *
 * The cookie holds `v1.<issuedAt>.<signature>`, an HMAC signed with a key
 * derived from SITE_PASSWORD (+ optional AUTH_SECRET). Rotating either value
 * invalidates every existing session.
 */
export const SESSION_COOKIE = "tp_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days, in seconds

function signingKey(): string | null {
  const password = process.env.SITE_PASSWORD;
  if (!password) return null;
  const extra = process.env.AUTH_SECRET ?? "";
  return createHash("sha256").update(`tradepro|${password}|${extra}`).digest("hex");
}

export function isAuthConfigured(): boolean {
  return Boolean(process.env.SITE_PASSWORD);
}

export function createSessionToken(now = Date.now()): string {
  const key = signingKey();
  if (!key) throw new Error("SITE_PASSWORD is not configured");
  const payload = `v1.${now}`;
  const signature = createHmac("sha256", key).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | null | undefined): boolean {
  if (!token) return false;
  const key = signingKey();
  if (!key) return false;

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;

  const issuedAt = Number(parts[1]);
  if (!Number.isFinite(issuedAt)) return false;
  const age = Date.now() - issuedAt;
  if (age < -60_000 || age > SESSION_MAX_AGE * 1000) return false;

  const expected = createHmac("sha256", key).update(`v1.${parts[1]}`).digest("base64url");
  const given = Buffer.from(parts[2]);
  const wanted = Buffer.from(expected);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

export function checkPassword(input: string): boolean {
  const password = process.env.SITE_PASSWORD;
  if (!password) return false;
  // Hash both sides so the comparison is constant-time regardless of length.
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(password).digest();
  return timingSafeEqual(a, b);
}
