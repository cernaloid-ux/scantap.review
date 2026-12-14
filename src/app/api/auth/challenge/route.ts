import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";
import {
  checkLockoutStatus,
  createDeviceCookieValue,
  DEVICE_ID_COOKIE,
  extractClientIp,
  getAdminSecretPath,
  getDeviceCookieOptions,
  hashIp,
  verifySignedDeviceCookie,
} from "@/lib/auth";

export async function GET(request: Request) {
  if (!getAdminSecretPath()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const cookieStore = await cookies();
  const existingDeviceId = verifySignedDeviceCookie(
    cookieStore.get(DEVICE_ID_COOKIE)?.value
  );

  const device = existingDeviceId
    ? { deviceId: existingDeviceId, cookieValue: null }
    : createDeviceCookieValue();

  let lockState = { locked: false, retryAfterSeconds: 0 };
  if (isDatabaseConfigured()) {
    const ipHash = hashIp(extractClientIp(request.headers));
    const status = await checkLockoutStatus({
      ipHash,
      deviceId: device.deviceId,
    });
    lockState = {
      locked: status.locked,
      retryAfterSeconds: status.retryAfterSeconds,
    };
  }

  const response = NextResponse.json(lockState, {
    headers: { "Cache-Control": "no-store" },
  });

  if (device.cookieValue) {
    response.cookies.set({
      ...getDeviceCookieOptions(request),
      value: device.cookieValue,
    });
  }

  return response;
}
