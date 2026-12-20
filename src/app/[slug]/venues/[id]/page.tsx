import { and, asc, eq, gte, sql } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProtectedAdminLayout } from "@/components/admin/protected-admin-layout";
import type {
  DailyScanPoint,
  DeviceBreakdownPoint,
} from "@/components/admin/venue-analytics";
import { VenueDetailClient } from "@/components/admin/venue-detail-client";
import { getDb, isDatabaseConfigured } from "@/db";
import { plaques, scanEvents, venues } from "@/db/schema";
import { isAdminSecretPath } from "@/lib/auth";
import { getPublicBaseUrl } from "@/lib/validation";
import { mergePlaqueDesign } from "@/types/plaque";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function SecretVenueDetailPage(props: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug: rawSlug, id } = await props.params;
  const slug = rawSlug.trim();

  if (!isAdminSecretPath(slug)) {
    notFound();
  }

  return (
    <ProtectedAdminLayout secretSegment={slug} activeNav="venues">
      <VenueDetailLoader slug={slug} id={id} />
    </ProtectedAdminLayout>
  );
}

async function VenueDetailLoader({ slug, id }: { slug: string; id: string }) {
  if (!UUID_REGEX.test(id) || !isDatabaseConfigured()) {
    notFound();
  }
  const db = getDb();
  const [venue] = await db
    .select()
    .from(venues)
    .where(eq(venues.id, id))
    .limit(1);

  if (!venue) {
    notFound();
  }

  const venuePlaques = await db
    .select()
    .from(plaques)
    .where(eq(plaques.venueId, id))
    .orderBy(asc(plaques.code));

  // Query last 30 days scan_events grouped by UTC day & deviceType
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setUTCHours(0, 0, 0, 0);
  thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 29);

  const [dailyRows, deviceRows] = await Promise.all([
    db
      .select({
        day: sql<string>`TO_CHAR(DATE_TRUNC('day', ${scanEvents.scannedAt} AT TIME ZONE 'UTC'), 'YYYY-MM-DD')`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(scanEvents)
      .where(
        and(
          eq(scanEvents.venueId, id),
          gte(scanEvents.scannedAt, thirtyDaysAgo)
        )
      )
      .groupBy(sql`DATE_TRUNC('day', ${scanEvents.scannedAt} AT TIME ZONE 'UTC')`),

    db
      .select({
        deviceType: scanEvents.deviceType,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(scanEvents)
      .where(eq(scanEvents.venueId, id))
      .groupBy(scanEvents.deviceType),
  ]);

  const dailyMap = new Map(dailyRows.map((r) => [r.day, r.count]));
  const dailyScans: DailyScanPoint[] = [];
  for (let i = 0; i < 30; i += 1) {
    const d = new Date(thirtyDaysAgo);
    d.setUTCDate(thirtyDaysAgo.getUTCDate() + i);
    const isoDay = d.toISOString().slice(0, 10);
    const label = `${isoDay.slice(8, 10)}.${isoDay.slice(5, 7)}`;
    dailyScans.push({
      date: isoDay,
      label,
      count: dailyMap.get(isoDay) ?? 0,
    });
  }

  const deviceOrder: DeviceBreakdownPoint["deviceType"][] = [
    "ios",
    "android",
    "desktop",
    "other",
  ];
  const deviceMap = new Map(deviceRows.map((r) => [r.deviceType, r.count]));
  const deviceBreakdown: DeviceBreakdownPoint[] = deviceOrder
    .map((dt) => ({
      deviceType: dt,
      count: deviceMap.get(dt) ?? 0,
    }))
    .filter((d) => d.count > 0);

  return (
    <VenueDetailClient
      initialVenue={{
        id: venue.id,
        name: venue.name,
        slug: venue.slug,
        targetUrl: venue.targetUrl,
        isActive: venue.isActive,
        plaqueMode: venue.plaqueMode,
        sharedQuantity: venue.sharedQuantity,
        directScans: venue.directScans,
        designConfig: mergePlaqueDesign(venue.designConfig),
      }}
      initialPlaques={venuePlaques.map((p) => ({
        id: p.id,
        code: p.code,
        targetUrlOverride: p.targetUrlOverride,
        scanCount: p.scanCount,
        lastScannedAt: p.lastScannedAt,
      }))}
      analytics={{
        dailyScans,
        deviceBreakdown,
      }}
      publicBaseUrl={getPublicBaseUrl()}
      adminBasePath={`/${slug}`}
    />
  );
}
