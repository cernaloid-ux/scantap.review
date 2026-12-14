import { and, asc, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { plaques, venues } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";
import { validateSlug, validateTargetUrl } from "@/lib/validation";
import { mergePlaqueDesign, type PlaqueDesignConfig } from "@/types/plaque";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid venue id." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [venue] = await db
      .select()
      .from(venues)
      .where(eq(venues.id, id))
      .limit(1);

    if (!venue) {
      return NextResponse.json(
        { error: "Заведение не найдено." },
        { status: 404 }
      );
    }

    const venuePlaques = await db
      .select()
      .from(plaques)
      .where(eq(plaques.venueId, id))
      .orderBy(asc(plaques.code));

    return NextResponse.json({
      venue: {
        ...venue,
        designConfig: mergePlaqueDesign(venue.designConfig),
      },
      plaques: venuePlaques,
    });
  } catch (err) {
    console.error("[admin/venues/[id]] GET error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить данные заведения." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid venue id." }, { status: 400 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      slug?: unknown;
      targetUrl?: unknown;
      isActive?: unknown;
      plaqueMode?: unknown;
      sharedQuantity?: unknown;
      designConfig?: Partial<PlaqueDesignConfig>;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Некорректный JSON." }, { status: 400 });
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(venues)
      .where(eq(venues.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Заведение не найдено." },
        { status: 404 }
      );
    }

    const patch: Partial<typeof venues.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (typeof body.name === "string") {
      const name = body.name.trim();
      if (!name || name.length > 120) {
        return NextResponse.json(
          { error: "Название должно быть от 1 до 120 символов." },
          { status: 400 }
        );
      }
      patch.name = name;
    }

    if (typeof body.slug === "string") {
      const slugResult = validateSlug(body.slug);
      if (!slugResult.ok) {
        return NextResponse.json({ error: slugResult.error }, { status: 400 });
      }
      const conflict = await db
        .select({ id: venues.id })
        .from(venues)
        .where(and(eq(venues.slug, slugResult.value), ne(venues.id, id)))
        .limit(1);
      if (conflict.length > 0) {
        return NextResponse.json(
          { error: `Slug "${slugResult.value}" уже занят.` },
          { status: 409 }
        );
      }
      patch.slug = slugResult.value;
    }

    if (typeof body.targetUrl === "string") {
      const urlResult = validateTargetUrl(body.targetUrl);
      if (!urlResult.ok) {
        return NextResponse.json({ error: urlResult.error }, { status: 400 });
      }
      patch.targetUrl = urlResult.value;
    }

    if (typeof body.isActive === "boolean") {
      patch.isActive = body.isActive;
    }

    if (body.plaqueMode === "shared" || body.plaqueMode === "unique") {
      patch.plaqueMode = body.plaqueMode;
    }

    if (body.sharedQuantity !== undefined) {
      const q = Number(body.sharedQuantity);
      if (!Number.isFinite(q) || q < 1 || q > 100) {
        return NextResponse.json(
          { error: "Количество табличек должно быть от 1 до 100." },
          { status: 400 }
        );
      }
      patch.sharedQuantity = Math.round(q);
    }

    if (body.designConfig && typeof body.designConfig === "object") {
      patch.designConfig = mergePlaqueDesign({
        ...existing.designConfig,
        ...body.designConfig,
      });
    }

    const [updated] = await db
      .update(venues)
      .set(patch)
      .where(eq(venues.id, id))
      .returning();

    return NextResponse.json({
      venue: {
        ...updated,
        designConfig: mergePlaqueDesign(updated.designConfig),
      },
    });
  } catch (err) {
    console.error("[admin/venues/[id]] PATCH error:", err);
    return NextResponse.json(
      { error: "Не удалось сохранить изменения." },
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
    return NextResponse.json({ error: "Invalid venue id." }, { status: 400 });
  }

  try {
    const db = getDb();
    const deleted = await db
      .delete(venues)
      .where(eq(venues.id, id))
      .returning({ id: venues.id });

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "Заведение не найдено." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/venues/[id]] DELETE error:", err);
    return NextResponse.json(
      { error: "Не удалось удалить заведение." },
      { status: 500 }
    );
  }
}
