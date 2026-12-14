import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { orderLeads, type OrderLeadStatus } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const VALID_STATUSES = new Set<OrderLeadStatus>(["new", "in_progress", "done"]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as {
    status?: unknown;
  } | null;
  const status = typeof body?.status === "string" ? body.status : "";

  if (!VALID_STATUSES.has(status as OrderLeadStatus)) {
    return NextResponse.json({ error: "Некорректный статус." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [updated] = await db
      .update(orderLeads)
      .set({ status: status as OrderLeadStatus })
      .where(eq(orderLeads.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Заявка не найдена." }, { status: 404 });
    }

    return NextResponse.json({ lead: updated });
  } catch (err) {
    console.error("[admin/leads/[id]] PATCH error:", err);
    return NextResponse.json(
      { error: "Не удалось обновить статус заявки." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }

  try {
    const db = getDb();
    const deleted = await db
      .delete(orderLeads)
      .where(eq(orderLeads.id, id))
      .returning({ id: orderLeads.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Заявка не найдена." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/leads/[id]] DELETE error:", err);
    return NextResponse.json(
      { error: "Не удалось удалить заявку." },
      { status: 500 }
    );
  }
}
