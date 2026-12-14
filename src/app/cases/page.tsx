"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import React from "react";
import { CasePixelCard } from "@/components/home/cases-pixel-grid";
import { PublicShell } from "@/components/site/public-shell";
import { CASE_STUDIES } from "@/data/cases";
import { useI18n } from "@/i18n/provider";

export default function CasesPage() {
  const { locale, t } = useI18n();

  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[780px] mb-12">
            <div className="dt-eyebrow mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6798ff]" />
              <span>{t.home.casesEyebrow}</span>
            </div>
            <h1 className="text-[36px] sm:text-[54px] font-medium leading-[1.12] tracking-[-0.03em] text-white mb-4">
              {locale === "ro"
                ? "Rezultatele clienților noștri din Moldova"
                : locale === "en"
                  ? "Client Growth & Before/After Benchmarks"
                  : "Кейсы заведений с реальным ростом рейтинга"}
            </h1>
            <p className="text-[16px] leading-[1.6] text-[#a7a7a7]">
              {locale === "ro"
                ? "Treceți cu mouse-ul peste imagini pentru a vedea impresiile proprietarilor și configurațiile utilizate."
                : locale === "en"
                  ? "Hover or tap any venue card below to reveal customer quotes and the exact sticker setup used."
                  : "Наведите курсор на фотографию заведения, чтобы увидеть отзыв владельца и точную конфигурацию стикеров."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
            {CASE_STUDIES.map((item) => (
              <CasePixelCard key={item.id} item={item} />
            ))}
          </div>

          {/* Before / After Benchmark Table */}
          <div className="dt-card overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1e1e1e] font-mono text-[11px] uppercase text-[#a7a7a7]">
                  <th className="p-4">
                    {locale === "ro" ? "Locație" : locale === "en" ? "Venue" : "Заведение"}
                  </th>
                  <th className="p-4">
                    {locale === "ro" ? "Înainte" : locale === "en" ? "Before" : "Было"}
                  </th>
                  <th className="p-4">
                    {locale === "ro" ? "După" : locale === "en" ? "After" : "Стало"}
                  </th>
                  <th className="p-4">
                    {locale === "ro" ? "Creștere" : locale === "en" ? "Delta" : "Результат"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e1e1e] text-[14px]">
                {CASE_STUDIES.map((c) => (
                  <tr key={c.id} className="hover:bg-[#1e1e1e]/40">
                    <td className="p-4 font-medium text-white">
                      {c.venueName} ·{" "}
                      <span className="text-[#a7a7a7] font-normal">{c.city}</span>
                    </td>
                    <td className="p-4 font-mono text-[#a7a7a7]">{c.beforeRating}</td>
                    <td className="p-4 font-mono text-white">{c.afterRating}</td>
                    <td className="p-4 font-mono text-[#6798ff]">{c.reviewsDelta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-10 flex justify-end">
            <Link href="/catalog" className="dt-btn-primary">
              <span>{t.common.goToCatalog}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
