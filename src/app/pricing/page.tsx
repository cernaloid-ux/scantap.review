"use client";

import Image from "next/image";
import { ArrowRight, Check, ShoppingBag } from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";
import { MEDIA } from "@/lib/media";
import {
  calculateCartSummary,
  getTierPriceMdl,
  PRICE_TIERS_MDL,
} from "@/lib/pricing";

export default function PricingPage() {
  const { locale, t } = useI18n();
  const { addItem, summary: cart } = useCart();

  const [quantity, setQuantity] = useState(12);
  const [platform, setPlatform] = useState<"google" | "tripadvisor">("google");

  const summary = useMemo(
    () => calculateCartSummary([{ quantity }], cart.totalQuantity),
    [quantity, cart.totalQuantity],
  );

  const pcsUnit = locale === "ro" ? "buc." : locale === "en" ? "pcs" : "шт.";

  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-10 sm:py-16">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[760px] mb-8">
            <div className="dt-eyebrow mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6798ff]" />
              <span>{t.home.tierEyebrow}</span>
            </div>
            <h1 className="text-[36px] sm:text-[56px] font-medium leading-[1.12] tracking-[-0.03em] text-white mb-4">
              {t.home.tierTitle}
            </h1>
            <p className="text-[16px] leading-[1.6] text-[#a7a7a7]">
              {t.home.tierSub}
              <br />
              {t.footer.colOrderCopy}
            </p>
          </div>

          {/* 5 Wholesale Tiers Table Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-10">
            {PRICE_TIERS_MDL.map((tier) => {
              const label = tier.maxQty
                ? `${tier.minQty}–${tier.maxQty} ${pcsUnit}`
                : `${tier.minQty}+ ${pcsUnit}`;
              const active = summary.unitPriceMdl === tier.priceMdl;
              return (
                <button
                  key={tier.minQty}
                  aria-pressed={active}
                  disabled={
                    tier.maxQty !== null && tier.maxQty <= cart.totalQuantity
                  }
                  type="button"
                  onClick={() =>
                    setQuantity(Math.max(1, tier.minQty - cart.totalQuantity))
                  }
                  className={`dt-card text-left p-4 sm:p-5 transition-colors cursor-pointer last:col-span-2 sm:last:col-span-1 disabled:text-dt-ash ${
                    active
                      ? "border-[#6798ff] bg-[#1e1e1e]"
                      : "hover:border-[#313131]"
                  }`}
                >
                  <div className="font-mono text-[12px] text-[#a7a7a7] mb-3">
                    {label}
                  </div>
                  <div className="text-[32px] font-medium text-white leading-none">
                    {tier.priceMdl}
                  </div>
                  <div className="font-mono text-[12px] text-[#6798ff] mt-2">
                    {t.common.perPiece}
                  </div>
                  <div className="mt-3 border-t border-dt-border pt-3 text-sm text-dt-ash">
                    {t.cart.custom} ·{" "}
                    {getTierPriceMdl(tier.minQty, { platform: "custom" })}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Calculator */}
          <div className="dt-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-6 border-b lg:border-b-0 lg:border-r border-[#1e1e1e]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[22px] font-medium text-white">
                  {locale === "ro"
                    ? "Calculator interactiv de preț"
                    : locale === "en"
                      ? "Interactive Volume Calculator"
                      : "Интерактивный калькулятор тиража"}
                </h2>
                <div className="inline-flex rounded-[8px] border border-[#313131] bg-[#0a0a0a] p-0.5">
                  {(["google", "tripadvisor"] as const).map((plat) => (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => setPlatform(plat)}
                      className={`px-3 py-1 rounded-[4px] font-mono text-[12px] uppercase cursor-pointer ${
                        platform === plat
                          ? "bg-[#1e1e1e] text-white"
                          : "text-[#a7a7a7]"
                      }`}
                    >
                      {plat === "google" ? "Google" : "TripAdvisor"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <span className="font-mono text-[12px] uppercase text-[#a7a7a7]">
                    {t.catalog.quantityLabel}
                  </span>
                  <span className="font-mono text-[28px] font-semibold text-white">
                    {quantity} {pcsUnit}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label={t.catalog.quantityLabel}
                  min={1}
                  max={200}
                  step={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full accent-[#6798ff]"
                />
                <div className="flex flex-wrap gap-1 justify-between font-mono text-[12px] text-[#a7a7a7] mt-2">
                  <span>1 {pcsUnit}</span>

                  <span>200 {pcsUnit}</span>
                </div>
              </div>

              {cart.totalQuantity > 0 && (
                <p>
                  {t.cart.inBasket} {cart.totalQuantity} · {t.cart.qtyTotal}{" "}
                  {cart.totalQuantity + quantity} {pcsUnit}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="rounded-[8px] border border-[#1e1e1e] bg-[#0a0a0a] p-4">
                  <div className="font-mono text-[12px] text-[#a7a7a7]">
                    {t.cart.unitPrice}
                  </div>
                  <div className="text-[20px] font-medium text-[#6798ff] mt-1">
                    {summary.unitPriceMdl} {t.common.mdlUnit}
                  </div>
                </div>
                <div className="rounded-[8px] border border-[#1e1e1e] bg-[#0a0a0a] p-4">
                  <div className="font-mono text-[12px] text-[#a7a7a7]">
                    {t.cart.wholesaleSavings}
                  </div>
                  <div className="text-[20px] font-medium text-white mt-1">
                    {summary.savingsMdl} {t.common.mdlUnit}
                  </div>
                </div>
                <div className="rounded-[8px] border border-[#1e1e1e] bg-[#0a0a0a] p-4">
                  <div className="font-mono text-[12px] text-[#a7a7a7]">
                    {t.catalog.totalLabel}
                  </div>
                  <div className="text-[20px] font-medium text-white mt-1">
                    {summary.totalMdl} {t.common.mdlUnit}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="text-sm text-dt-ash">
                  {platform === "google" ? "Google Maps" : "TripAdvisor"} ·{" "}
                  {t.common.blackColor} · {t.common.square6x6}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    addItem(
                      {
                        skuId:
                          platform === "tripadvisor"
                            ? "tripadvisor-black-square"
                            : "google-black-square",
                        platform,
                        shape: "square",
                        color: "black",
                        title: {
                          ru:
                            platform === "tripadvisor"
                              ? "TripAdvisor 3D · Чёрный квадрат"
                              : "Google Отзывы 3D · Чёрный квадрат",
                          ro:
                            platform === "tripadvisor"
                              ? "TripAdvisor 3D · Pătrat negru"
                              : "Recenzii Google 3D · Pătrat negru",
                          en:
                            platform === "tripadvisor"
                              ? "TripAdvisor 3D · Black Square"
                              : "Google Reviews 3D · Black Square",
                        },
                        imageSrc:
                          platform === "tripadvisor"
                            ? MEDIA.productTripadvisorBlackSquare.src
                            : MEDIA.productGoogleBlackSquare.src,
                      },
                      quantity,
                      true,
                    )
                  }
                  className="dt-btn-primary py-3 px-6"
                >
                  <ShoppingBag size={15} />
                  <span>
                    {t.common.addToCart} ({quantity} {pcsUnit})
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#0a0a0a] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="rounded-[8px] overflow-hidden border border-[#313131] bg-black aspect-video">
                <Image
                  unoptimized
                  width={1000}
                  height={563}
                  src={
                    platform === "google"
                      ? MEDIA.productGoogleBlackSquare.src
                      : MEDIA.productTripadvisorBlackSquare.src
                  }
                  alt={platform === "google" ? "Google Maps" : "TripAdvisor"}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2.5 text-[13px] text-[#a7a7a7]">
                <div className="flex items-center gap-2 text-white">
                  <Check size={14} className="text-[#6798ff]" />
                  <span>{t.common.sizeSpec}</span>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <Check size={14} className="text-[#6798ff]" />
                  <span>{t.common.materialSpec}</span>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <Check size={14} className="text-[#6798ff]" />
                  <span>{t.common.freeDeliveryMd}</span>
                </div>
              </div>

              <Link
                href="/catalog"
                className="dt-btn-secondary w-full justify-center"
              >
                <span>{t.common.goToCatalog}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
