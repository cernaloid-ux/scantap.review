import { desc, eq, sql } from "drizzle-orm";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { record, type Context } from "@/lib/analytics/record";
import { after } from "next/server";
import { ProtectedAdminLayout } from "@/components/admin/protected-admin-layout";
import {
  VenuesDashboard,
  type VenueSummaryItem,
} from "@/components/admin/venues-dashboard";
import { RedirectStubView } from "@/components/redirect-stub";
import { getDb, isDatabaseConfigured } from "@/db";
import { plaques, scanEvents, venues } from "@/db/schema";
import { isAdminSecretPath } from "@/lib/auth";
import { detectDeviceType } from "@/lib/scan-telemetry";
import { getPublicBaseUrl, RESERVED_SLUGS } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  if (isAdminSecretPath(slug)) {
    return {
      title: "Studio",
      referrer: "no-referrer",
      robots: { index: false, follow: false },
    };
  }
  return {
    robots: { index: false, follow: false },
  };
}

function DatabaseMissingBanner() {
  return (
    <div className="bg-carbon index-dashed-void p-8 space-y-3">
      <div className="font-mono text-[11px] uppercase text-periwinkle">
        DATABASE_URL NOT CONFIGURED
      </div>
      <h1 className="index-heading text-paper">База данных не подключена</h1>
      <p className="text-[14px] text-ash max-w-xl leading-[1.6]">
        Добавьте переменную окружения{" "}
        <code className="font-mono text-paper">DATABASE_URL</code> в{" "}
        <code className="font-mono text-paper">.env.local</code> или настройках
        Vercel и выполните{" "}
        <code className="font-mono text-paper">npm run db:push</code>.
      </p>
    </div>
  );
}

export default async function DynamicSlugPage(props: {
  searchParams: Promise<Record<string,string|string[]|undefined>>;
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = await props.params;
  const slug = rawSlug.trim();
  const lowerSlug = slug.toLowerCase();

  // 1. Secret Admin Dashboard under /${ADMIN_SECRET_PATH}
  if (isAdminSecretPath(slug)) {
    return (
      <ProtectedAdminLayout secretSegment={slug} activeNav="venues">
        {!isDatabaseConfigured() ? (
          <DatabaseMissingBanner />
        ) : (
          <AdminVenuesContent adminBasePath={`/${slug}`} />
        )}
      </ProtectedAdminLayout>
    );
  }

  // 2. Hard 404 on /admin, /login, /dashboard, /wp-admin and all reserved paths
  if (!lowerSlug || RESERVED_SLUGS.has(lowerSlug)) {
    notFound();
  }

  // 3. Dynamic QR/NFC Redirect (GET /[slug])
  if (!isDatabaseConfigured()) {
    notFound();
  }

  const started = new Date().getTime();
  let snapshot: Context | undefined;
  let destinationUrl: string | null = null;
  let matchedVenueId: string | null = null;
  let pausedVenueName: string | null = null;
  let dbFailed = false;

  try {
    const db = getDb();
    const updated = await db
      .update(venues)
      .set({
        directScans: sql`${venues.directScans} + 1`,
        lastScannedAt: new Date(),
      })
      .where(andActiveSlug(lowerSlug))
      .returning({ id: venues.id, name: venues.name, targetUrl: venues.targetUrl });

    if (updated.length > 0) {
      matchedVenueId = updated[0].id;
      destinationUrl = updated[0].targetUrl;
      snapshot = {venue_id:matchedVenueId,venue:updated[0].name,plaque_id:null};
    } else {
      const existing = await db
        .select({ name: venues.name, isActive: venues.isActive })
        .from(venues)
        .where(eq(venues.slug, lowerSlug))
        .limit(1);

      if (existing.length > 0 && !existing[0].isActive) {
        pausedVenueName = existing[0].name;
      }
    }
  } catch (err) {
    console.error("[redirect] Failed resolving /[slug]:", err);
    dbFailed = true;
  }

  if (destinationUrl && matchedVenueId) {
    const reqHeaders = await headers();
    if (snapshot) record(started, reqHeaders, props.searchParams, destinationUrl, snapshot);
    const deviceType = detectDeviceType(reqHeaders.get("user-agent"));
    const venueIdForLog = matchedVenueId;
    after(async () => {
      try {
        await getDb().insert(scanEvents).values({
          venueId: venueIdForLog,
          plaqueId: null,
          deviceType,
        });
      } catch (err) {
        console.error("[telemetry] Failed logging scan_events:", err);
      }
    });
    redirect(destinationUrl);
  }

  if (dbFailed) {
    return <RedirectStubView reason="unavailable" slug={lowerSlug} />;
  }

  if (pausedVenueName !== null) {
    return (
      <RedirectStubView
        reason="paused"
        slug={lowerSlug}
        venueName={pausedVenueName}
      />
    );
  }

  notFound();
}

function andActiveSlug(slug: string) {
  return sql`${venues.slug} = ${slug} AND ${venues.isActive} = true`;
}

async function AdminVenuesContent({
  adminBasePath,
}: {
  adminBasePath: string;
}) {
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
      uniquePlaqueCount: sql<number>`COALESCE(COUNT(${plaques.id}), 0)::int`,
      plaqueScansSum: sql<number>`COALESCE(SUM(${plaques.scanCount}), 0)::int`,
      plaqueLastScannedAt: sql<Date | null>`MAX(${plaques.lastScannedAt})`,
    })
    .from(venues)
    .leftJoin(plaques, eq(plaques.venueId, venues.id))
    .groupBy(venues.id)
    .orderBy(desc(venues.updatedAt), desc(venues.createdAt));

  const items: VenueSummaryItem[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    targetUrl: row.targetUrl,
    isActive: row.isActive,
    plaqueMode: row.plaqueMode,
    sharedQuantity: row.sharedQuantity,
    directScans: row.directScans,
    plaqueCount:
      row.plaqueMode === "shared"
        ? Math.max(1, row.sharedQuantity)
        : row.uniquePlaqueCount,
    uniquePlaqueCount: row.uniquePlaqueCount,
    totalScans: row.directScans + row.plaqueScansSum,
    lastScannedAt: row.plaqueLastScannedAt ?? row.lastScannedAt,
  }));

  return (
    <VenuesDashboard
      initialVenues={items}
      publicBaseUrl={getPublicBaseUrl()}
      adminBasePath={adminBasePath}
    />
  );
}
