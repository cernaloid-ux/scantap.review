import { and, eq, gt, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { orderLeads, type OrderLeadCartItem } from "@/db/schema";
import {
  extractClientIp,
  hashIp,
  verifySameOriginRequest,
} from "@/lib/auth";
import { sendOrderNotificationToTelegram } from "@/lib/notifications/telegram";
import { MIX_SKU, mixParts } from "@/lib/catalog";
import { calculateCartSummary } from "@/lib/pricing";

const PLATFORMS = new Set(["google", "tripadvisor", "custom"]);
const SHAPES = new Set(["square", "round"]);
const COLORS = new Set(["black", "white", "custom"]);

function sanitizeCartItems(raw: unknown) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 25) {
    return null;
  }

  const parsed: Omit<OrderLeadCartItem, "unitPriceMdl">[] = [];

  for (const row of raw) {
    if (!row || typeof row !== "object") return null;
    const r = row as Record<string, unknown>;
    const platform = typeof r.platform === "string" && PLATFORMS.has(r.platform)
      ? (r.platform as "google" | "tripadvisor" | "custom")
      : null;
    const shape = typeof r.shape === "string" && SHAPES.has(r.shape)
      ? (r.shape as "square" | "round")
      : null;
    const color = typeof r.color === "string" && COLORS.has(r.color)
      ? (r.color as "black" | "white" | "custom")
      : null;
    const title = typeof r.title === "string" ? r.title.trim().slice(0, 140) : "";
    const qtyRaw = Number(r.quantity);
    const quantity = Number.isFinite(qtyRaw)
      ? Math.max(1, Math.min(500, Math.floor(qtyRaw)))
      : 0;

    if (!platform || !shape || !color || !title || quantity < 1) {
      return null;
    }

    if (r.skuId === MIX_SKU) {
      for (const part of mixParts(quantity)) {
        parsed.push({skuId:part.skuId, platform:part.platform, shape:part.shape, color:part.color, quantity:part.quantity, title: part.title.ru});
      }
      continue;
    }
    parsed.push({
      skuId: typeof r.skuId === "string" ? r.skuId.slice(0, 64) : undefined,
      platform,
      shape,
      color,
      title,
      quantity,
    });
  }

  return parsed;
}

export async function POST(request: Request) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json(
      { error: "CSRF validation failed" },
      { status: 403 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Приём заказов временно недоступен (DATABASE_URL)." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      firstName?: unknown;
      lastName?: unknown;
      venueName?: unknown;
      phone?: unknown;
      contact?: unknown;
      city?: unknown;
      address?: unknown;
      quantity?: unknown;
      comment?: unknown;
      items?: unknown;
      website?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
    }

    // Silent honeypot drop for bots
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const firstName =
      typeof body.firstName === "string" ? body.firstName.trim().slice(0, 80) : "";
    const lastName =
      typeof body.lastName === "string" ? body.lastName.trim().slice(0, 80) : "";
    const venueName =
      typeof body.venueName === "string" ? body.venueName.trim().slice(0, 120) : "";
    const contact =
      typeof body.phone === "string" && body.phone.trim().length > 0
        ? body.phone.trim().slice(0, 120)
        : typeof body.contact === "string"
          ? body.contact.trim().slice(0, 120)
          : "";
    const city =
      typeof body.city === "string" ? body.city.trim().slice(0, 80) : "";
    const address =
      typeof body.address === "string" ? body.address.trim().slice(0, 180) : "";
    const comment =
      typeof body.comment === "string" ? body.comment.trim().slice(0, 1000) : "";

    const parsed = body.items ? sanitizeCartItems(body.items) : null;
    const summary = parsed ? calculateCartSummary(parsed) : null;
    const cartItems = parsed && summary ? parsed.map((item, index) => ({
      ...item,
      unitPriceMdl: summary.unitPrices[index],
    })) : null;
    if (body.items && !cartItems) {
      return NextResponse.json(
        { error: "Некорректный состав корзины." },
        { status: 400 }
      );
    }

    if (cartItems) {
      if (firstName.length < 2 || lastName.length < 2) {
        return NextResponse.json(
          { error: "Укажите имя и фамилию получателя." },
          { status: 400 }
        );
      }
      if (city.length < 2 || address.length < 4) {
        return NextResponse.json(
          { error: "Укажите город и адрес доставки по Молдове." },
          { status: 400 }
        );
      }
    }

    if (venueName.length < 2) {
      return NextResponse.json(
        { error: "Укажите название заведения (от 2 символов)." },
        { status: 400 }
      );
    }

    if (contact.length < 5) {
      return NextResponse.json(
        { error: "Укажите номер телефона или контакт для связи." },
        { status: 400 }
      );
    }

    const quantity = summary
      ? String(summary.totalQuantity)
      : typeof body.quantity === "string" && body.quantity.trim().length > 0
        ? body.quantity.trim().slice(0, 32)
        : "5";

    const totalMdl = summary ? summary.totalMdl : null;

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

    if ((recentCounts?.burstCount ?? 0) >= 1 || (recentCounts?.hourCount ?? 0) >= 4) {
      return NextResponse.json(
        {
          error:
            "Заказ уже отправлен. Повторная отправка будет доступна через минуту.",
        },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    const [inserted] = await db
      .insert(orderLeads)
      .values({
        venueName,
        firstName: firstName || null,
        lastName: lastName || null,
        contact,
        city: city || null,
        address: address || null,
        quantity,
        items: cartItems,
        totalMdl,
        comment: comment || null,
        ipHash,
      })
      .returning({ id: orderLeads.id });

    await sendOrderNotificationToTelegram({
      orderId: inserted.id,
      firstName: firstName || venueName,
      lastName: lastName || null,
      phone: contact,
      venueName,
      city: city || null,
      address: address || null,
      quantity,
      totalMdl,
      items: cartItems,
      comment: comment || null,
    });

    return NextResponse.json(
      {
        ok: true,
        id: inserted.id,
        orderNumber: inserted.id.slice(0, 8).toUpperCase(),
        totalMdl,
        quantity,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[leads] POST error:", err);
    return NextResponse.json(
      { error: "Не удалось сохранить заказ. Попробуйте позже." },
      { status: 500 }
    );
  }
}
