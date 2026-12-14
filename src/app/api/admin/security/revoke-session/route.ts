import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { adminSessions } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";
import {
  DEVICE_ID_COOKIE,
  extractClientIp,
  hashIp,
  recordAuditLog,
  verifySignedDeviceCookie,
} from "@/lib/auth";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as {
    sessionId?: unknown;
  } | null;
  const sessionId =
    typeof body?.sessionId === "string" ? body.sessionId.trim() : "";

  if (!UUID_REGEX.test(sessionId)) {
    return NextResponse.json({ error: "Invalid sessionId." }, { status: 400 });
  }
  if (sessionId === auth.session.sessionId) {
    return NextResponse.json(
      { error: "Для завершения текущей сессии используйте кнопку «Выйти»." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    await db
      .update(adminSessions)
      .set({ revokedAt: new Date() })
      .where(eq(adminSessions.id, sessionId));

    const cookieStore = await cookies();
    const deviceId =
      verifySignedDeviceCookie(cookieStore.get(DEVICE_ID_COOKIE)?.value) ??
      "unknown";

    await recordAuditLog({
      event: "sessions_revoked",
      ipHash: hashIp(extractClientIp(request.headers)),
      userAgent: request.headers.get("user-agent") || "unknown",
      deviceId,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/security/revoke-session] POST error:", err);
    return NextResponse.json(
      { error: "Не удалось завершить сессию." },
      { status: 500 }
    );
  }
}
