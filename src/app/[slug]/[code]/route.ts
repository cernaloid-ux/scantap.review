import { eq, sql } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { venues } from "@/db/schema";
import { renderRedirectStubResponse } from "@/lib/redirect-stub";
import { RESERVED_SLUGS } from "@/lib/validation";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string; code: string }> }
) {
  const { slug: rawSlug, code: rawCode } = await context.params;
  const slug = rawSlug.trim().toLowerCase();
  const code = rawCode.trim().toLowerCase();

  if (!slug || !code || RESERVED_SLUGS.has(slug)) {
    return renderRedirectStubResponse({ reason: "not-found", slug, code });
  }

  if (!isDatabaseConfigured()) {
    return renderRedirectStubResponse({ reason: "unavailable", slug, code });
  }

  try {
    const db = getDb();
    const result = await db.execute<{ target_url: string }>(sql`
      UPDATE plaques p
      SET scan_count = p.scan_count + 1,
          last_scanned_at = NOW()
      FROM venues v
      WHERE p.venue_id = v.id
        AND v.slug = ${slug}
        AND p.code = ${code}
        AND v.is_active = true
      RETURNING COALESCE(p.target_url_override, v.target_url) AS target_url
    `);

    const row = result.rows[0];
    if (row?.target_url) {
      return NextResponse.redirect(row.target_url, {
        status: 307,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
          Pragma: "no-cache",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }

    const existingVenue = await db
      .select({ name: venues.name, isActive: venues.isActive })
      .from(venues)
      .where(eq(venues.slug, slug))
      .limit(1);

    if (existingVenue.length > 0 && !existingVenue[0].isActive) {
      return renderRedirectStubResponse({
        reason: "paused",
        slug,
        code,
        venueName: existingVenue[0].name,
      });
    }

    return renderRedirectStubResponse({ reason: "not-found", slug, code });
  } catch (err) {
    console.error("[redirect] Failed resolving /[slug]/[code]:", err);
    return renderRedirectStubResponse({ reason: "unavailable", slug, code });
  }
}
