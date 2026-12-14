"use client";

import { ArrowUpRight, CheckCircle2, Smartphone, Wifi } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { useI18n } from "@/i18n/provider";
import { MEDIA } from "@/lib/media";

type PreviewTab = "google" | "tripadvisor" | "analytics";

const BAR_SERIES = [
  { label: "Т01", google: 64, trip: 38, nfc: 82 },
  { label: "Т02", google: 88, trip: 54, nfc: 94 },
  { label: "Т03", google: 52, trip: 44, nfc: 66 },
  { label: "Т04", google: 96, trip: 71, nfc: 90 },
  { label: "Т05", google: 78, trip: 63, nfc: 76 },
  { label: "Т06", google: 92, trip: 85, nfc: 98 },
];

export function CommandPreview() {
  const { locale, t } = useI18n();
  const { addItem } = useCart();
  const [activeTab, setActiveTab] = useState<PreviewTab>("google");
  const [tapSimulated, setTapSimulated] = useState(false);

  function triggerSimulation() {
    setTapSimulated(true);
    setTimeout(() => setTapSimulated(false), 4500);
  }

  const activePhoto =
    activeTab === "tripadvisor"
      ? MEDIA.productTripadvisorBlackSquare
      : activeTab === "analytics"
        ? MEDIA.personHoldingGoogle6x6
        : MEDIA.productGoogleBlackSquare;

  return (
    <div className="dt-card overflow-hidden">
      {/* Top Command Bar */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-[#1e1e1e] flex flex-wrap items-center justify-between gap-3 bg-[#111111]">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.7px] text-[#a7a7a7]">
          <span className="w-2 h-2 rounded-full bg-[#6798ff]" />
          <span>SCANTAP ENGINE · 60×60 MM 3D RESIN</span>
        </div>

        <div className="inline-flex rounded-[6px] border border-[#313131] bg-[#0a0a0a] p-0.5">
          {(
            [
              { id: "google", label: t.home.previewTabs.google },
              { id: "tripadvisor", label: t.home.previewTabs.tripadvisor },
              { id: "analytics", label: t.home.previewTabs.analytics },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-[4px] text-[12px] font-medium cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? "bg-[#1e1e1e] text-white"
                  : "text-[#a7a7a7] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Dashboard Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Studio Photo Showcase + Live Tap Simulator */}
        <div className="lg:col-span-6 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#1e1e1e] flex flex-col justify-between gap-5">
          <div className="relative rounded-[8px] overflow-hidden border border-[#313131] bg-black aspect-video">
            <img
              src={activePhoto.src}
              alt="scantap.review 3D NFC sticker"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 dt-tag bg-[#0a0a0a]/90 border-[#313131] text-white">
              60 × 60 MM · NTAG213
            </div>

            {tapSimulated ? (
              <div className="absolute inset-x-3 bottom-3 rounded-[8px] border border-[#6798ff] bg-[#0a0a0a]/95 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-[6px] bg-[#1d3aff] flex items-center justify-center shrink-0">
                    <Wifi size={15} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-white truncate">
                      {t.home.simulatedBannerTitle}
                    </div>
                    <div className="text-[11px] text-[#a7a7a7] truncate">
                      {activeTab === "tripadvisor"
                        ? "TripAdvisor · Write a Review → 5★"
                        : t.home.simulatedBannerSub}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[#6798ff] shrink-0">
                  {t.home.simulatedRedirect}
                </span>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={triggerSimulation}
              className="dt-btn-secondary text-[13px] py-2"
            >
              <Smartphone size={14} className="text-[#6798ff]" />
              <span>{t.home.simulateTapBtn}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                addItem(
                  {
                    skuId:
                      activeTab === "tripadvisor"
                        ? "tripadvisor-black-square"
                        : "google-black-square",
                    platform: activeTab === "tripadvisor" ? "tripadvisor" : "google",
                    shape: "square",
                    color: "black",
                    title: {
                      ru:
                        activeTab === "tripadvisor"
                          ? "TripAdvisor 3D · Чёрный квадрат"
                          : "Google Отзывы 3D · Чёрный квадрат",
                      ro:
                        activeTab === "tripadvisor"
                          ? "TripAdvisor 3D · Pătrat negru"
                          : "Recenzii Google 3D · Pătrat negru",
                      en:
                        activeTab === "tripadvisor"
                          ? "TripAdvisor 3D · Black Square"
                          : "Google Reviews 3D · Black Square",
                    },
                    imageSrc:
                      activeTab === "tripadvisor"
                        ? MEDIA.productTripadvisorBlackSquare.src
                        : MEDIA.productGoogleBlackSquare.src,
                  },
                  3,
                  true
                )
              }
              className="dt-btn-primary text-[13px] py-2"
            >
              <span>{t.common.addToCart} (3+)</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>

        {/* Right Data Panel (Bar Chart + Live Routing Table) */}
        <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.75px] text-[#a7a7a7]">
                  {activeTab === "analytics"
                    ? locale === "ro"
                      ? "DINAMICA SCANĂRILOR PE MESE"
                      : locale === "en"
                        ? "LIVE TABLE SCAN TELEMETRY"
                        : "ДИНАМИКА СКАНИРОВАНИЙ ПО ТОЧКАМ"
                    : activeTab === "tripadvisor"
                      ? locale === "ro"
                        ? "TRIPADVISOR · RATING ȘI ACCESĂRI"
                        : locale === "en"
                          ? "TRIPADVISOR · RANKING & TAPS"
                          : "TRIPADVISOR · РЕЙТИНГ И ПЕРЕХОДЫ"
                      : locale === "ro"
                        ? "GOOGLE MAPS · VITEZA RECENZIILOR"
                        : locale === "en"
                          ? "GOOGLE MAPS · REVIEW VELOCITY"
                          : "GOOGLE MAPS · СКОРОСТЬ РОСТА ОТЗЫВОВ"}
                </div>
                <div className="text-[20px] font-medium tracking-[-0.02em] text-white mt-0.5">
                  {activeTab === "tripadvisor"
                    ? locale === "ro"
                      ? "4.9★ · +148 recenzii"
                      : locale === "en"
                        ? "4.9★ · +148 reviews"
                        : "4.9★ · +148 отзывов"
                    : activeTab === "analytics"
                      ? locale === "ro"
                        ? "1,284 accesări / 30 zile"
                        : locale === "en"
                          ? "1,284 taps / 30 days"
                          : "1,284 переходов / 30 дней"
                      : locale === "ro"
                        ? "4.8★ · +310% conversie"
                        : locale === "en"
                          ? "4.8★ · +310% conversion"
                          : "4.8★ · +310% конверсия"}
                </div>
              </div>
              <span className="dt-tag text-[#6798ff] border-[#6798ff]/40">
                HTTP 307 LIVE
              </span>
            </div>

            {/* Multi-series Dovetail Bar Chart */}
            <div className="rounded-[8px] border border-[#1e1e1e] bg-[#0a0a0a] p-3 sm:p-4 overflow-hidden">
              <div className="h-[140px] flex items-end justify-between gap-1.5 sm:gap-3">
                {BAR_SERIES.map((col) => (
                  <div
                    key={col.label}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end min-w-0"
                  >
                    <div className="w-full flex items-end justify-center gap-0.5 sm:gap-1.5 h-[112px]">
                      <div
                        className="w-1.5 sm:w-2.5 rounded-t-[3px] bg-[#6798ff] transition-all duration-300"
                        style={{
                          height: `${
                            activeTab === "tripadvisor"
                              ? col.trip
                              : activeTab === "analytics"
                                ? col.nfc
                                : col.google
                          }%`,
                        }}
                      />
                      <div
                        className="w-1.5 sm:w-2.5 rounded-t-[3px] bg-[#34d399] transition-all duration-300"
                        style={{
                          height: `${Math.round(col.nfc * 0.72)}%`,
                        }}
                      />
                      <div
                        className="w-1.5 sm:w-2.5 rounded-t-[3px] bg-[#fbbf24] transition-all duration-300"
                        style={{
                          height: `${Math.round(col.trip * 0.58)}%`,
                        }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-[#7c7c7c]">
                      {col.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sortable Route Status Strip */}
          <div className="rounded-[8px] border border-[#1e1e1e] bg-[#0a0a0a] divide-y divide-[#1e1e1e] font-mono text-[11px]">
            <div className="px-3.5 py-2 flex items-center justify-between text-[#a7a7a7]">
              <span>scantap.review/roast-press/01</span>
              <span className="inline-flex items-center gap-1.5 text-white">
                <CheckCircle2 size={12} className="text-[#6798ff]" />
                Google 5★ · 34 ms
              </span>
            </div>
            <div className="px-3.5 py-2 flex items-center justify-between text-[#a7a7a7]">
              <span>scantap.review/crama-veche/04</span>
              <span className="inline-flex items-center gap-1.5 text-white">
                <CheckCircle2 size={12} className="text-[#6798ff]" />
                TripAdvisor · 31 ms
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[12px] text-[#a7a7a7]">
            <span>{t.common.freeDeliveryMd}</span>
            <Link
              href={activeTab === "tripadvisor" ? "/tripadvisor" : "/google-reviews"}
              className="text-[#6798ff] hover:text-white transition-colors font-medium"
            >
              {locale === "ro"
                ? "Detalii platformă →"
                : locale === "en"
                  ? "Platform specs →"
                  : "Подробнее о формате →"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
