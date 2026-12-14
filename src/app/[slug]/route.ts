import { and, eq, sql } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { venues } from "@/db/schema";
import { renderRedirectStubResponse } from "@/lib/redirect-stub";
import { RESERVED_SLUGS } from "@/lib/validation";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug: rawSlug } = await context.params;
  const slug = rawSlug.trim().toLowerCase();

  if (!slug || RESERVED_SLUGS.has(slug)) {
    return renderRedirectStubResponse({ reason: "not-found", slug });
  }

  if (!isDatabaseConfigured()) {
    return renderRedirectStubResponse({ reason: "unavailable", slug });
  }

  try {
    const db = getDb();
    const updated = await db
      .update(venues)
      .set({
        directScans: sql`${venues.directScans} + 1`,
        lastScannedAt: new Date(),
      })
      .where(and(eq(venues.slug, slug), eq(venues.isActive, true)))
      .returning({ targetUrl: venues.targetUrl });

    if (updated.length > 0) {
      const destination = updated[0].targetUrl;
      return NextResponse.redirect(destination, {
        status: 307,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
          Pragma: "no-cache",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }

    const existing = await db
      .select({ name: venues.name, isActive: venues.isActive })
      .from(venues)
      .where(eq(venues.slug, slug))
      .limit(1);

    if (existing.length > 0 && !existing[0].isActive) {
      return renderRedirectStubResponse({
        reason: "paused",
        slug,
        venueName: existing[0].name,
      });
    }

    return renderRedirectStubResponse({ reason: "not-found", slug });
  } catch (err) {
    console.error("[redirect] Failed resolving /[slug]:", err);
    return renderRedirectStubResponse({ reason: "unavailable", slug });
  }
}
