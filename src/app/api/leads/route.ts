import { and, eq, gt, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { orderLeads } from "@/db/schema";
import {
  extractClientIp,
  hashIp,
  verifySameOriginRequest,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json(
      { error: "CSRF validation failed" },
      { status: 403 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Приём заявок временно недоступен (DATABASE_URL)." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      venueName?: unknown;
      contact?: unknown;
      quantity?: unknown;
      comment?: unknown;
      website?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
    }

    // Silent honeypot drop for bots
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const venueName =
      typeof body.venueName === "string" ? body.venueName.trim() : "";
    const contact =
      typeof body.contact === "string" ? body.contact.trim() : "";
    const quantity =
      typeof body.quantity === "string" ? body.quantity.trim() : "15";
    const comment =
      typeof body.comment === "string" ? body.comment.trim().slice(0, 1000) : "";

    if (venueName.length < 2 || venueName.length > 120) {
      return NextResponse.json(
        { error: "Укажите название заведения (от 2 до 120 символов)." },
        { status: 400 }
      );
    }

    if (contact.length < 3 || contact.length > 120) {
      return NextResponse.json(
        { error: "Укажите Telegram, WhatsApp или номер телефона для связи." },
        { status: 400 }
      );
    }

    if (!quantity || quantity.length > 32) {
      return NextResponse.json(
        { error: "Выберите количество табличек." },
        { status: 400 }
      );
    }

    const db = getDb();
    const ipHash = hashIp(extractClientIp(request.headers));
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const fortyFiveSecAgo = new Date(Date.now() - 45 * 1000);

    const [recentCounts] = await db
      .select({
        hourCount: sql<number>`COUNT(*)::int`,
        burstCount: sql<number>`COUNT(*) FILTER (WHERE ${orderLeads.createdAt} > ${fortyFiveSecAgo})::int`,
      })
      .from(orderLeads)
      .where(
        and(eq(orderLeads.ipHash, ipHash), gt(orderLeads.createdAt, oneHourAgo))
      );

    if ((recentCounts?.burstCount ?? 0) >= 1 || (recentCounts?.hourCount ?? 0) >= 3) {
      return NextResponse.json(
        {
          error:
            "Заявка уже отправлена. Повторная отправка будет доступна чуть позже.",
        },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    const [inserted] = await db
      .insert(orderLeads)
      .values({
        venueName,
        contact,
        quantity,
        comment: comment || null,
        ipHash,
      })
      .returning({ id: orderLeads.id });

    return NextResponse.json({ ok: true, id: inserted.id }, { status: 201 });
  } catch (err) {
    console.error("[leads] POST error:", err);
    return NextResponse.json(
      { error: "Не удалось сохранить заявку. Попробуйте позже." },
      { status: 500 }
    );
  }
}
