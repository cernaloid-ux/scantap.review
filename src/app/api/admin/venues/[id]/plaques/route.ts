import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { plaques, venues } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";
import {
  formatPlaqueCode,
  validatePlaqueCode,
  validateTargetUrl,
} from "@/lib/validation";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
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
      code?: unknown;
      count?: unknown;
      prefix?: unknown;
      targetUrlOverride?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Некорректный JSON." }, { status: 400 });
    }

    const db = getDb();
    const [venue] = await db
      .select({ id: venues.id })
      .from(venues)
      .where(eq(venues.id, id))
      .limit(1);

    if (!venue) {
      return NextResponse.json(
        { error: "Заведение не найдено." },
        { status: 404 }
      );
    }

    // Single custom plaque creation
    if (typeof body.code === "string" && body.code.trim()) {
      const codeResult = validatePlaqueCode(body.code);
      if (!codeResult.ok) {
        return NextResponse.json({ error: codeResult.error }, { status: 400 });
      }

      let overrideUrl: string | null = null;
      if (typeof body.targetUrlOverride === "string" && body.targetUrlOverride.trim()) {
        const urlResult = validateTargetUrl(body.targetUrlOverride);
        if (!urlResult.ok) {
          return NextResponse.json({ error: urlResult.error }, { status: 400 });
        }
        overrideUrl = urlResult.value;
      }

      const conflict = await db
        .select({ id: plaques.id })
        .from(plaques)
        .where(and(eq(plaques.venueId, id), eq(plaques.code, codeResult.value)))
        .limit(1);

      if (conflict.length > 0) {
        return NextResponse.json(
          { error: `Код "${codeResult.value}" уже существует в этом заведении.` },
          { status: 409 }
        );
      }

      const [created] = await db
        .insert(plaques)
        .values({
          venueId: id,
          code: codeResult.value,
          targetUrlOverride: overrideUrl,
        })
        .returning();

      await db
        .update(venues)
        .set({ plaqueMode: "unique", updatedAt: new Date() })
        .where(eq(venues.id, id));

      return NextResponse.json({ plaques: [created] }, { status: 201 });
    }

    // Batch sequential creation (supports optional custom prefix like "t" -> t1, t2)
    const rawCount = Number(body.count ?? 1);
    const count = Number.isFinite(rawCount)
      ? Math.min(100, Math.max(1, Math.round(rawCount)))
      : 1;

    const rawPrefix =
      typeof body.prefix === "string" ? body.prefix.trim().toLowerCase() : "";
    if (rawPrefix && (rawPrefix.length > 16 || !/^[a-z0-9-]+$/.test(rawPrefix))) {
      return NextResponse.json(
        {
          error:
            "Префикс может содержать только строчные латинские буквы, цифры и дефис (до 16 символов).",
        },
        { status: 400 }
      );
    }

    const existing = await db
      .select({ code: plaques.code })
      .from(plaques)
      .where(eq(plaques.venueId, id));

    const existingSet = new Set(existing.map((r) => r.code));
    let nextNum = 1;
    if (rawPrefix) {
      const escaped = rawPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`^${escaped}(\\d+)$`);
      for (const row of existing) {
        const m = re.exec(row.code);
        if (m) {
          const parsed = Number.parseInt(m[1], 10);
          if (parsed >= nextNum) nextNum = parsed + 1;
        }
      }
    } else {
      for (const row of existing) {
        if (/^\d+$/.test(row.code)) {
          const parsed = Number.parseInt(row.code, 10);
          if (parsed >= nextNum) nextNum = parsed + 1;
        }
      }
    }

    const toInsert: { venueId: string; code: string }[] = [];
    while (toInsert.length < count) {
      const candidate = rawPrefix
        ? `${rawPrefix}${nextNum}`
        : formatPlaqueCode(nextNum);
      nextNum += 1;
      if (!existingSet.has(candidate)) {
        existingSet.add(candidate);
        toInsert.push({ venueId: id, code: candidate });
      }
    }

    const created = await db.insert(plaques).values(toInsert).returning();
    await db
      .update(venues)
      .set({ plaqueMode: "unique", updatedAt: new Date() })
      .where(eq(venues.id, id));

    return NextResponse.json({ plaques: created }, { status: 201 });
  } catch (err) {
    console.error("[admin/venues/[id]/plaques] POST error:", err);
    return NextResponse.json(
      { error: "Не удалось добавить таблички." },
      { status: 500 }
    );
  }
}
