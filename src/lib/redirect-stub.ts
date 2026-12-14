import { NextResponse } from "next/server";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export type StubReason = "not-found" | "paused" | "unavailable";

export function renderRedirectStubResponse(params: {
  reason: StubReason;
  slug: string;
  code?: string;
  venueName?: string;
}): NextResponse {
  const { reason, slug, code, venueName } = params;

  const isPaused = reason === "paused";
  const isUnavailable = reason === "unavailable";

  const statusCode = isPaused ? 200 : isUnavailable ? 503 : 404;
  const badge = isPaused
    ? "STATUS · PLAQUE PAUSED"
    : isUnavailable
      ? "STATUS · TEMPORARILY UNAVAILABLE"
      : "404 · LINK NOT FOUND";

  const title = isPaused
    ? "Табличка временно отключена"
    : isUnavailable
      ? "Сервис временно недоступен"
      : "Табличка не найдена";

  const subtitle = isPaused
    ? `Заведение ${venueName ? `«${escapeHtml(venueName)}»` : `/${escapeHtml(slug)}`} приостановило приём переходов по этой NFC/QR-табличке.`
    : isUnavailable
      ? "Не удалось подключиться к базе маршрутизации. Попробуйте отсканировать табличку через пару минут."
      : `Короткая ссылка /${escapeHtml(slug)}${code ? `/${escapeHtml(code)}` : ""} не зарегистрирована в системе scantap.review или была удалена.`;

  const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${escapeHtml(title)} · scantap.review</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; box-shadow: none; }
    body {
      min-height: 100vh;
      background: #000000;
      color: #ffffff;
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      -webkit-font-smoothing: antialiased;
    }
    .shell {
      width: 100%;
      max-width: 560px;
      background: #1c1c1c;
      border: 1px dashed #000000;
      outline: 1px dashed #4d4d4d;
      padding: 40px 28px;
      text-align: center;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border: 1px dashed #ffffff;
      border-radius: 100px;
      padding: 4px 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #ffffff;
      margin-bottom: 24px;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #7089ba;
      display: inline-block;
    }
    h1 {
      font-size: 32px;
      font-weight: 900;
      line-height: 1.15;
      letter-spacing: -0.03em;
      margin-bottom: 14px;
    }
    p {
      font-size: 15px;
      line-height: 1.6;
      color: #ababab;
      margin-bottom: 28px;
    }
    .path-box {
      display: inline-block;
      border: 1px dashed #4d4d4d;
      background: #000000;
      padding: 8px 14px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
      color: #808080;
      margin-bottom: 28px;
      word-break: break-all;
    }
    .actions {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border: 1px solid #ffffff;
      border-radius: 100px;
      padding: 9px 20px;
      font-size: 14px;
      font-weight: 500;
      color: #ffffff;
      text-decoration: none;
      transition: background 150ms ease, color 150ms ease;
    }
    .btn:hover {
      background: #ffffff;
      color: #000000;
    }
    .brand {
      margin-top: 28px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #808080;
    }
  </style>
</head>
<body>
  <main class="shell">
    <div class="chip"><span class="dot"></span>${escapeHtml(badge)}</div>
    <h1>${escapeHtml(title)}</h1>
    <p>${subtitle}</p>
    <div class="path-box">scantap.review/${escapeHtml(slug)}${code ? `/${escapeHtml(code)}` : ""}</div>
    <div class="actions">
      <a class="btn" href="/">На главную scantap.review</a>
    </div>
    <div class="brand">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 8V4C3 3.44772 3.44772 3 4 3H8" stroke="#ffffff" stroke-width="1.6"/>
        <path d="M16 3H20C20.5523 3 21 3.44772 21 4V8" stroke="#ffffff" stroke-width="1.6"/>
        <path d="M21 16V20C21 20.5523 20.5523 21 20 21H16" stroke="#ffffff" stroke-width="1.6"/>
        <path d="M8 21H4C3.44772 21 3 20.5523 3 20V16" stroke="#ffffff" stroke-width="1.6"/>
        <path d="M9.5 14.5C9.5 11.7386 11.7386 9.5 14.5 9.5" stroke="#7089ba" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="14.5" cy="14.5" r="2.2" fill="#7089ba"/>
      </svg>
      <span>scantap.review · dynamic nfc &amp; qr routing</span>
    </div>
  </main>
</body>
</html>`;

  return new NextResponse(html, {
    status: statusCode,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
