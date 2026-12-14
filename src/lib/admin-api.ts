import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";
import {
  ADMIN_SESSION_COOKIE,
  getActiveAdminSession,
  getAdminSecretPath,
  verifySameOriginRequest,
  type ActiveAdminSession,
} from "@/lib/auth";

export async function requireAdminSession(
  request?: Request
): Promise<
  { ok: true; session: ActiveAdminSession } | { ok: false; response: NextResponse }
> {
  if (!getAdminSecretPath()) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Not found" }, { status: 404 }),
    };
  }

  if (
    request &&
    request.method !== "GET" &&
    request.method !== "HEAD" &&
    !verifySameOriginRequest(request)
  ) {
    return {
      ok: false,
      response: NextResponse.json({ error: "CSRF validation failed" }, { status: 403 }),
    };
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!rawToken || rawToken.length < 32) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Database is not configured (DATABASE_URL missing)." },
        { status: 503 }
      ),
    };
  }

  const session = await getActiveAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  return { ok: true, session };
}
