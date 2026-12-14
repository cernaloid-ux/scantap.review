"use client";

import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";
import React from "react";
import { PublicShell } from "@/components/site/public-shell";
import { INDUSTRIES } from "@/data/industries";
import { useI18n } from "@/i18n/provider";

export default function IndustriesPage() {
  const { locale, t } = useI18n();

  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[760px] mb-12">
            <div className="dt-eyebrow mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6798ff]" />
              <span>
                {locale === "ro"
                  ? "8 INDUSTRII DIN MOLDOVA"
                  : locale === "en"
                    ? "BUILT FOR EVERY VENUE TYPE"
                    : "8 ОТРАСЛЕЙ БИЗНЕСА"}
              </span>
            </div>
            <h1 className="text-[36px] sm:text-[54px] font-medium leading-[1.12] tracking-[-0.03em] text-white mb-4">
              {locale === "ro"
                ? "Unde funcționează cel mai bine autocolantele 3D 6×6 cm"
                : locale === "en"
                  ? "Tailored 6×6 cm Placements Across Hospitality & Retail"
                  : "Где компактные 3D-стикеры 6×6 см приносят максимум отзывов"}
            </h1>
            <p className="text-[16px] leading-[1.6] text-[#a7a7a7]">
              {locale === "ro"
                ? "Fotografii reale în locații din restaurante, cafenele, frizerii, clinici, hoteluri și showroom-uri."
                : locale === "en"
                  ? "Explore real-world setups across restaurants, specialty coffee bars, barber stations, hotels, and clinics."
                  : "Показываем реальные сценарии установки в ресторанах, кофейнях, барбершопах, клиниках, автодетейлинге и шоурумах."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {INDUSTRIES.map((industry) => (
              <div
                key={industry.id}
                className="dt-card overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/9] bg-black border-b border-[#1e1e1e]">
                    <img
                      src={industry.media.src}
                      alt={industry.title[locale]}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(10,10,10,0) 40%, rgba(10,10,10,0.85) 100%)",
                      }}
                    />
                    <span className="absolute top-3 left-3 dt-tag bg-[#0a0a0a]/90 text-[#6798ff]">
                      {industry.tag[locale]}
                    </span>
                    <span className="absolute bottom-3 left-3 font-mono text-[11px] text-white">
                      {industry.recommendedQty}
                    </span>
                  </div>

                  <div className="p-6 space-y-3">
                    <h2 className="text-[22px] font-medium text-white">
                      {industry.title[locale]}
                    </h2>
                    <p className="text-[14px] leading-[1.6] text-[#a7a7a7]">
                      {industry.description[locale]}
                    </p>
                    <div className="pt-2 flex items-start gap-2 font-mono text-[11px] text-[#6798ff]">
                      <MapPin size={13} className="shrink-0 mt-0.5" />
                      <span>{industry.placement[locale]}</span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <Link href="/catalog" className="dt-btn-secondary w-full justify-center">
                    <span>{t.common.goToCatalog}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
