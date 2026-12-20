import "server-only";
import crypto from "node:crypto";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, isDatabaseConfigured } from "@/db";
import {
  adminSessions,
  authAuditLogs,
  authLockouts,
  type AuthAuditEvent,
} from "@/db/schema";

export const ADMIN_SESSION_COOKIE = "scantap_admin_session";
export const DEVICE_ID_COOKIE = "st_device_id";

export const SESSION_TTL_REMEMBER_SEC = 60 * 60 * 24 * 7; // 7 days
export const SESSION_TTL_SHORT_SEC = 60 * 60 * 12; // 12 hours
const DEVICE_COOKIE_TTL_SEC = 60 * 60 * 24 * 365; // 1 year

const LOCKOUT_DURATIONS_SEC = {
  1: 60 * 60, // 1 hour (3 failures)
  2: 2 * 60 * 60, // 2 hours (6 failures)
  3: 24 * 60 * 60, // 24 hours (9+ failures)
} as const;

const FORBIDDEN_ADMIN_PATHS = new Set([
  "admin",
  "login",
  "dashboard",
  "wp-admin",
  "api",
]);

export interface ActiveAdminSession {
  sessionId: string;
  deviceLabel: string;
  ipMasked: string;
  expiresAt: Date;
}

export function getAdminSecretPath(): string | null {
  const raw = process.env.ADMIN_SECRET_PATH?.trim();
  if (!raw || raw.length < 6) return null;
  const cleaned = raw.replace(/^\/+|\/+$/g, "");
  if (
    !cleaned ||
    cleaned.includes("/") ||
    FORBIDDEN_ADMIN_PATHS.has(cleaned.toLowerCase())
  ) {
    return null;
  }
  return cleaned;
}

export function isAdminSecretPath(segment: string): boolean {
  const expected = getAdminSecretPath();
  if (!expected) return false;
  const a = sha256Buffer(segment);
  const b = sha256Buffer(expected);
  return crypto.timingSafeEqual(a, b);
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error(
      "SESSION_SECRET is missing or too short (minimum 16 characters)."
    );
  }
  return secret;
}

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function hmacHex(value: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(value, "utf8").digest("hex");
}

function timingSafeEqualStr(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

export function extractClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "0.0.0.0";
}

export function hashIp(ip: string): string {
  const secret = process.env.SESSION_SECRET?.trim() || "scantap-ip-salt";
  return hmacHex(ip, secret);
}

export function maskIp(ip: string): string {
  if (!ip || ip === "0.0.0.0") return "unknown";
  if (ip.includes(".")) {
    const parts = ip.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.*.*`;
    }
  }
  if (ip.includes(":")) {
    const parts = ip.split(":").filter(Boolean);
    return `${parts.slice(0, 2).join(":") || "::"}::*`;
  }
  return "masked";
}

export function parseDeviceLabel(userAgent: string): string {
  const ua = userAgent || "";
  let browser = "Browser";
  if (/curl\//i.test(ua)) browser = "curl";
  else if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = "Safari";

  let os = "Unknown OS";
  if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Linux/i.test(ua)) os = "Linux";

  return `${browser} · ${os}`;
}

export function signDeviceId(deviceId: string): string {
  const secret = getSessionSecret();
  const sig = hmacHex(deviceId, secret).slice(0, 32);
  return `${deviceId}.${sig}`;
}

export function verifySignedDeviceCookie(
  rawCookie: string | undefined | null
): string | null {
  if (!rawCookie) return null;
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret) return null;

  const dotIdx = rawCookie.indexOf(".");
  if (dotIdx <= 0) return null;
  const deviceId = rawCookie.slice(0, dotIdx);
  const sig = rawCookie.slice(dotIdx + 1);
  if (!/^[a-f0-9-]{16,64}$/i.test(deviceId) || !sig) return null;

  const expectedSig = hmacHex(deviceId, secret).slice(0, 32);
  if (!timingSafeEqualStr(sig, expectedSig)) return null;
  return deviceId;
}

export function createDeviceCookieValue(): { deviceId: string; cookieValue: string } {
  const deviceId = crypto.randomUUID();
  return {
    deviceId,
    cookieValue: signDeviceId(deviceId),
  };
}

export function shouldUseSecureCookie(request?: Request): boolean {
  if (process.env.VERCEL === "1" || process.env.VERCEL_ENV) {
    return true;
  }
  if (request) {
    const proto = request.headers.get("x-forwarded-proto");
    if (proto) {
      return proto.split(",")[0].trim() === "https";
    }
    if (request.url.startsWith("https://")) {
      return true;
    }
    return false;
  }
  return process.env.NODE_ENV === "production";
}

export function getDeviceCookieOptions(request?: Request) {
  return {
    name: DEVICE_ID_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: shouldUseSecureCookie(request),
    maxAge: DEVICE_COOKIE_TTL_SEC,
  };
}

export function getSessionCookieOptions(maxAgeSeconds: number, request?: Request) {
  return {
    name: ADMIN_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "strict" as const,
    path: "/",
    secure: shouldUseSecureCookie(request),
    maxAge: maxAgeSeconds,
  };
}

/**
 * When ADMIN_USERNAME is configured, login requires both username and passcode.
 * When ADMIN_USERNAME is omitted, login operates in passcode-only mode.
 */
export function isAdminUsernameRequired(): boolean {
  return Boolean(process.env.ADMIN_USERNAME?.trim());
}

/**
 * Verifies ADMIN_PASSWORD / ADMIN_PASSWORD_HASH (scrypt:salt:hex) and optional ADMIN_USERNAME
 * using constant-time comparison so neither field leaks timing differences.
 */
export function verifyAdminCredentials(
  usernameInput: string,
  passwordInput: string
): { ok: true } | { ok: false; reason: "unconfigured" | "invalid" } {
  const expectedUser = process.env.ADMIN_USERNAME?.trim();
  const expectedPasswordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const expectedPassword = process.env.ADMIN_PASSWORD;
  const secretPath = getAdminSecretPath();
  const sessionSecret = process.env.SESSION_SECRET?.trim();

  if (
    (!expectedPasswordHash && !expectedPassword) ||
    !secretPath ||
    !sessionSecret ||
    sessionSecret.length < 16
  ) {
    return { ok: false, reason: "unconfigured" };
  }

  const userOk = expectedUser
    ? timingSafeEqualStr(usernameInput.trim(), expectedUser)
    : true;

  let passOk = false;
  if (expectedPasswordHash) {
    passOk = verifyScryptHash(passwordInput, expectedPasswordHash);
  } else if (expectedPassword) {
    passOk = timingSafeEqualStr(passwordInput, expectedPassword);
  }

  if (!userOk || !passOk) {
    return { ok: false, reason: "invalid" };
  }
  return { ok: true };
}

function verifyScryptHash(password: string, stored: string): boolean {
  // Supported formats: "scrypt:<salt>:<hexKey>" or "scrypt$<salt>$<hexKey>"
  const sep = stored.includes("$") ? "$" : ":";
  const parts = stored.split(sep);
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hexKey] = parts;
  if (!salt || !hexKey || hexKey.length % 2 !== 0) {
    return false;
  }
  try {
    const keyBuf = Buffer.from(hexKey, "hex");
    if (keyBuf.length < 16) return false;
    const derived = crypto.scryptSync(password, salt, keyBuf.length);
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

export async function checkLockoutStatus(params: {
  ipHash: string;
  deviceId: string | null;
}): Promise<{
  locked: boolean;
  retryAfterSeconds: number;
  lockedUntil: Date | null;
}> {
  const db = getDb();
  const now = new Date();
  const keys = [`ip:${params.ipHash}`];
  if (params.deviceId) {
    keys.push(`dev:${params.deviceId}`);
  }

  const rows = await db
    .select()
    .from(authLockouts)
    .where(
      keys.length === 2
        ? sql`${authLockouts.key} IN (${keys[0]}, ${keys[1]})`
        : eq(authLockouts.key, keys[0])
    );

  let maxLockedUntil: Date | null = null;
  for (const row of rows) {
    if (row.lockedUntil && row.lockedUntil > now) {
      if (!maxLockedUntil || row.lockedUntil > maxLockedUntil) {
        maxLockedUntil = row.lockedUntil;
      }
    }
  }

  if (!maxLockedUntil) {
    return { locked: false, retryAfterSeconds: 0, lockedUntil: null };
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((maxLockedUntil.getTime() - now.getTime()) / 1000)
  );
  return { locked: true, retryAfterSeconds, lockedUntil: maxLockedUntil };
}

function computeNextLockout(nextAttempts: number): {
  level: number;
  durationSec: number;
} | null {
  if (nextAttempts >= 9) {
    return { level: 3, durationSec: LOCKOUT_DURATIONS_SEC[3] };
  }
  if (nextAttempts === 6) {
    return { level: 2, durationSec: LOCKOUT_DURATIONS_SEC[2] };
  }
  if (nextAttempts === 3) {
    return { level: 1, durationSec: LOCKOUT_DURATIONS_SEC[1] };
  }
  return null;
}

export async function recordFailedLoginAttempt(params: {
  ipHash: string;
  deviceId: string;
  usernameAttempted: string;
  userAgent: string;
}): Promise<{
  locked: boolean;
  retryAfterSeconds: number;
  lockedUntil: Date | null;
  attempts: number;
}> {
  const db = getDb();
  const now = new Date();
  const keys = [`ip:${params.ipHash}`, `dev:${params.deviceId}`];

  const result = await db.transaction(async (tx) => {
    let maxAttempts = 0;
    let triggeredLock: { level: number; durationSec: number } | null = null;

    for (const key of keys) {
      const [existing] = await tx
        .select()
        .from(authLockouts)
        .where(eq(authLockouts.key, key))
        .limit(1);

      const nextAttempts = (existing?.failedAttempts ?? 0) + 1;
      if (nextAttempts > maxAttempts) maxAttempts = nextAttempts;

      const lockSpec = computeNextLockout(nextAttempts);
      const lockedUntil = lockSpec
        ? new Date(now.getTime() + lockSpec.durationSec * 1000)
        : null;
      const nextLevel = lockSpec
        ? lockSpec.level
        : (existing?.lockoutLevel ?? 0);

      if (lockSpec && (!triggeredLock || lockSpec.durationSec > triggeredLock.durationSec)) {
        triggeredLock = lockSpec;
      }

      if (existing) {
        await tx
          .update(authLockouts)
          .set({
            failedAttempts: nextAttempts,
            lockedUntil,
            lockoutLevel: nextLevel,
            lastAttemptAt: now,
          })
          .where(eq(authLockouts.key, key));
      } else {
        await tx.insert(authLockouts).values({
          key,
          failedAttempts: nextAttempts,
          lockedUntil,
          lockoutLevel: nextLevel,
          lastAttemptAt: now,
        });
      }
    }

    // If IP key hit threshold (e.g. 3/6/9) while device cookie was fresh, sync lock onto device key too
    if (triggeredLock) {
      const lockedUntil = new Date(
        now.getTime() + triggeredLock.durationSec * 1000
      );
      for (const key of keys) {
        await tx
          .update(authLockouts)
          .set({
            lockedUntil,
            lockoutLevel: triggeredLock.level,
            lastAttemptAt: now,
          })
          .where(eq(authLockouts.key, key));
      }
    }

    await tx.insert(authAuditLogs).values({
      event: triggeredLock ? "lockout_triggered" : "login_failed",
      usernameAttempted: params.usernameAttempted.slice(0, 120) || null,
      ipHash: params.ipHash,
      userAgent: params.userAgent.slice(0, 300),
      deviceId: params.deviceId,
    });

    if (triggeredLock) {
      return {
        locked: true,
        retryAfterSeconds: triggeredLock.durationSec,
        lockedUntil: new Date(now.getTime() + triggeredLock.durationSec * 1000),
        attempts: maxAttempts,
      };
    }

    return {
      locked: false,
      retryAfterSeconds: 0,
      lockedUntil: null,
      attempts: maxAttempts,
    };
  });

  return result;
}

export async function createAdminSession(params: {
  ip: string;
  ipHash: string;
  deviceId: string;
  userAgent: string;
  username: string;
  rememberMe: boolean;
}): Promise<{ rawToken: string; maxAgeSeconds: number }> {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = sha256Hex(rawToken);
  const maxAgeSeconds = params.rememberMe
    ? SESSION_TTL_REMEMBER_SEC
    : SESSION_TTL_SHORT_SEC;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + maxAgeSeconds * 1000);

  await db.transaction(async (tx) => {
    // Reset brute-force lockouts for both IP and device on valid auth
    await tx
      .delete(authLockouts)
      .where(
        sql`${authLockouts.key} IN (${`ip:${params.ipHash}`}, ${`dev:${params.deviceId}`})`
      );

    await tx.insert(adminSessions).values({
      tokenHash,
      deviceLabel: parseDeviceLabel(params.userAgent),
      ipMasked: maskIp(params.ip),
      expiresAt,
    });

    await tx.insert(authAuditLogs).values({
      event: "login_success",
      usernameAttempted: params.username.slice(0, 120),
      ipHash: params.ipHash,
      userAgent: params.userAgent.slice(0, 300),
      deviceId: params.deviceId,
    });
  });

  return { rawToken, maxAgeSeconds };
}

export async function recordAuditLog(params: {
  event: AuthAuditEvent;
  usernameAttempted?: string | null;
  ipHash: string;
  userAgent: string;
  deviceId: string;
}) {
  const db = getDb();
  await db.insert(authAuditLogs).values({
    event: params.event,
    usernameAttempted: params.usernameAttempted ?? null,
    ipHash: params.ipHash,
    userAgent: params.userAgent.slice(0, 300),
    deviceId: params.deviceId,
  });
}

export async function getActiveAdminSession(): Promise<ActiveAdminSession | null> {
  if (!getAdminSecretPath() || !isDatabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!rawToken || rawToken.length < 32) {
    return null;
  }

  try {
    const db = getDb();
    const tokenHash = sha256Hex(rawToken);
    const now = new Date();
    const [row] = await db
      .select({
        id: adminSessions.id,
        deviceLabel: adminSessions.deviceLabel,
        ipMasked: adminSessions.ipMasked,
        expiresAt: adminSessions.expiresAt,
      })
      .from(adminSessions)
      .where(
        and(
          eq(adminSessions.tokenHash, tokenHash),
          isNull(adminSessions.revokedAt),
          gt(adminSessions.expiresAt, now)
        )
      )
      .limit(1);

    if (!row) return null;
    return {
      sessionId: row.id,
      deviceLabel: row.deviceLabel,
      ipMasked: row.ipMasked,
      expiresAt: row.expiresAt,
    };
  } catch {
    return null;
  }
}

/**
 * Server-side guard for Node.js App Router pages inside /${ADMIN_SECRET_PATH}.
 */
export async function requireAdminPageSession(
  secretSegment: string
): Promise<ActiveAdminSession> {
  if (!isAdminSecretPath(secretSegment)) {
    throw new Error("Invalid admin path.");
  }
  const session = await getActiveAdminSession();
  if (!session) {
    redirect(`/${secretSegment}/login`);
  }
  return session;
}

export async function revokeCurrentSession(params: {
  ipHash: string;
  userAgent: string;
  deviceId: string;
}) {
  if (!isDatabaseConfigured()) return;
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!rawToken) return;

  const db = getDb();
  const tokenHash = sha256Hex(rawToken);
  await db
    .update(adminSessions)
    .set({ revokedAt: new Date() })
    .where(eq(adminSessions.tokenHash, tokenHash));

  await recordAuditLog({
    event: "logout",
    ipHash: params.ipHash,
    userAgent: params.userAgent,
    deviceId: params.deviceId,
  });
}

/**
 * Verifies same-origin for mutating requests (CSRF defense-in-depth alongside SameSite=Strict).
 */
export function verifySameOriginRequest(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return false;
  }

  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (!host || originHost !== host) {
        return false;
      }
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (!origin && referer) {
    try {
      const refererHost = new URL(referer).host;
      if (!host || refererHost !== host) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}
