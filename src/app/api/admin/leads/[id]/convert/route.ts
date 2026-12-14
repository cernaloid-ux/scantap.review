import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { orderLeads, plaques, venues } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";
import {
  formatPlaqueCode,
  RESERVED_SLUGS,
  slugify,
  validateTargetUrl,
} from "@/lib/validation";
import { DEFAULT_PLAQUE_DESIGN } from "@/types/plaque";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseLeadQuantity(raw: string): number {
  const digits = Number.parseInt(raw.replace(/[^0-9]/g, ""), 10);
  if (!Number.isFinite(digits) || digits < 1) return 10;
  return Math.min(100, digits);
}

function extractUrlFromComment(comment: string | null): string {
  if (!comment) return "https://search.google.com/local/writereview";
  const match = /https?:\/\/[^\s<>"')]+/i.exec(comment);
  if (match) {
    const validated = validateTargetUrl(match[0]);
    if (validated.ok) return validated.value;
  }
  return "https://search.google.com/local/writereview";
}

export async function POST(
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
    const [lead] = await db
      .select()
      .from(orderLeads)
      .where(eq(orderLeads.id, id))
      .limit(1);

    if (!lead) {
      return NextResponse.json({ error: "Заявка не найдена." }, { status: 404 });
    }

    const baseSlugRaw = slugify(lead.venueName) || "venue";
    const secretAdminSlug = process.env.ADMIN_SECRET_PATH?.trim().toLowerCase();
    let candidateSlug =
      RESERVED_SLUGS.has(baseSlugRaw) || baseSlugRaw === secretAdminSlug
        ? `${baseSlugRaw}-place`
        : baseSlugRaw;

    // Ensure slug uniqueness
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const slugTry =
        attempt === 0 ? candidateSlug : `${candidateSlug}-${attempt + 1}`;
      const existing = await db
        .select({ id: venues.id })
        .from(venues)
        .where(eq(venues.slug, slugTry))
        .limit(1);
      if (existing.length === 0) {
        candidateSlug = slugTry;
        break;
      }
      if (attempt === 19) {
        candidateSlug = `${candidateSlug}-${Date.now().toString(36).slice(-4)}`;
      }
    }

    const quantity = parseLeadQuantity(lead.quantity);
    const targetUrl = extractUrlFromComment(lead.comment);

    const createdVenue = await db.transaction(async (tx) => {
      const [venue] = await tx
        .insert(venues)
        .values({
          name: lead.venueName.slice(0, 120),
          slug: candidateSlug,
          targetUrl,
          isActive: true,
          plaqueMode: "unique",
          sharedQuantity: 1,
          designConfig: DEFAULT_PLAQUE_DESIGN,
        })
        .returning();

      const plaqueValues = Array.from({ length: quantity }, (_, idx) => ({
        venueId: venue.id,
        code: formatPlaqueCode(idx + 1),
      }));
      await tx.insert(plaques).values(plaqueValues);

      await tx
        .update(orderLeads)
        .set({ status: "in_progress" })
        .where(eq(orderLeads.id, lead.id));

      return venue;
    });

    return NextResponse.json(
      { ok: true, venueId: createdVenue.id },
      { status: 201 }
    );
  } catch (err) {
    console.error("[admin/leads/[id]/convert] POST error:", err);
    return NextResponse.json(
      { error: "Не удалось создать заведение из заявки." },
      { status: 500 }
    );
  }
}
