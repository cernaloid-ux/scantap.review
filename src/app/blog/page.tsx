"use client";

import { ArrowRight, BookOpen, Clock } from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { PublicShell } from "@/components/site/public-shell";
import { BLOG_ARTICLES, type ArticleCategory } from "@/data/articles";
import { useI18n } from "@/i18n/provider";

export default function BlogPage() {
  const { locale, t } = useI18n();
  const [category, setCategory] = useState<"all" | ArticleCategory>("all");

  const filtered = useMemo(() => {
    if (category === "all") return BLOG_ARTICLES;
    return BLOG_ARTICLES.filter((a) => a.category === category);
  }, [category]);

  const filters: { id: "all" | ArticleCategory; label: string }[] = [
    {
      id: "all",
      label:
        locale === "ro" ? "Toate" : locale === "en" ? "All" : "Все статьи",
    },
    {
      id: "google",
      label: "Google Maps",
    },
    {
      id: "hardware",
      label:
        locale === "ro"
          ? "Rășină 3D & NFC"
          : locale === "en"
            ? "3D Resin & NFC"
            : "3D-смола и NFC",
    },
    {
      id: "strategy",
      label:
        locale === "ro"
          ? "Strategie"
          : locale === "en"
            ? "Strategy"
            : "Стратегия",
    },
    {
      id: "placement",
      label:
        locale === "ro"
          ? "Montare"
          : locale === "en"
            ? "Placement"
            : "Где клеить",
    },
  ];

  const minLabel =
    locale === "ro" ? "min citire" : locale === "en" ? "min read" : "мин";

  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[780px] mb-10">
            <div className="dt-eyebrow mb-4">
              <BookOpen size={13} className="text-[#6798ff]" />
              <span>SCANTAP RESEARCH · {t.nav.blog}</span>
            </div>
            <h1 className="text-[36px] sm:text-[54px] font-medium leading-[1.12] tracking-[-0.03em] text-white mb-4">
              {locale === "ro"
                ? "Ghiduri practice pentru creșterea recenziilor"
                : locale === "en"
                  ? "Guides & Field Notes on Local Review Growth"
                  : "Блог и руководства по росту отзывов"}
            </h1>
            <p className="text-[16px] leading-[1.6] text-[#a7a7a7]">
              {locale === "ro"
                ? "Experiența reală a localurilor din Chișinău, teste de rășină 3D și tactici Google + TripAdvisor."
                : locale === "en"
                  ? "Practical insights on Google Maps ranking, TripAdvisor strategy, epoxy longevity, and table placement."
                  : "Практические разборы по Google Картам, TripAdvisor, долговечности 3D-смолы и лучшим точкам установки в заведении."}
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 mb-10">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCategory(f.id)}
                className={`px-4 py-2 rounded-[8px] border text-[13px] font-medium cursor-pointer transition-colors ${
                  category === f.id
                    ? "border-[#6798ff] bg-[#141414] text-white"
                    : "border-[#1e1e1e] bg-[#0a0a0a] text-[#a7a7a7] hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((article) => (
              <Link
                key={article.slug}
                href={`/blog/${article.slug}`}
                className="group dt-card overflow-hidden flex flex-col justify-between hover:border-[#6798ff] transition-colors"
              >
                <div>
                  <div className="relative aspect-video bg-black border-b border-[#1e1e1e] overflow-hidden">
                    <img
                      src={article.media.src}
                      alt={article.title[locale]}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 left-3 dt-tag bg-[#0a0a0a]/90 text-[#6798ff]">
                      {article.categoryLabel[locale]}
                    </span>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-3 font-mono text-[11px] text-[#7c7c7c]">
                      <span>{article.publishedAt}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} />
                        {article.readMinutes} {minLabel}
                      </span>
                    </div>
                    <h2 className="text-[18px] font-medium leading-[1.35] text-white group-hover:text-[#6798ff] transition-colors">
                      {article.title[locale]}
                    </h2>
                    <p className="text-[14px] leading-[1.55] text-[#a7a7a7]">
                      {article.excerpt[locale]}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#1e1e1e] flex items-center justify-between font-mono text-[12px] text-white">
                  <span>
                    {locale === "ro"
                      ? "Citește articolul"
                      : locale === "en"
                        ? "Read article"
                        : "Читать статью"}
                  </span>
                  <ArrowRight
                    size={14}
                    className="text-[#6798ff] group-hover:translate-x-1 transition-transform"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
