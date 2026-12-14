import { desc, gt, and, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { adminSessions, authAuditLogs, authLockouts } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";

export async function GET(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const db = getDb();
    const now = new Date();

    const [sessions, logs, lockouts] = await Promise.all([
      db
        .select({
          id: adminSessions.id,
          deviceLabel: adminSessions.deviceLabel,
          ipMasked: adminSessions.ipMasked,
          createdAt: adminSessions.createdAt,
          expiresAt: adminSessions.expiresAt,
        })
        .from(adminSessions)
        .where(
          and(isNull(adminSessions.revokedAt), gt(adminSessions.expiresAt, now))
        )
        .orderBy(desc(adminSessions.createdAt)),

      db
        .select()
        .from(authAuditLogs)
        .orderBy(desc(authAuditLogs.createdAt))
        .limit(50),

      db
        .select()
        .from(authLockouts)
        .orderBy(desc(authLockouts.lastAttemptAt)),
    ]);

    return NextResponse.json({
      sessions: sessions.map((s) => ({
        ...s,
        isCurrent: s.id === auth.session.sessionId,
      })),
      logs,
      lockouts: lockouts.filter(
        (l) => (l.lockedUntil && l.lockedUntil > now) || l.failedAttempts > 0
      ),
    });
  } catch (err) {
    console.error("[admin/security] GET error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить журнал безопасности." },
      { status: 500 }
    );
  }
}
