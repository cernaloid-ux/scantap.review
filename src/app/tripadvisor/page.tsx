"use client";

import { ArrowRight, Check, Compass, ShoppingBag } from "lucide-react";
import Link from "next/link";
import React from "react";
import { useCart } from "@/components/cart/cart-context";
import { InlineVisual } from "@/components/site/inline-visual";
import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";
import { MEDIA } from "@/lib/media";

export default function TripAdvisorPage() {
  const { locale, t } = useI18n();
  const { addItem } = useCart();

  const benefits =
    locale === "ro"
      ? [
          "Indispensabil pentru restaurante, vinoteci, crame și hoteluri boutique din Moldova",
          "Simbol oficial TripAdvisor cu 5 puncte de evaluare și antet de contrast ridicat",
          "Disponibil în format pătrat 6×6 cm (negru / alb) și rotund Ø6 cm",
          "Combinați cu Google Maps în aceeași comandă pentru reducere de volum",
        ]
      : locale === "en"
        ? [
            "Essential for restaurants, wineries, cafes, and boutique hotels attracting travelers",
            "Crish TripAdvisor owl emblem & 5-circle rating under clear 3D optical resin",
            "Available in 6×6 cm square (black / white) and Ø6 cm circular styles",
            "Mix freely with Google stickers in one cart for automatic tier savings",
          ]
        : [
            "Незаменим для ресторанов, винотек, отелей и туристических локаций Молдовы",
            "Официальный изумрудный акцент TripAdvisor с совой и 5 кружками под 3D-смолой",
            "Три исполнения: чёрный квадрат 6×6, белый квадрат 6×6 и круг Ø6 см",
            "Комбинируйте со стикерами Google в одной корзине для общей оптовой скидки",
          ];

  const models = [
    {
      id: "tripadvisor-black-square",
      shape: "square" as const,
      color: "black" as const,
      media: MEDIA.productTripadvisorBlackSquare,
      label:
        locale === "ro"
          ? "TripAdvisor Negru 6×6"
          : locale === "en"
            ? "TripAdvisor Black 6×6"
            : "TripAdvisor Чёрный 6×6",
    },
    {
      id: "tripadvisor-white-square",
      shape: "square" as const,
      color: "white" as const,
      media: MEDIA.productTripadvisorWhiteSquare,
      label:
        locale === "ro"
          ? "TripAdvisor Alb 6×6"
          : locale === "en"
            ? "TripAdvisor White 6×6"
            : "TripAdvisor Белый 6×6",
    },
    {
      id: "tripadvisor-black-round",
      shape: "round" as const,
      color: "black" as const,
      media: MEDIA.productTripadvisorBlackRound,
      label:
        locale === "ro"
          ? "TripAdvisor Cerc Negru Ø6"
          : locale === "en"
            ? "TripAdvisor Black Round Ø6"
            : "TripAdvisor Круг Ø6 см",
    },
  ];

  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-16 sm:py-24">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="dt-eyebrow">
              <Compass size={13} className="text-[#6798ff]" />
              <span>TRIPADVISOR · HORECA &amp; HOTELS</span>
            </div>

            <h1 className="text-[36px] sm:text-[54px] font-medium leading-[1.12] tracking-[-0.03em] text-white">
              {locale === "ro"
                ? "Autocolante 3D TripAdvisor"
                : locale === "en"
                  ? "TripAdvisor 3D Review Stickers"
                  : "3D-стикеры 6×6 для TripAdvisor"}
              <InlineVisual
                asset={MEDIA.inlineStickerTripadvisorSquare}
                alt="TripAdvisor 3D sticker"
                className="h-[36px] sm:h-[48px] w-auto"
              />
            </h1>

            <p className="text-[16px] leading-[1.6] text-[#a7a7a7]">
              {locale === "ro"
                ? "Transformați oaspeții și turiștii în recenzii verificate pe TripAdvisor la masă sau la check-out."
                : locale === "en"
                  ? "Turn dining guests and hotel check-outs into ranked TripAdvisor reviews without staff reminders."
                  : "Собирайте высокие оценки туристов и гостей прямо за столиком или на стойке ресепшена."}
            </p>

            <ul className="space-y-2.5 text-[14px] text-white">
              {benefits.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check size={15} className="text-[#6798ff] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/catalog" className="dt-btn-primary py-3 px-5">
                <span>{t.common.goToCatalog}</span>
                <ArrowRight size={14} />
              </Link>
              <Link href="/cases" className="dt-btn-secondary py-3 px-5">
                <span>{t.nav.cases}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="dt-card overflow-hidden sm:col-span-2">
              <img
                src={MEDIA.sceneRestaurantTripadvisor.src}
                alt="Guest scanning TripAdvisor 3D sticker"
                className="w-full aspect-video object-cover bg-black"
              />
            </div>
            <div className="dt-card overflow-hidden">
              <img
                src={MEDIA.sceneHotelReception.src}
                alt="Hotel reception Google and TripAdvisor stickers"
                className="w-full aspect-video object-cover bg-black"
              />
            </div>
            <div className="dt-card overflow-hidden">
              <img
                src={MEDIA.productTripadvisorRoundAlt.src}
                alt="TripAdvisor circular NFC lens closeup"
                className="w-full aspect-video object-cover bg-black"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 py-20 bg-[#0a0a0a]">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {models.map((item) => (
            <div
              key={item.id}
              className="dt-card overflow-hidden flex flex-col justify-between"
            >
              <div className="aspect-video bg-black border-b border-[#1e1e1e]">
                <img
                  src={item.media.src}
                  alt={item.label}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[16px] font-medium text-white">
                    {item.label}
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
                        skuId: item.id,
                        platform: "tripadvisor",
                        shape: item.shape,
                        color: item.color,
                        title: {
                          ru: item.label,
                          ro: item.label,
                          en: item.label,
                        },
                        imageSrc: item.media.src,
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
      </section>
    </PublicShell>
  );
}
