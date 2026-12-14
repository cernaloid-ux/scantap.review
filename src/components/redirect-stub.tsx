import Link from "next/link";
import React from "react";
import { BrandLogo } from "@/components/brand-logo";
import type { StubReason } from "@/lib/redirect-stub";

export function RedirectStubView({
  reason,
  slug,
  code,
  venueName,
}: {
  reason: StubReason;
  slug: string;
  code?: string;
  venueName?: string;
}) {
  const isPaused = reason === "paused";
  const isUnavailable = reason === "unavailable";

  const badge = isPaused
    ? "СТАТУС · ССЫЛКА НА ПАУЗЕ"
    : isUnavailable
      ? "СТАТУС · ВРЕМЕННО НЕДОСТУПНО"
      : "404 · ССЫЛКА НЕ НАЙДЕНА";

  const title = isPaused
    ? "Стикер временно приостановлен"
    : isUnavailable
      ? "Сервис временно недоступен"
      : "Стикер не найден";

  const subtitle = isPaused
    ? `Заведение ${venueName ? `«${venueName}»` : `/${slug}`} временно приостановило переходы по этому NFC/QR-стикеру.`
    : isUnavailable
      ? "Не удалось подключиться к базе маршрутизации. Попробуйте отсканировать стикер через минуту."
      : `Короткая ссылка /${slug}${code ? `/${code}` : ""} не зарегистрирована в системе scantap.review или была удалена.`;

  return (
    <main className="min-h-screen dt-blueprint-grid flex items-center justify-center p-6">
      <div className="w-full max-w-[540px] dt-card p-8 sm:p-10 text-center">
        <div className="dt-tag mb-6 mx-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-[#6798ff] inline-block" />
          <span>{badge}</span>
        </div>

        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] text-white mb-3">
          {title}
        </h1>
        <p className="text-[14px] leading-[1.6] text-[#a7a7a7] mb-6">{subtitle}</p>

        <div className="inline-block rounded-[6px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2 font-mono text-[12px] text-[#a7a7a7] mb-7 break-all">
          scantap.review/{slug}
          {code ? `/${code}` : ""}
        </div>

        <div className="flex justify-center">
          <Link href="/" className="dt-btn-primary">
            На главную scantap.review
          </Link>
        </div>

        <div className="mt-8 flex justify-center">
          <BrandLogo variant="dark" size="sm" />
        </div>
      </div>
    </main>
  );
}
