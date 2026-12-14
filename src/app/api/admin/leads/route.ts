import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { orderLeads } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";

export async function GET(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(orderLeads)
      .orderBy(desc(orderLeads.createdAt));

    return NextResponse.json({ leads: rows });
  } catch (err) {
    console.error("[admin/leads] GET error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить заявки." },
      { status: 500 }
    );
  }
}
