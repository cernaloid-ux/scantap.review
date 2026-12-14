"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import React from "react";
import { CASE_STUDIES, type CaseStudyItem } from "@/data/cases";
import { useI18n } from "@/i18n/provider";

const PIXEL_CELLS = Array.from({ length: 40 }, (_, idx) => ({
  idx,
  isBlue: (idx * 7 + Math.floor(idx / 8) * 3) % 5 !== 0,
  delayMs: ((idx % 8) + Math.floor(idx / 8)) * 18,
}));

export function CasePixelCard({ item }: { item: CaseStudyItem }) {
  const { locale } = useI18n();

  return (
    <Link
      href="/cases"
      className="group relative block dt-card overflow-hidden cursor-pointer"
    >
      <div className="relative aspect-[16/10] bg-black overflow-hidden">
        <img
          src={item.media.src}
          alt={item.venueName}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,10,10,0.08) 0%, rgba(10,10,10,0.72) 100%)",
          }}
        />

        {/* Dovetail Signature Blue-Black Pixel Matrix Reveal on Hover */}
        <div
          className="absolute inset-0 grid grid-cols-8 grid-rows-5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          aria-hidden="true"
        >
          {PIXEL_CELLS.map((cell) => (
            <div
              key={cell.idx}
              className="transition-opacity duration-300 opacity-0 group-hover:opacity-90"
              style={{
                backgroundColor: cell.isBlue
                  ? cell.idx % 3 === 0
                    ? "#6798ff"
                    : "#1d3aff"
                  : "#000000",
                transitionDelay: `${cell.delayMs}ms`,
              }}
            />
          ))}
        </div>

        {/* Hover Quote Reveal */}
        <div className="absolute inset-0 p-5 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 bg-black/35">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.7px] text-white">
            <span>{item.venueType[locale]}</span>
            <span className="bg-black px-2 py-0.5 rounded-[4px] border border-[#6798ff]">
              {item.reviewsDelta}
            </span>
          </div>
          <div className="space-y-2">
            <p className="text-[14px] leading-[1.45] text-white font-medium">
              {item.quote[locale]}
            </p>
            <div className="font-mono text-[11px] text-white/85">
              {item.author[locale]} · {item.city}
            </div>
          </div>
        </div>

        {/* Resting Caption Bar */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 group-hover:opacity-0 transition-opacity duration-200">
          <span className="dt-tag bg-[#0a0a0a]/90 text-white border-[#313131]">
            {item.venueType[locale]}
          </span>
          <span className="dt-tag bg-[#0a0a0a]/90 text-[#6798ff] border-[#313131]">
            {item.beforeRating} → {item.afterRating}
          </span>
        </div>
      </div>

      <div className="p-5 flex items-center justify-between gap-4 border-t border-[#1e1e1e]">
        <div className="min-w-0">
          <div className="text-[17px] font-medium text-white truncate">
            {item.venueName}
          </div>
          <div className="text-[13px] text-[#a7a7a7] truncate">
            {item.stickerUsed[locale]}
          </div>
        </div>
        <ArrowRight
          size={16}
          className="text-[#a7a7a7] group-hover:text-[#6798ff] shrink-0 transition-colors"
        />
      </div>
    </Link>
  );
}

export function CasesPixelSection() {
  const { t } = useI18n();
  const featured = CASE_STUDIES.slice(0, 4);

  return (
    <section className="px-4 sm:px-6 py-24 border-b border-[#1e1e1e]">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="dt-eyebrow mb-3">{t.home.casesEyebrow}</div>
            <h2 className="text-[32px] sm:text-[40px] font-medium leading-[1.18] tracking-[-0.02em] text-white max-w-[660px]">
              {t.home.casesTitle}
            </h2>
          </div>

          <Link href="/cases" className="dt-btn-secondary shrink-0">
            <span>{t.home.casesCta}</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featured.map((item) => (
            <CasePixelCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
