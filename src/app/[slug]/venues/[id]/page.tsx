import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProtectedAdminLayout } from "@/components/admin/protected-admin-layout";
import { VenueDetailClient } from "@/components/admin/venue-detail-client";
import { getDb, isDatabaseConfigured } from "@/db";
import { plaques, venues } from "@/db/schema";
import { isAdminSecretPath } from "@/lib/auth";
import { getPublicBaseUrl } from "@/lib/validation";
import { mergePlaqueDesign } from "@/types/plaque";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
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
      publicBaseUrl={getPublicBaseUrl()}
      adminBasePath={`/${slug}`}
    />
  );
}
