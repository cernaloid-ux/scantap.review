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
    ? `Заведение ${venueName ? `«${venueName}»` : `/${slug}`} приостановило приём переходов по этой NFC/QR-табличке.`
    : isUnavailable
      ? "Не удалось подключиться к базе маршрутизации. Попробуйте отсканировать табличку через пару минут."
      : `Короткая ссылка /${slug}${code ? `/${code}` : ""} не зарегистрирована в системе scantap.review или была удалена.`;

  return (
    <main className="min-h-screen bg-void flex items-center justify-center p-6">
      <div className="w-full max-w-[540px] bg-carbon index-dashed-void outline outline-1 outline-dashed outline-graphite p-8 sm:p-10 text-center">
        <div className="index-eyebrow mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
          <span>{badge}</span>
        </div>

        <h1 className="index-heading text-paper mb-3">{title}</h1>
        <p className="text-[14px] leading-[1.6] text-ash mb-6">{subtitle}</p>

        <div className="inline-block border border-dashed border-graphite bg-void px-3.5 py-2 font-mono text-[12px] text-steel mb-7 break-all">
          scantap.review/{slug}
          {code ? `/${code}` : ""}
        </div>

        <div className="flex justify-center">
          <Link href="/" className="index-pill-btn">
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
