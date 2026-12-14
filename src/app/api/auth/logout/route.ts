import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  DEVICE_ID_COOKIE,
  extractClientIp,
  getSessionCookieOptions,
  hashIp,
  revokeCurrentSession,
  verifySameOriginRequest,
  verifySignedDeviceCookie,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json(
      { error: "CSRF validation failed" },
      { status: 403 }
    );
  }

  const cookieStore = await cookies();
  const deviceId =
    verifySignedDeviceCookie(cookieStore.get(DEVICE_ID_COOKIE)?.value) ??
    "unknown";

  await revokeCurrentSession({
    ipHash: hashIp(extractClientIp(request.headers)),
    userAgent: request.headers.get("user-agent") || "unknown",
    deviceId,
  });

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    ...getSessionCookieOptions(0, request),
    value: "",
    maxAge: 0,
  });
  return response;
}
