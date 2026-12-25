import { and, eq, isNull, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { plaques } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";
import { validatePlaqueCode, validateTargetUrl } from "@/lib/validation";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid plaque id." }, { status: 400 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      label?: unknown;
      code?: unknown;
      targetUrlOverride?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Некорректный JSON." }, { status: 400 });
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(plaques)
      .where(eq(plaques.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Табличка не найдена." },
        { status: 404 }
      );
    }

    const patch: Partial<typeof plaques.$inferInsert> = {};

    if(existing.batchId && body.label!==undefined){
      if(typeof body.label!=="string"||body.label.length>100||body.code!==undefined)return NextResponse.json({error:"Проверьте название."},{status:400});
      patch.label=body.label.trim();
      if(body.targetUrlOverride===undefined){
        const [plaque]=await db.update(plaques).set(patch).where(eq(plaques.id,id)).returning();
        return NextResponse.json({plaque});
      }
    }
    if (existing.batchId && (body.code !== undefined ||
        (body.targetUrlOverride !== null && typeof body.targetUrlOverride !== "string"))) {
      return NextResponse.json({ error: "Укажите адрес. Код партии неизменяем." }, { status: 400 });
    }

    if (existing.venueId && typeof body.code === "string") {
      const codeResult = validatePlaqueCode(body.code);
      if (!codeResult.ok) {
        return NextResponse.json({ error: codeResult.error }, { status: 400 });
      }
      const conflict = await db
        .select({ id: plaques.id })
        .from(plaques)
        .where(
          and(
            eq(plaques.venueId, existing.venueId),
            eq(plaques.code, codeResult.value),
            ne(plaques.id, id)
          )
        )
        .limit(1);
      if (conflict.length > 0) {
        return NextResponse.json(
          { error: `Код "${codeResult.value}" уже используется.` },
          { status: 409 }
        );
      }
      patch.code = codeResult.value;
    }

    if (body.targetUrlOverride === null || (!existing.batchId && body.targetUrlOverride === "")) {
      patch.targetUrlOverride = null;
    } else if (typeof body.targetUrlOverride === "string") {
      const target = body.targetUrlOverride.trim();
      if (existing.batchId && (!/^https?:\/\/[^/\s\\]/i.test(target) || /[\s\\]/.test(target))) {
        return NextResponse.json({ error: "Введите полный адрес с http:// или https:// без пробелов." }, { status: 400 });
      }
      const urlResult = validateTargetUrl(target);
      if (!urlResult.ok) {
        return NextResponse.json({ error: urlResult.error }, { status: 400 });
      }
      patch.targetUrlOverride = urlResult.value;
    }

    const [updated] = await db
      .update(plaques)
      .set(patch)
      .where(eq(plaques.id, id))
      .returning();

    return NextResponse.json({ plaque: updated });
  } catch (err) {
    console.error("[admin/plaques/[id]] PATCH error:", err);
    return NextResponse.json(
      { error: "Не удалось обновить табличку." },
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
    return NextResponse.json({ error: "Invalid plaque id." }, { status: 400 });
  }

  try {
    const db = getDb();
    const deleted = await db
      .delete(plaques)
      .where(and(eq(plaques.id, id), isNull(plaques.batchId)))
      .returning({ id: plaques.id });

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "Табличка не найдена." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/plaques/[id]] DELETE error:", err);
    return NextResponse.json(
      { error: "Не удалось удалить табличку." },
      { status: 500 }
    );
  }
}
