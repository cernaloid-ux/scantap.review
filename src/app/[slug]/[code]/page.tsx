import { and, desc, eq, gt, isNull, sql } from "drizzle-orm";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { after } from "next/server";
import { LeadsConsole } from "@/components/admin/leads-console";
import { LoginForm } from "@/components/admin/login-form";
import { ProtectedAdminLayout } from "@/components/admin/protected-admin-layout";
import { SecurityConsole } from "@/components/admin/security-console";
import { PlaqueEditor } from "@/components/editor/plaque-editor";
import { RedirectStubView } from "@/components/redirect-stub";
import { getDb, isDatabaseConfigured } from "@/db";
import {
  adminSessions,
  authAuditLogs,
  authLockouts,
  orderLeads,
  scanEvents,
  venues,
} from "@/db/schema";
import {
  getActiveAdminSession,
  isAdminSecretPath,
  isAdminUsernameRequired,
} from "@/lib/auth";
import { detectDeviceType } from "@/lib/scan-telemetry";
import { getPublicBaseUrl, RESERVED_SLUGS } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    robots: { index: false, follow: false },
  };
}

export default async function DynamicSlugCodePage(props: {
  params: Promise<{ slug: string; code: string }>;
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

    if (lowerCode === "editor") {
      return (
        <ProtectedAdminLayout secretSegment={slug} activeNav="editor">
          <div className="space-y-6">
            <div className="pb-6 border-b border-dashed border-graphite">
              <span className="index-eyebrow mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
                STANDALONE VECTOR WORKBENCH
              </span>
              <h1 className="index-heading text-paper">
                Конструктор табличек для типографии
              </h1>
              <p className="text-[14px] text-steel mt-1">
                Свободный режим: задайте любой URL, размер в миллиметрах,
                логотип и выгрузите чистый PDF 1.4 / SVG 1.1 в кривых для
                CorelDRAW X4/X5.
              </p>
            </div>
            <PlaqueEditor defaultUrl={`${getPublicBaseUrl()}/demo`} />
          </div>
        </ProtectedAdminLayout>
      );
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

  // 2. Reject reserved slugs (including /admin/*, /login/*, /dashboard/*, /wp-admin/*)
  if (
    !lowerSlug ||
    !lowerCode ||
    RESERVED_SLUGS.has(lowerSlug) ||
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

  let destinationUrl: string | null = null;
  let matchedVenueId: string | null = null;
  let matchedPlaqueId: string | null = null;
  let pausedVenueName: string | null = null;
  let dbFailed = false;

  try {
    const db = getDb();
    const result = await db.execute<{
      target_url: string;
      venue_id: string;
      plaque_id: string;
    }>(sql`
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
                p.id AS plaque_id
    `);

    const row = result.rows[0];
    if (row?.target_url) {
      destinationUrl = row.target_url;
      matchedVenueId = row.venue_id;
      matchedPlaqueId = row.plaque_id;
    } else {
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

  if (destinationUrl && matchedVenueId) {
    const reqHeaders = await headers();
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
    redirect(destinationUrl);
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
