import type { OrderLeadCartItem } from "@/db/schema";

export interface TelegramOrderNotificationPayload {
  orderId: string;
  firstName: string;
  lastName?: string | null;
  phone: string;
  venueName: string;
  city?: string | null;
  address?: string | null;
  quantity: string;
  totalMdl?: number | null;
  items?: OrderLeadCartItem[] | null;
  comment?: string | null;
}

export interface TelegramDispatchResult {
  ok: boolean;
  skipped?: boolean;
  error?: string;
}

export function formatOrderMessage(order: TelegramOrderNotificationPayload): string {
  const lines = [
    `Новый заказ scantap.review (#${order.orderId.slice(0, 8)})`,
    `Заведение: ${order.venueName}`,
    `Клиент: ${[order.firstName, order.lastName].filter(Boolean).join(" ")}`,
    `Телефон: ${order.phone}`,
  ];

  if (order.city || order.address) {
    lines.push(
      `Доставка: ${[order.city, order.address]
        .filter(Boolean)
        .join(", ")}`
    );
  }

  if (order.items && order.items.length > 0) {
    lines.push("Состав заказа:");
    for (const item of order.items) {
      lines.push(
        `• ${item.title} (${item.platform}, ${item.shape === "round" ? "Ø6 см круг" : "6×6 см квадрат"}, ${item.color}) × ${item.quantity} шт. @ ${item.unitPriceMdl} лей`
      );
    }
  } else {
    lines.push(`Количество: ${order.quantity} шт.`);
  }

  if (typeof order.totalMdl === "number" && order.totalMdl > 0) {
    lines.push(`Итого: ${order.totalMdl} лей (MDL)`);
  }

  if (order.comment) {
    lines.push(`Комментарий: ${order.comment}`);
  }

  return lines.join("\n");
}

/**
 * Telegram Bot API notification stub.
 * Silently skips if TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID are not set.
 */
export async function sendOrderNotificationToTelegram(
  order: TelegramOrderNotificationPayload
): Promise<TelegramDispatchResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    console.info(
      `[telegram-stub] Order ${order.orderId} logged (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not configured).`,
      {
        venueName: order.venueName,
        phone: order.phone,
        totalMdl: order.totalMdl,
      }
    );
    return { ok: true, skipped: true };
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: formatOrderMessage(order),
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error("[telegram] Bot API returned error:", response.status, errorText);
      return { ok: false, error: `HTTP ${response.status}` };
    }

    return { ok: true };
  } catch (err) {
    console.error("[telegram] Failed sending order notification:", err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
