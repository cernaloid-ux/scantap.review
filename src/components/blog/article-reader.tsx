"use client";

import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import React from "react";
import { PublicShell } from "@/components/site/public-shell";
import type { BlogArticle } from "@/data/articles";
import { useI18n } from "@/i18n/provider";

export function ArticleReader({
  article,
  related,
}: {
  article: BlogArticle;
  related: BlogArticle[];
}) {
  const { locale, t } = useI18n();
  const minLabel =
    locale === "ro" ? "min citire" : locale === "en" ? "min read" : "мин";

  return (
    <PublicShell>
      <article className="px-4 sm:px-6 py-12 sm:py-20 bg-[#0a0a0a]">
        <div className="max-w-[820px] mx-auto space-y-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-mono text-[12px] text-[#a7a7a7] hover:text-white transition-colors"
          >
            <ArrowLeft size={14} className="text-[#6798ff]" />
            <span>{t.nav.blog}</span>
          </Link>

          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="dt-tag text-[#6798ff]">
                {article.categoryLabel[locale]}
              </span>
              <span className="font-mono text-[12px] text-[#7c7c7c]">
                {article.publishedAt}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[12px] text-[#7c7c7c]">
                <Clock size={12} />
                {article.readMinutes} {minLabel}
              </span>
            </div>

            <h1 className="text-[32px] sm:text-[44px] font-medium leading-[1.15] tracking-[-0.025em] text-white">
              {article.title[locale]}
            </h1>

            <p className="text-[17px] leading-[1.6] text-[#a7a7a7]">
              {article.excerpt[locale]}
            </p>
          </header>

          <div className="dt-card overflow-hidden">
            <img
              src={article.media.src}
              alt={article.title[locale]}
              className="w-full aspect-video object-cover bg-black"
            />
          </div>

          <div className="space-y-6 text-[16px] leading-[1.72] text-[#d4d4d4]">
            {article.paragraphs[locale].map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {/* CTA Card */}
          <div className="dt-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#313131]">
            <div>
              <div className="font-mono text-[11px] uppercase text-[#6798ff] mb-1">
                60 × 60 MM · NFC + QR
              </div>
              <div className="text-[20px] font-medium text-white">
                {locale === "ro"
                  ? "Comandați autocolantele pentru localul dvs."
                  : locale === "en"
                    ? "Ready to equip your venue with 3D NFC stickers?"
                    : "Попробуйте 3D-стикеры 6×6 см в вашем заведении"}
              </div>
              <div className="text-[13px] text-[#a7a7a7] mt-1">
                {t.common.freeDeliveryMd} · {t.common.fromPrice}
              </div>
            </div>
            <Link href="/catalog" className="dt-btn-primary shrink-0">
              <span>{t.common.goToCatalog}</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Related Articles */}
          {related.length > 0 ? (
            <div className="pt-8 border-t border-[#1e1e1e] space-y-5">
              <div className="font-mono text-[12px] uppercase tracking-[0.8px] text-[#a7a7a7]">
                {locale === "ro"
                  ? "ARTICOLE RECOMANDATE"
                  : locale === "en"
                    ? "CONTINUE READING"
                    : "ЧИТАЙТЕ ТАКЖЕ"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/blog/${item.slug}`}
                    className="dt-card p-4 hover:border-[#6798ff] transition-colors space-y-2"
                  >
                    <div className="font-mono text-[10px] text-[#6798ff]">
                      {item.categoryLabel[locale]}
                    </div>
                    <div className="text-[15px] font-medium text-white">
                      {item.title[locale]}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </article>
    </PublicShell>
  );
}
