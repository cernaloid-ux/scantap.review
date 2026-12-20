"use client";

import { ChevronDown, HelpCircle, Search } from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { PublicShell } from "@/components/site/public-shell";
import { FAQ_ITEMS, type FaqItem } from "@/data/faq";
import { useI18n } from "@/i18n/provider";

export default function FaqPage() {
  const { locale, t } = useI18n();
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<"all" | FaqItem["category"]>("all");
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0]?.id ?? "");

  const categories: { id: "all" | FaqItem["category"]; label: string }[] = [
    {
      id: "all",
      label:
        locale === "ro" ? "Toate" : locale === "en" ? "All" : "Все вопросы",
    },
    {
      id: "hardware",
      label:
        locale === "ro"
          ? "Rășină 3D & 6×6"
          : locale === "en"
            ? "3D Resin & 6×6"
            : "3D-смола и 6×6",
    },
    {
      id: "usage",
      label: "NFC / QR",
    },
    {
      id: "pricing",
      label:
        locale === "ro"
          ? "Prețuri MDL"
          : locale === "en"
            ? "MDL Pricing"
            : "Цены в леях",
    },
    {
      id: "delivery",
      label:
        locale === "ro"
          ? "Livrare Moldova"
          : locale === "en"
            ? "Delivery"
            : "Доставка",
    },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (cat !== "all" && item.category !== cat) return false;
      if (!q) return true;
      return (
        item.question[locale].toLowerCase().includes(q) ||
        item.answer[locale].toLowerCase().includes(q)
      );
    });
  }, [cat, search, locale]);

  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-16 sm:py-20">
        <div className="max-w-[920px] mx-auto">
          <div className="mb-10">
            <div className="dt-eyebrow mb-4">
              <HelpCircle size={13} className="text-[#6798ff]" />
              <span>FAQ · SCANTAP.REVIEW</span>
            </div>
            <h1 className="text-[36px] sm:text-[56px] font-medium leading-[1.12] tracking-[-0.03em] text-white mb-4">
              {locale === "ro"
                ? "Întrebări frecvente"
                : locale === "en"
                  ? "Frequently Asked Questions"
                  : "Частые вопросы"}
            </h1>
            <p className="text-[16px] text-[#a7a7a7]">{t.footer.tagline}</p>
          </div>

          {/* Search & Category Tabs */}
          <div className="space-y-4 mb-8">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a7a7a7]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  locale === "ro"
                    ? "Caută întrebare..."
                    : locale === "en"
                      ? "Search questions..."
                      : "Поиск по вопросам..."
                }
                className="w-full rounded-[8px] border border-[#313131] bg-[#141414] pl-10 pr-4 py-3 text-[14px] text-white outline-none focus:border-[#6798ff]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCat(c.id)}
                  className={`px-3.5 py-2 rounded-[8px] border text-[13px] font-medium cursor-pointer ${
                    cat === c.id
                      ? "border-[#6798ff] bg-[#141414] text-white"
                      : "border-[#1e1e1e] bg-[#0a0a0a] text-[#a7a7a7]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Accordion List */}
          <div className="space-y-3">
            {!filtered.length && (
              <p role="status">
                {
                  {
                    ru: "Ничего не найдено. Попробуйте другой запрос.",
                    ro: "Niciun rezultat. Încercați altă căutare.",
                    en: "No results. Try another search.",
                  }[locale]
                }
              </p>
            )}
            {filtered.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="dt-card overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? "" : item.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#1e1e1e]/40"
                  >
                    <span className="text-[16px] font-medium text-white">
                      {item.question[locale]}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-[#6798ff] shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div className="px-5 pb-5 pt-1 text-[14px] leading-[1.65] text-[#a7a7a7] border-t border-[#1e1e1e]">
                      {item.answer[locale]}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="mt-10 dt-card p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="text-[15px] text-white">
              {t.common.phoneValue} · {t.common.addressValue}
            </div>
            <Link href="/contacts" className="dt-btn-primary">
              {t.nav.contacts}
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
