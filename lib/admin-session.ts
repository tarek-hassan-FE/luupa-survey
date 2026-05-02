import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "luupa_admin_session";

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

function hmac(secret: string, payload: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createAdminSessionToken(secret: string): string {
  const exp = Date.now() + SESSION_MS;
  const payload = Buffer.from(JSON.stringify({ exp }), "utf8").toString("base64url");
  const sig = hmac(secret, payload);
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(secret: string, token: string): boolean {
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = hmac(secret, payload);
  const a = Buffer.from(sig, "base64url");
  const b = Buffer.from(expected, "base64url");
  if (a.length !== b.length) return false;
  try {
    if (!crypto.timingSafeEqual(a, b)) return false;
  } catch {
    return false;
  }
  let parsed: { exp?: number };
  try {
    parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      exp?: number;
    };
  } catch {
    return false;
  }
  if (typeof parsed.exp !== "number" || Number.isNaN(parsed.exp)) return false;
  if (Date.now() > parsed.exp) return false;
  return true;
}

/** Constant-time compare of UTF-8 strings via SHA-256 digests (fixed length). */
export function adminPasswordMatches(provided: string, expected: string): boolean {
  const hash = (s: string) => crypto.createHash("sha256").update(s, "utf8").digest();
  const a = hash(provided);
  const b = hash(expected);
  return crypto.timingSafeEqual(a, b);
}

export function getAdminSessionSecret(): string | undefined {
  const s = process.env.ADMIN_SESSION_SECRET?.trim();
  return s || undefined;
}

export function getAdminPassword(): string | undefined {
  const p = process.env.ADMIN_PASSWORD?.trim();
  return p || undefined;
}

export function isAdminSessionValid(): boolean {
  const secret = getAdminSessionSecret();
  if (!secret) return false;
  const token = cookies().get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return false;
  return verifyAdminSessionToken(secret, token);
}
