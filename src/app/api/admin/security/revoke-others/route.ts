import { and, isNull, ne } from "drizzle-orm";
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

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const db = getDb();
    const now = new Date();
    const revoked = await db
      .update(adminSessions)
      .set({ revokedAt: now })
      .where(
        and(
          ne(adminSessions.id, auth.session.sessionId),
          isNull(adminSessions.revokedAt)
        )
      )
      .returning({ id: adminSessions.id });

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

    return NextResponse.json({ ok: true, revokedCount: revoked.length });
  } catch (err) {
    console.error("[admin/security/revoke-others] POST error:", err);
    return NextResponse.json(
      { error: "Не удалось завершить остальные сессии." },
      { status: 500 }
    );
  }
}
