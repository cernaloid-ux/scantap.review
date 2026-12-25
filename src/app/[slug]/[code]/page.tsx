import { and, desc, eq, gt, isNull, sql } from "drizzle-orm";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { record, type Context } from "@/lib/analytics/record";
import { after } from "next/server";
import { Analytics } from "@/components/admin/analytics";
import { LeadsConsole } from "@/components/admin/leads-console";
import { LoginForm } from "@/components/admin/login-form";
import { ProtectedAdminLayout } from "@/components/admin/protected-admin-layout";
import { SecurityConsole } from "@/components/admin/security-console";
import { BatchStudio } from "@/components/editor/batch-studio";
import { RedirectStubView } from "@/components/redirect-stub";
import { getDb, isDatabaseConfigured } from "@/db";
import {
  adminSessions,
  authAuditLogs,
  authLockouts,
  orderLeads,
  plaqueBatches,
  plaques,
  scanEvents,
  venues,
} from "@/db/schema";
import {
  getActiveAdminSession,
  isAdminSecretPath,
  isAdminUsernameRequired,
} from "@/lib/auth";
import { detectDeviceType } from "@/lib/scan-telemetry";
import { RESERVED_SLUGS } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    referrer: isAdminSecretPath(slug) ? "no-referrer" : undefined,
    robots: { index: false, follow: false },
  };
}

export default async function DynamicSlugCodePage(props: {
  params: Promise<{ slug: string; code: string }>;
  searchParams: Promise<Record<string,string|string[]|undefined> & { batch?: string; venue?: string }>;
}) {
  const { slug: rawSlug, code: rawCode } = await props.params;
  const slug = rawSlug.trim();
  const code = rawCode.trim();
  const lowerSlug = slug.toLowerCase();
  const lowerCode = code.toLowerCase();

  // 1. Admin sub-routes under /${ADMIN_SECRET_PATH}/[login|editor|security]
  if (isAdminSecretPath(slug)) {
    if (lowerCode === "login") {
      const existing = await getActiveAdminSession();
      if (existing) {
        redirect(`/${slug}`);
      }
      return (
        <main className="min-h-screen bg-void flex items-center justify-center p-6">
          <LoginForm
            adminBasePath={`/${slug}`}
            requireUsername={isAdminUsernameRequired()}
          />
        </main>
      );
    }

    if (lowerCode === "editor" || lowerCode === "batches") {
      const { batch, venue } = await props.searchParams;
      return (
        <ProtectedAdminLayout secretSegment={slug} activeNav={lowerCode === "editor" ? "editor" : "venues"}>
          <EditorPageContent batchId={batch} venue={venue} history={lowerCode === "batches"} />
        </ProtectedAdminLayout>
      );
    }

    if (lowerCode === "analytics") {
      return <ProtectedAdminLayout secretSegment={slug} activeNav="analytics"><Analytics /></ProtectedAdminLayout>;
    }

    if (lowerCode === "security") {
      return (
        <ProtectedAdminLayout secretSegment={slug} activeNav="security">
          <SecurityPageContent />
        </ProtectedAdminLayout>
      );
    }

    if (lowerCode === "leads") {
      return (
        <ProtectedAdminLayout secretSegment={slug} activeNav="leads">
          <LeadsPageContent adminBasePath={`/${slug}`} />
        </ProtectedAdminLayout>
      );
    }

    notFound();
  }

  // "qr" was already reserved, so no existing venue route can be shadowed.
  const isBatch = lowerSlug === "qr" && /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(lowerCode);
  // 2. Reject reserved slugs (including /admin/*, /login/*, /dashboard/*, /wp-admin/*)
  if (
    !lowerSlug ||
    !lowerCode ||
    (!isBatch && RESERVED_SLUGS.has(lowerSlug)) ||
    lowerCode === "login" ||
    lowerCode === "editor" ||
    lowerCode === "security" ||
    lowerCode === "leads"
  ) {
    notFound();
  }

  // 3. Dynamic Plaque Redirect (GET /[slug]/[code])
  if (!isDatabaseConfigured()) {
    notFound();
  }

  const started = new Date().getTime();
  let snapshot: Context | undefined;
  let destinationUrl: string | null = null;
  let matchedVenueId: string | null = null;
  let matchedPlaqueId: string | null = null;
  let pausedVenueName: string | null = null;
  let dbFailed = false;

  try {
    const db = getDb();
    const result = await db.execute<Context & {
      target_url: string | null;
      venue_id: string | null;
      plaque_id: string;
    }>(isBatch ? sql`
      UPDATE plaques
      SET scan_count = scan_count + 1, last_scanned_at = NOW()
      WHERE id = ${lowerCode} AND batch_id IS NOT NULL
      RETURNING target_url_override AS target_url, venue_id, id AS plaque_id,
        label, code, batch_id
    ` : sql`
      UPDATE plaques p
      SET scan_count = p.scan_count + 1,
          last_scanned_at = NOW()
      FROM venues v
      WHERE p.venue_id = v.id
        AND v.slug = ${lowerSlug}
        AND p.code = ${lowerCode}
        AND v.is_active = true
      RETURNING COALESCE(p.target_url_override, v.target_url) AS target_url,
                v.id AS venue_id,
                p.id AS plaque_id, p.label, p.code, v.name AS venue
    `);

    const row = result.rows[0];
    if (row) {
      snapshot = row;
      destinationUrl = row.target_url;
      matchedVenueId = row.venue_id;
      matchedPlaqueId = row.plaque_id;
    } else if (!isBatch) {
      const existingVenue = await db
        .select({ name: venues.name, isActive: venues.isActive })
        .from(venues)
        .where(eq(venues.slug, lowerSlug))
        .limit(1);

      if (existingVenue.length > 0 && !existingVenue[0].isActive) {
        pausedVenueName = existingVenue[0].name;
      }
    }
  } catch (err) {
    console.error("[redirect] Failed resolving /[slug]/[code]:", err);
    dbFailed = true;
  }

  if (matchedPlaqueId) {
    const reqHeaders = await headers();
    if (snapshot) record(started, reqHeaders, props.searchParams, destinationUrl, snapshot);
    const deviceType = detectDeviceType(reqHeaders.get("user-agent"));
    const venueIdForLog = matchedVenueId;
    const plaqueIdForLog = matchedPlaqueId;
    after(async () => {
      try {
        await getDb().insert(scanEvents).values({
          venueId: venueIdForLog,
          plaqueId: plaqueIdForLog,
          deviceType,
        });
      } catch (err) {
        console.error("[telemetry] Failed logging scan_events:", err);
      }
    });
    if (destinationUrl) redirect(destinationUrl);
    return (
      <main className="min-h-screen bg-void text-paper grid place-content-center p-8 text-center">
        <h1 className="text-3xl">ScanTap</h1>
        <p className="mt-4 text-steel">Эта табличка пока не настроена.</p>
      </main>
    );
  }

  if (dbFailed) {
    return (
      <RedirectStubView
        reason="unavailable"
        slug={lowerSlug}
        code={lowerCode}
      />
    );
  }

  if (pausedVenueName !== null) {
    return (
      <RedirectStubView
        reason="paused"
        slug={lowerSlug}
        code={lowerCode}
        venueName={pausedVenueName}
      />
    );
  }

  notFound();
}

async function EditorPageContent({ batchId, venue, history }: { batchId?: string; venue?: string; history: boolean }) {
  const db = getDb();
  const places = await db.select({ id: venues.id, name: venues.name }).from(venues).orderBy(venues.name);
  const batches = await db
    .select({
      id: plaqueBatches.id,
      name: plaqueBatches.name,
      tag: plaqueBatches.tag,
      comment: plaqueBatches.comment,
      venueId: plaqueBatches.venueId,
      assigned: sql<number>`count(${plaques.targetUrlOverride})::int`,
      batchDate: plaqueBatches.batchDate,
      templateId: plaqueBatches.templateId,
      quantity: sql<number>`count(*)::int`,
    })
    .from(plaqueBatches)
    .innerJoin(plaques, eq(plaques.batchId, plaqueBatches.id))
    .groupBy(plaqueBatches.id)
    .orderBy(desc(plaqueBatches.batchDate), desc(plaqueBatches.createdAt));
  const selected = batches.find((item) => item.id === batchId);
  const shared = { places, venue, history };
  if (batchId && !selected) notFound();
  if (!selected) return <BatchStudio {...shared} key={venue || "new"} batches={batches} items={[]} />;

  const [[batch], items] = await Promise.all([
    db.select({ designConfig: plaqueBatches.designConfig })
      .from(plaqueBatches)
      .where(eq(plaqueBatches.id, selected.id))
      .limit(1),
    db.select({
      id: plaques.id,
      label: plaques.label,
      code: plaques.code,
      targetUrl: plaques.targetUrlOverride,
    }).from(plaques)
      .where(eq(plaques.batchId, selected.id))
      .orderBy(sql`length(${plaques.code})`, plaques.code),
  ]);
  if (!batch || !items.length) notFound();

  return (
    <BatchStudio
      {...shared} key={selected.id}
      batches={batches}
      selected={selected}
      initialDesign={batch.designConfig}
      items={items.map((item) => ({
        ...item,
        url: `https://scantap.review/qr/${item.id}`,
      }))}
    />
  );
}

async function SecurityPageContent() {
  if (!isDatabaseConfigured()) {
    return (
      <div className="bg-carbon index-dashed-void p-8 font-mono text-[12px] text-steel">
        База данных не настроена (DATABASE_URL).
      </div>
    );
  }

  const session = await getActiveAdminSession();
  const db = getDb();
  const now = new Date();

  const [sessions, logs, lockouts] = await Promise.all([
    db
      .select({
        id: adminSessions.id,
        deviceLabel: adminSessions.deviceLabel,
        ipMasked: adminSessions.ipMasked,
        createdAt: adminSessions.createdAt,
        expiresAt: adminSessions.expiresAt,
      })
      .from(adminSessions)
      .where(
        and(isNull(adminSessions.revokedAt), gt(adminSessions.expiresAt, now))
      )
      .orderBy(desc(adminSessions.createdAt)),

    db
      .select()
      .from(authAuditLogs)
      .orderBy(desc(authAuditLogs.createdAt))
      .limit(50),

    db
      .select()
      .from(authLockouts)
      .orderBy(desc(authLockouts.lastAttemptAt)),
  ]);

  return (
    <SecurityConsole
      initialSessions={sessions.map((s) => ({
        id: s.id,
        deviceLabel: s.deviceLabel,
        ipMasked: s.ipMasked,
        createdAt: s.createdAt.toISOString(),
        expiresAt: s.expiresAt.toISOString(),
        isCurrent: s.id === session?.sessionId,
      }))}
      initialLogs={logs.map((l) => ({
        id: l.id,
        event: l.event,
        usernameAttempted: l.usernameAttempted,
        ipHash: l.ipHash,
        userAgent: l.userAgent,
        deviceId: l.deviceId,
        createdAt: l.createdAt.toISOString(),
      }))}
      initialLockouts={lockouts
        .filter(
          (l) => (l.lockedUntil && l.lockedUntil > now) || l.failedAttempts > 0
        )
        .map((l) => ({
          key: l.key,
          failedAttempts: l.failedAttempts,
          lockedUntil: l.lockedUntil ? l.lockedUntil.toISOString() : null,
          lockoutLevel: l.lockoutLevel,
          lastAttemptAt: l.lastAttemptAt.toISOString(),
        }))}
    />
  );
}

async function LeadsPageContent({
  adminBasePath,
}: {
  adminBasePath: string;
}) {
  if (!isDatabaseConfigured()) {
    return (
      <div className="bg-carbon index-dashed-void p-8 font-mono text-[12px] text-steel">
        База данных не настроена (DATABASE_URL).
      </div>
    );
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(orderLeads)
    .orderBy(desc(orderLeads.createdAt));

  return (
    <LeadsConsole
      adminBasePath={adminBasePath}
      initialLeads={rows.map((r) => ({
        id: r.id,
        venueName: r.venueName,
        firstName: r.firstName,
        lastName: r.lastName,
        contact: r.contact,
        city: r.city,
        address: r.address,
        quantity: r.quantity,
        items: r.items,
        totalMdl: r.totalMdl,
        comment: r.comment,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}
