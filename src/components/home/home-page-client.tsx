"use client";

import { ArrowRight, Check, Layers, Star, Truck } from "lucide-react";
import Link from "next/link";
import React from "react";
import { useCart } from "@/components/cart/cart-context";
import { BentoMetricsSection } from "@/components/home/bento-metrics";
import { CasesPixelSection } from "@/components/home/cases-pixel-grid";
import { CommandPreview } from "@/components/home/command-preview";
import { OrbitalCoreSection } from "@/components/home/orbital-core";
import { PixelFunnelSection } from "@/components/home/pixel-funnel";
import { SphereShowcaseSection } from "@/components/home/sphere-showcase";
import { InlineVisual } from "@/components/site/inline-visual";
import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";
import { MEDIA } from "@/lib/media";
import { PRICE_TIERS_MDL } from "@/lib/pricing";

const TRUST_BRANDS = [
  "LA BRASSERIE",
  "ROAST & PRESS",
  "CRAMA VECHE",
  "IRON FADE CLUB",
  "VILLA MIRON",
  "MONO STUDIO",
];

export function HomePageClient() {
  const { locale, t } = useI18n();
  const { addItem } = useCart();

  const pcsUnit = locale === "ro" ? "buc." : locale === "en" ? "pcs" : "шт.";
  return (
    <PublicShell>
      {/* 1. Hero Spotlight Grid + Headline Inline 3D Visuals + Command Preview */}
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 pt-14 sm:pt-20 pb-20">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[940px] mx-auto text-center mb-12 sm:mb-14">
            <div className="dt-eyebrow justify-center mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6798ff]" />
              <span>{t.home.eyebrow}</span>
            </div>

            <h1 className="text-[36px] sm:text-[54px] lg:text-[64px] font-medium leading-[1.13] tracking-[-0.036em] text-white mb-6">
              {t.home.headlinePart1}
              <InlineVisual
                asset={MEDIA.inlineStickerGoogleSquare}
                alt="Google 3D epoxy sticker 6x6"
                className="h-[34px] sm:h-[52px] w-auto"
                delaySec={0}
              />
              {t.home.headlinePart2}
              <InlineVisual
                asset={MEDIA.inlineFiveStars}
                alt="5 metallic stars"
                className="h-[24px] sm:h-[36px] w-auto"
                delaySec={0.5}
              />
              {t.home.headlinePart3}
              <InlineVisual
                asset={MEDIA.inlinePhoneNfcTap}
                alt="Phone tapping NFC"
                className="h-[34px] sm:h-[52px] w-auto"
                delaySec={1}
              />
              {t.home.headlinePart4}
            </h1>

            <p className="text-[16px] sm:text-[18px] leading-[1.55] tracking-[-0.015em] text-[#a7a7a7] max-w-[650px] mx-auto mb-8">
              {t.home.subheadline}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/catalog" className="dt-btn-primary py-3 px-6 text-[15px]">
                <span>{t.home.primaryCta}</span>
                <ArrowRight size={15} />
              </Link>
              <Link href="/pricing" className="dt-btn-secondary py-3 px-6 text-[15px]">
                <span>{t.home.secondaryCta}</span>
              </Link>
            </div>
          </div>

          <CommandPreview />
        </div>
      </section>

      {/* 2. Monochrome Trust Strip + Rating Summary */}
      <section className="px-4 sm:px-6 py-10 border-b border-[#1e1e1e] bg-[#0a0a0a]">
        <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center lg:text-left">
            <div className="text-[13px] text-[#a7a7a7]">{t.home.trustLabel}</div>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-7 gap-y-2">
              {TRUST_BRANDS.map((name) => (
                <span
                  key={name}
                  className="font-mono text-[13px] tracking-[0.9px] text-[#7c7c7c] font-medium"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>

          <div className="dt-card px-4 py-3 flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-0.5 text-[#fbbf24]">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} size={14} fill="#fbbf24" stroke="#fbbf24" />
              ))}
            </div>
            <span className="font-mono text-[12px] text-white">
              {t.home.trustRating}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Animated Pixel Funnel Section */}
      <PixelFunnelSection />

      {/* 4. Compact 6x6 Scale & Dual Platforms Section */}
      <section className="px-4 sm:px-6 py-20 border-b border-[#1e1e1e] bg-[#0a0a0a]">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="dt-eyebrow">
              {locale === "ro"
                ? "DIMENSIUNE REALĂ · 60 × 60 MM"
                : locale === "en"
                  ? "REAL SCALE · 60 × 60 MM"
                  : "РЕАЛЬНЫЙ МАСШТАБ · 60 × 60 ММ"}
            </div>
            <h2 className="text-[32px] sm:text-[44px] font-medium leading-[1.15] tracking-[-0.025em] text-white">
              {locale === "ro"
                ? "Google sau TripAdvisor"
                : locale === "en"
                  ? "Google or TripAdvisor"
                  : "Google или TripAdvisor"}
              <InlineVisual
                asset={MEDIA.inlineStickerTripadvisorSquare}
                alt="TripAdvisor 3D sticker 6x6"
                className="h-[38px] sm:h-[48px] w-auto"
              />
              {locale === "ro"
                ? "într-un format discret 6×6 cm"
                : locale === "en"
                  ? "in a pocket-sized 6×6 cm badge"
                  : "в аккуратном формате 6×6 см"}
            </h2>
            <p className="text-[16px] leading-[1.58] text-[#a7a7a7]">
              {locale === "ro"
                ? "Fără suporturi voluminoase din plastic care cad de pe masă. Autocolantul 3D de 6×6 cm stă ferm pe lemn, piatră, sticlă sau acril, sub un dom protector din rășină transparentă."
                : locale === "en"
                  ? "No bulky acrylic tents getting knocked over on tight tables. Our 6×6 cm domed sticker sits cleanly on wood, marble, glass, or counters."
                  : "Никаких громоздких стоек, которые гости роняют и задевают локтями. Тонкий 3D-стикер 6×6 см из выпуклой смолы аккуратно держится на столе, камне и кассе."}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              {[
                t.common.sizeSpec,
                t.common.materialSpec,
                t.common.chipSpec,
                t.common.freeDeliveryMd,
              ].map((spec) => (
                <div key={spec} className="dt-card px-3.5 py-2.5 flex items-center gap-2.5">
                  <Check size={14} className="text-[#6798ff] shrink-0" />
                  <span className="text-white">{spec}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/google-reviews" className="dt-btn-primary">
                <span>{t.nav.googleReviews}</span>
                <ArrowRight size={14} />
              </Link>
              <Link href="/tripadvisor" className="dt-btn-secondary">
                <span>{t.nav.tripadvisor}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="dt-card overflow-hidden sm:col-span-2">
              <div className="aspect-[16/9] bg-black relative">
                <img
                  src={MEDIA.personHoldingGoogle6x6.src}
                  alt="Compact 6x6 cm 3D NFC sticker scale in hand"
                  className="w-full h-full object-cover"
                />
                <div className="dt-tag bg-[#0a0a0a]/90 text-white absolute bottom-3 left-3">
                  60 × 60 MM · {locale === "ro" ? "SCARĂ REALĂ" : locale === "en" ? "ACTUAL SIZE" : "МАСШТАБ В РУКЕ"}
                </div>
              </div>
            </div>
            <div className="dt-card overflow-hidden">
              <img
                src={MEDIA.productComboGrid.src}
                alt="Google and TripAdvisor 3D stickers 6x6"
                className="w-full aspect-video object-cover bg-black"
              />
            </div>
            <div className="dt-card overflow-hidden">
              <img
                src={MEDIA.macroResinWaterproof.src}
                alt="Waterproof 3D epoxy dome"
                className="w-full aspect-video object-cover bg-black"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Orbital 3D Epoxy Layers Core */}
      <OrbitalCoreSection />

      {/* 6. Sticky Rotating 3D Wireframe Sphere + Step Photos */}
      <SphereShowcaseSection />

      {/* 7. Blue-Black Pixel Matrix Hover Cases */}
      <CasesPixelSection />

      {/* 8. Bento Blue Quote Card + Count-Up Metrics */}
      <BentoMetricsSection />

      {/* 9. Transparent Volume Pricing Band (MDL) */}
      <section className="px-4 sm:px-6 py-24 dt-blueprint-grid">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-[680px]">
              <div className="dt-eyebrow mb-3">{t.home.tierEyebrow}</div>
              <h2 className="text-[32px] sm:text-[42px] font-medium leading-[1.16] tracking-[-0.025em] text-white mb-3">
                {t.home.tierTitle}
              </h2>
              <p className="text-[15px] leading-[1.57] text-[#a7a7a7]">
                {t.home.tierSub}
              </p>
            </div>
            <div className="dt-tag border-[#6798ff]/50 text-white py-2 px-3.5 shrink-0">
              <Truck size={14} className="text-[#6798ff]" />
              <span>{t.common.freeDeliveryMd}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
            {PRICE_TIERS_MDL.map((tier, idx) => {
              const label = tier.maxQty
                ? `${tier.minQty}–${tier.maxQty} ${pcsUnit}`
                : `${tier.minQty}+ ${pcsUnit}`;
              const isBest = idx === PRICE_TIERS_MDL.length - 1;
              return (
                <div
                  key={tier.minQty}
                  className={`dt-card p-5 flex flex-col justify-between gap-4 ${
                    isBest ? "border-[#6798ff]" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] text-[#a7a7a7]">
                      {label}
                    </span>
                    <Layers
                      size={14}
                      className={isBest ? "text-[#6798ff]" : "text-[#454545]"}
                    />
                  </div>
                  <div>
                    <div className="text-[28px] font-semibold font-mono text-white tracking-[-0.02em]">
                      {tier.priceMdl}
                    </div>
                    <div className="font-mono text-[11px] text-[#a7a7a7]">
                      {t.common.perPiece}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 dt-card p-6">
            <div className="space-y-1">
              <div className="text-[17px] font-medium text-white">
                {locale === "ro"
                  ? "Gata de pornire astăzi — prețuri en-gros calculate automat în coș"
                  : locale === "en"
                    ? "Mix any stickers — cart updates unit price to 280 / 270 / 250 / 200 MDL automatically"
                    : "Готовы к заказу? Соберите набор Google и TripAdvisor за 30 секунд"}
              </div>
              <div className="text-[13px] text-[#a7a7a7] font-mono">
                {t.common.addressValue} · {t.common.phoneValue}
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  addItem(
                    {
                      skuId: "google-black-square",
                      platform: "google",
                      shape: "square",
                      color: "black",
                      title: {
                        ru: "Google Отзывы 3D · Чёрный квадрат",
                        ro: "Recenzii Google 3D · Pătrat negru",
                        en: "Google Reviews 3D · Black Square",
                      },
                      imageSrc: MEDIA.productGoogleBlackSquare.src,
                    },
                    5,
                    true
                  )
                }
                className="dt-btn-secondary"
              >
                {t.common.addToCart} × 5 (270 {t.common.mdlUnit})
              </button>
              <Link href="/catalog" className="dt-btn-primary">
                <span>{t.home.tierCta}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
