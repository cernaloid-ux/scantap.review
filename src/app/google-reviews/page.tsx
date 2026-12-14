"use client";

import { ArrowRight, Check, ShoppingBag, Star } from "lucide-react";
import Link from "next/link";
import React from "react";
import { useCart } from "@/components/cart/cart-context";
import { InlineVisual } from "@/components/site/inline-visual";
import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";
import { MEDIA } from "@/lib/media";

export default function GoogleReviewsPage() {
  const { locale, t } = useI18n();
  const { addItem } = useCart();

  const features =
    locale === "ro"
      ? [
          "Link direct spre fereastra de recenzie 5★ Google Maps fără căutare manuală",
          "Disponibil în variantă neagră, albă (pătrat 6×6 cm) și cerc alb Ø6 cm",
          "Strat 3D din rășină epoxidică transparentă rezistentă la apă și uzură",
          "Redirect dinamic inclus — puteți actualiza filiala sau linkul oricând",
        ]
      : locale === "en"
        ? [
            "Direct deep link into your Google Maps review prompt with zero manual search",
            "Available in Black Square 6×6 cm, White Square 6×6 cm, and White Round Ø6 cm",
            "Hermetically sealed under clear 3D epoxy resin dome (water & sanitizer safe)",
            "Dynamic routing built-in so you never reprint if your Google URL changes",
          ]
        : [
            "Прямой переход сразу на форму написания отзыва Google Карт без поиска вручную",
            "Три готовых формата 60×60 мм: чёрный квадрат, белый квадрат и белый круг Ø6 см",
            "Заливка объёмной 3D-линзой из эпоксидной смолы — не боится воды и протирок",
            "Динамический движок: обновляйте целевой адрес заведения без перепечатки",
          ];

  const cards = [
    {
      id: "google-black-square",
      shape: "square" as const,
      color: "black" as const,
      media: MEDIA.productGoogleBlackSquare,
      label:
        locale === "ro"
          ? "Pătrat negru 6×6 cm"
          : locale === "en"
            ? "Black Square 6×6 cm"
            : "Чёрный квадрат 6×6 см",
    },
    {
      id: "google-white-square",
      shape: "square" as const,
      color: "white" as const,
      media: MEDIA.productGoogleWhiteSquare,
      label:
        locale === "ro"
          ? "Pătrat alb 6×6 cm"
          : locale === "en"
            ? "White Square 6×6 cm"
            : "Белый квадрат 6×6 см",
    },
    {
      id: "google-white-round",
      shape: "round" as const,
      color: "white" as const,
      media: MEDIA.sceneBeautySalon,
      label:
        locale === "ro"
          ? "Cerc alb Ø6 cm"
          : locale === "en"
            ? "White Round Ø6 cm"
            : "Белый круг Ø6 см",
    },
  ];

  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-16 sm:py-24">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="dt-eyebrow">
              <Star size={13} className="text-[#6798ff]" />
              <span>GOOGLE MAPS · 60 × 60 MM 3D RESIN</span>
            </div>

            <h1 className="text-[36px] sm:text-[54px] font-medium leading-[1.12] tracking-[-0.03em] text-white">
              {locale === "ro"
                ? "Autocolante 3D pentru Recenzii Google"
                : locale === "en"
                  ? "3D NFC Stickers for Google Reviews"
                  : "3D NFC-стикеры для Google Отзывов"}
              <InlineVisual
                asset={MEDIA.inlineStickerGoogleSquare}
                alt="Google 3D badge"
                className="h-[36px] sm:h-[48px] w-auto"
              />
            </h1>

            <p className="text-[16px] leading-[1.6] text-[#a7a7a7]">
              {locale === "ro"
                ? "Creșteți vizibilitatea în Google Maps în Chișinău și Moldova. O singură atingere cu iPhone sau Android deschide fereastra de 5 stele în 1 secundă."
                : locale === "en"
                  ? "Accelerate your Google Maps ranking across Chișinău and Moldova. One tap opens your 5-star review box in under a second."
                  : "Выведите карточку заведения в топ Google Карт. Каждое касание телефоном или скан QR мгновенно открывает окно оценки 5★."}
            </p>

            <ul className="space-y-2.5 text-[14px] text-white">
              {features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check size={15} className="text-[#6798ff] shrink-0 mt-1" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/catalog" className="dt-btn-primary py-3 px-5">
                <span>{t.catalog.addConfiguredBtn}</span>
                <ArrowRight size={14} />
              </Link>
              <Link href="/pricing" className="dt-btn-secondary py-3 px-5">
                <span>{t.home.secondaryCta}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="dt-card overflow-hidden">
              <img
                src={MEDIA.personHoldingGoogle6x6.src}
                alt="Person holding 6x6 cm Google 3D NFC sticker"
                className="w-full aspect-video object-cover bg-black"
              />
            </div>
            <div className="dt-card overflow-hidden">
              <img
                src={MEDIA.sceneRestaurantTap.src}
                alt="Guest tapping Google sticker on restaurant table"
                className="w-full aspect-video object-cover bg-black"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 py-20 bg-[#0a0a0a]">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cards.map((card) => (
              <div
                key={card.id}
                className="dt-card overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-video bg-black border-b border-[#1e1e1e]">
                  <img
                    src={card.media.src}
                    alt={card.label}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[16px] font-medium text-white">
                      {card.label}
                    </div>
                    <div className="font-mono text-[12px] text-[#a7a7a7]">
                      300 → 200 {t.common.mdlUnit}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addItem(
                        {
                          skuId: card.id,
                          platform: "google",
                          shape: card.shape,
                          color: card.color,
                          title: {
                            ru: `Google Отзывы 3D · ${card.label}`,
                            ro: `Recenzii Google 3D · ${card.label}`,
                            en: `Google Reviews 3D · ${card.label}`,
                          },
                          imageSrc: card.media.src,
                        },
                        5,
                        true
                      )
                    }
                    className="dt-btn-primary text-[12px] py-2 px-3"
                  >
                    <ShoppingBag size={13} />
                    <span>+5</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
