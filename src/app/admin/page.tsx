import { desc, eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import {
  VenuesDashboard,
  type VenueSummaryItem,
} from "@/components/admin/venues-dashboard";
import { getDb, isDatabaseConfigured } from "@/db";
import { plaques, venues } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { getPublicBaseUrl } from "@/lib/validation";

async function AdminVenuesLoader() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/login");
  }

  if (!isDatabaseConfigured()) {
    return (
      <div className="bg-carbon index-dashed-void p-8 space-y-3">
        <div className="font-mono text-[11px] uppercase text-periwinkle">
          DATABASE_URL NOT CONFIGURED
        </div>
        <h1 className="index-heading text-paper">База данных не подключена</h1>
        <p className="text-[14px] text-ash max-w-xl leading-[1.6]">
          Добавьте переменную окружения <code className="font-mono text-paper">DATABASE_URL</code>{" "}
          (Neon / Vercel Postgres / Supabase) в <code className="font-mono text-paper">.env.local</code>{" "}
          или настройках Vercel и выполните <code className="font-mono text-paper">npm run db:push</code>.
        </p>
      </div>
    );
  }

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
    />
  );
}

export default function AdminPage() {
  return (
    <AdminShell>
      <Suspense
        fallback={
          <div className="bg-carbon index-dashed-void p-12 text-center font-mono text-[12px] text-steel">
            LOADING VENUES...
          </div>
        }
      >
        <AdminVenuesLoader />
      </Suspense>
    </AdminShell>
  );
}
