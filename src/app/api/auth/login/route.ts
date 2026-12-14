import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";
import {
  checkLockoutStatus,
  createAdminSession,
  createDeviceCookieValue,
  DEVICE_ID_COOKIE,
  extractClientIp,
  getAdminSecretPath,
  getDeviceCookieOptions,
  getSessionCookieOptions,
  hashIp,
  isAdminUsernameRequired,
  recordFailedLoginAttempt,
  verifyAdminCredentials,
  verifySameOriginRequest,
  verifySignedDeviceCookie,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!getAdminSecretPath()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!verifySameOriginRequest(request)) {
    return NextResponse.json(
      { error: "CSRF validation failed" },
      { status: 403 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "База данных не настроена на сервере." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      username?: unknown;
      password?: unknown;
      rememberMe?: unknown;
    } | null;

    const username = typeof body?.username === "string" ? body.username : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const rememberMe =
      typeof body?.rememberMe === "boolean" ? body.rememberMe : true;

    const cookieStore = await cookies();
    const existingDeviceId = verifySignedDeviceCookie(
      cookieStore.get(DEVICE_ID_COOKIE)?.value
    );
    const device = existingDeviceId
      ? { deviceId: existingDeviceId, cookieValue: null }
      : createDeviceCookieValue();

    const attachDeviceCookie = (res: NextResponse) => {
      if (device.cookieValue) {
        res.cookies.set({
          ...getDeviceCookieOptions(request),
          value: device.cookieValue,
        });
      }
      return res;
    };

    const ip = extractClientIp(request.headers);
    const ipHash = hashIp(ip);
    const userAgent = request.headers.get("user-agent") || "unknown";

    // Check PostgreSQL brute-force lockouts BEFORE checking credentials
    const currentLock = await checkLockoutStatus({
      ipHash,
      deviceId: device.deviceId,
    });

    if (currentLock.locked) {
      const res = NextResponse.json(
        {
          error: "Слишком много неудачных попыток входа",
          retryAfterSeconds: currentLock.retryAfterSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(currentLock.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        }
      );
      return attachDeviceCookie(res);
    }

    const requireUsername = isAdminUsernameRequired();

    if ((requireUsername && !username.trim()) || !password) {
      const res = NextResponse.json(
        { error: "Неверные учётные данные" },
        { status: 401 }
      );
      return attachDeviceCookie(res);
    }

    const credCheck = verifyAdminCredentials(username, password);
    if (!credCheck.ok) {
      if (credCheck.reason === "unconfigured") {
        return NextResponse.json(
          {
            error:
              "Учётные данные администратора не настроены (проверьте ADMIN_PASSWORD/HASH, ADMIN_SECRET_PATH, SESSION_SECRET).",
          },
          { status: 500 }
        );
      }

      const failResult = await recordFailedLoginAttempt({
        ipHash,
        deviceId: device.deviceId,
        usernameAttempted: username.trim() || (requireUsername ? "" : "passcode-admin"),
        userAgent,
      });

      if (failResult.locked) {
        const res = NextResponse.json(
          {
            error: "Слишком много неудачных попыток входа",
            retryAfterSeconds: failResult.retryAfterSeconds,
          },
          {
            status: 429,
            headers: {
              "Retry-After": String(failResult.retryAfterSeconds),
              "Cache-Control": "no-store",
            },
          }
        );
        return attachDeviceCookie(res);
      }

      const res = NextResponse.json(
        { error: "Неверные учётные данные" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
      return attachDeviceCookie(res);
    }

    const { rawToken, maxAgeSeconds } = await createAdminSession({
      ip,
      ipHash,
      deviceId: device.deviceId,
      userAgent,
      username: username.trim() || "passcode-admin",
      rememberMe,
    });

    const response = NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } }
    );
    response.cookies.set({
      ...getSessionCookieOptions(maxAgeSeconds, request),
      value: rawToken,
    });
    return attachDeviceCookie(response);
  } catch (err) {
    console.error("[auth] Login error:", err);
    return NextResponse.json(
      { error: "Внутренняя ошибка при входе." },
      { status: 500 }
    );
  }
}
