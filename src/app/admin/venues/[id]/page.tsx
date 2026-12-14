import { asc, eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { VenueDetailClient } from "@/components/admin/venue-detail-client";
import { getDb, isDatabaseConfigured } from "@/db";
import { plaques, venues } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { getPublicBaseUrl } from "@/lib/validation";
import { mergePlaqueDesign } from "@/types/plaque";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function VenueDetailLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/login");
  }

  const { id } = await paramsPromise;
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
    />
  );
}

export default function VenueDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AdminShell>
      <Suspense
        fallback={
          <div className="bg-carbon index-dashed-void p-12 text-center font-mono text-[12px] text-steel">
            LOADING VENUE STUDIO...
          </div>
        }
      >
        <VenueDetailLoader paramsPromise={props.params} />
      </Suspense>
    </AdminShell>
  );
}
