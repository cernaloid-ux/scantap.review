import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { validateTargetUrl } from "@/lib/validation";

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }
  // Block RFC1918 & link-local IPv4 ranges
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    url?: unknown;
  } | null;
  const rawUrl = typeof body?.url === "string" ? body.url : "";
  const validated = validateTargetUrl(rawUrl);

  if (!validated.ok) {
    return NextResponse.json({ ok: false, error: validated.error }, { status: 400 });
  }

  const parsed = new URL(validated.value);
  if (isBlockedHostname(parsed.hostname)) {
    return NextResponse.json(
      { ok: false, error: "Локальные и внутренние адреса не допускаются." },
      { status: 400 }
    );
  }

  const startedAt = Date.now();
  try {
    let response = await fetch(validated.value, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      headers: {
        "User-Agent": "scantap.review-link-check/1.0",
      },
    });

    if (response.status === 405 || response.status === 403 || response.status === 400) {
      response = await fetch(validated.value, {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(5000),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; scantap.review-link-check/1.0)",
        },
      });
    }

    const latencyMs = Date.now() - startedAt;
    // Some sites like Google Maps return 200 or 302->200; treat < 400 as healthy
    return NextResponse.json({
      ok: response.status >= 200 && response.status < 400,
      status: response.status,
      finalUrl: response.url || validated.value,
      latencyMs,
    });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      status: 0,
      error:
        err instanceof Error
          ? `Не удалось получить ответ от сайта (${err.message}).`
          : "Сервер не ответил вовремя.",
      latencyMs: Date.now() - startedAt,
    });
  }
}
