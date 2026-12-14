import { desc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { plaques, venues } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";
import {
  formatPlaqueCode,
  slugify,
  validateSlug,
  validateTargetUrl,
} from "@/lib/validation";
import {
  DEFAULT_PLAQUE_DESIGN,
  mergePlaqueDesign,
  type PlaqueDesignConfig,
} from "@/types/plaque";

export async function GET(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: venues.id,
        name: venues.name,
        slug: venues.slug,
        targetUrl: venues.targetUrl,
        isActive: venues.isActive,
        plaqueMode: venues.plaqueMode,
        sharedQuantity: venues.sharedQuantity,
        directScans: venues.directScans,
        lastScannedAt: venues.lastScannedAt,
        designConfig: venues.designConfig,
        createdAt: venues.createdAt,
        updatedAt: venues.updatedAt,
        uniquePlaqueCount: sql<number>`COALESCE(COUNT(${plaques.id}), 0)::int`,
        plaqueScansSum: sql<number>`COALESCE(SUM(${plaques.scanCount}), 0)::int`,
        plaqueLastScannedAt: sql<Date | null>`MAX(${plaques.lastScannedAt})`,
      })
      .from(venues)
      .leftJoin(plaques, eq(plaques.venueId, venues.id))
      .groupBy(venues.id)
      .orderBy(desc(venues.updatedAt), desc(venues.createdAt));

    const items = rows.map((row) => {
      const plaqueCount =
        row.plaqueMode === "shared"
          ? Math.max(1, row.sharedQuantity)
          : row.uniquePlaqueCount;
      const totalScans = row.directScans + row.plaqueScansSum;

      let latestScan: Date | null = row.lastScannedAt;
      if (row.plaqueLastScannedAt) {
        const plaqueDate = new Date(row.plaqueLastScannedAt);
        if (!latestScan || plaqueDate > new Date(latestScan)) {
          latestScan = plaqueDate;
        }
      }

      return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        targetUrl: row.targetUrl,
        isActive: row.isActive,
        plaqueMode: row.plaqueMode,
        sharedQuantity: row.sharedQuantity,
        directScans: row.directScans,
        plaqueCount,
        uniquePlaqueCount: row.uniquePlaqueCount,
        totalScans,
        lastScannedAt: latestScan,
        designConfig: mergePlaqueDesign(row.designConfig),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    });

    return NextResponse.json({ venues: items });
  } catch (err) {
    console.error("[admin/venues] GET error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить список заведений." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      slug?: unknown;
      targetUrl?: unknown;
      isActive?: unknown;
      plaqueMode?: unknown;
      quantity?: unknown;
      prefix?: unknown;
      designConfig?: Partial<PlaqueDesignConfig>;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Некорректный JSON." }, { status: 400 });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 120) {
      return NextResponse.json(
        { error: "Укажите название заведения (до 120 символов)." },
        { status: 400 }
      );
    }

    const rawSlug =
      typeof body.slug === "string" && body.slug.trim()
        ? body.slug
        : slugify(name);
    const slugResult = validateSlug(rawSlug);
    if (!slugResult.ok) {
      return NextResponse.json({ error: slugResult.error }, { status: 400 });
    }

    const urlResult = validateTargetUrl(
      typeof body.targetUrl === "string" ? body.targetUrl : ""
    );
    if (!urlResult.ok) {
      return NextResponse.json({ error: urlResult.error }, { status: 400 });
    }

    const plaqueMode: "unique" | "shared" =
      body.plaqueMode === "shared" ? "shared" : "unique";

    const rawQuantity = Number(body.quantity ?? 1);
    const quantity = Number.isFinite(rawQuantity)
      ? Math.min(100, Math.max(1, Math.round(rawQuantity)))
      : 1;

    const rawPrefix =
      typeof body.prefix === "string" ? body.prefix.trim().toLowerCase() : "";
    if (rawPrefix && (rawPrefix.length > 16 || !/^[a-z0-9-]+$/.test(rawPrefix))) {
      return NextResponse.json(
        {
          error:
            "Префикс кодов может содержать только строчные латинские буквы, цифры и дефис.",
        },
        { status: 400 }
      );
    }

    const isActive =
      typeof body.isActive === "boolean" ? body.isActive : true;

    const designConfig = mergePlaqueDesign(
      body.designConfig ?? DEFAULT_PLAQUE_DESIGN
    );

    const db = getDb();

    const existing = await db
      .select({ id: venues.id })
      .from(venues)
      .where(eq(venues.slug, slugResult.value))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: `Slug "${slugResult.value}" уже используется.` },
        { status: 409 }
      );
    }

    const created = await db.transaction(async (tx) => {
      const [venue] = await tx
        .insert(venues)
        .values({
          name,
          slug: slugResult.value,
          targetUrl: urlResult.value,
          isActive,
          plaqueMode,
          sharedQuantity: plaqueMode === "shared" ? quantity : 1,
          designConfig,
        })
        .returning();

      let createdPlaques: (typeof plaques.$inferSelect)[] = [];
      if (plaqueMode === "unique") {
        const plaqueValues = Array.from({ length: quantity }, (_, idx) => ({
          venueId: venue.id,
          code: rawPrefix
            ? `${rawPrefix}${idx + 1}`
            : formatPlaqueCode(idx + 1),
        }));
        createdPlaques = await tx
          .insert(plaques)
          .values(plaqueValues)
          .returning();
      }

      return { venue, plaques: createdPlaques };
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("[admin/venues] POST error:", err);
    return NextResponse.json(
      { error: "Не удалось создать заведение." },
      { status: 500 }
    );
  }
}
