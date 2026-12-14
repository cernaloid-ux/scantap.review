import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { authLockouts } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as {
    key?: unknown;
  } | null;
  const key = typeof body?.key === "string" ? body.key.trim() : "";

  if (!key) {
    return NextResponse.json({ error: "Key is required." }, { status: 400 });
  }

  try {
    const db = getDb();
    await db.delete(authLockouts).where(eq(authLockouts.key, key));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/security/unlock] POST error:", err);
    return NextResponse.json(
      { error: "Не удалось снять блокировку." },
      { status: 500 }
    );
  }
}
