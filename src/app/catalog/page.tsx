"use client";

import Image from "next/image";
import { Check, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-context";

import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";
import {
  CATALOG_PRODUCTS,
  MIX_SKU,
  type CatalogProduct,
  type SkuColor,
  type SkuPlatform,
  type SkuShape,
} from "@/lib/catalog";
import { MEDIA } from "@/lib/media";
import {
  calculateCartSummary,
  CUSTOM_FEE_MDL,
  isCustomized,
  PRICE_TIERS_MDL,
} from "@/lib/pricing";

export default function CatalogPage() {
  const { locale, t } = useI18n();
  const { addItem, summary: cart } = useCart();
  const feeLabel = {
    ru: `кастомизация +${CUSTOM_FEE_MDL} лей/шт.`,
    ro: `personalizare +${CUSTOM_FEE_MDL} lei/buc.`,
    en: `customization +${CUSTOM_FEE_MDL} MDL/pc`,
  }[locale];

  const [selectedPlatform, setPlatform] = useState<"google" | "tripadvisor">(
    "google",
  );
  const [custom, setCustom] = useState(false);
  const platform = custom ? "custom" : selectedPlatform;
  const [shape, setShape] = useState<SkuShape>("square");
  const [color, setColor] = useState<SkuColor>("black");
  const [qty, setQty] = useState(1);
  const [filter, setFilter] = useState<"all" | SkuPlatform>("all");

  const configuredPreview = useMemo(() => {
    if (platform === "custom" || color === "custom") {
      return MEDIA.productCustomLogoExample;
    }
    if (platform === "tripadvisor") {
      if (shape === "round") {
        return color === "white"
          ? MEDIA.productTripadvisorWhiteRound
          : MEDIA.productTripadvisorBlackRound;
      }
      return color === "white"
        ? MEDIA.productTripadvisorWhiteSquare
        : MEDIA.productTripadvisorBlackSquare;
    }
    if (shape === "round") {
      return color === "white"
        ? MEDIA.sceneBeautySalon
        : MEDIA.sceneRetailCheckout;
    }
    return color === "white"
      ? MEDIA.productGoogleWhiteSquare
      : MEDIA.productGoogleBlackSquare;
  }, [platform, shape, color]);

  const calc = useMemo(
    () =>
      calculateCartSummary(
        [{ quantity: qty, platform, color }],
        cart.totalQuantity,
      ),
    [qty, platform, color, cart.totalQuantity],
  );

  const filteredProducts = useMemo(() => {
    if (filter === "all") return CATALOG_PRODUCTS;
    return CATALOG_PRODUCTS.filter(
      (p) =>
        p.platform === filter || (p.platform === "mix" && filter !== "custom"),
    );
  }, [filter]);

  const pcsUnit = locale === "ro" ? "buc." : locale === "en" ? "pcs" : "шт.";

  function handleAddConfigured() {
    const titleRu =
      platform === "custom"
        ? "Кастомный 3D-стикер с логотипом"
        : `${platform === "google" ? "Google Отзывы" : "TripAdvisor"} 3D · ${
            color === "white" ? "Белый" : "Чёрный"
          } ${shape === "round" ? "круг Ø6 см" : "квадрат 6×6 см"}`;
    const titleRo =
      platform === "custom"
        ? "Autocolant 3D personalizat cu logo"
        : `${platform === "google" ? "Recenzii Google" : "TripAdvisor"} 3D · ${
            color === "white" ? "Alb" : "Negru"
          } ${shape === "round" ? "cerc Ø6 cm" : "pătrat 6×6 cm"}`;
    const titleEn =
      platform === "custom"
        ? "Custom 3D Brand Sticker"
        : `${platform === "google" ? "Google Reviews" : "TripAdvisor"} 3D · ${
            color === "white" ? "White" : "Black"
          } ${shape === "round" ? "Round Ø6 cm" : "Square 6×6 cm"}`;

    addItem(
      {
        skuId: `cfg-${platform}-${shape}-${color}`,
        platform,
        shape,
        color,
        title: { ru: titleRu, ro: titleRo, en: titleEn },
        imageSrc: configuredPreview.src,
      },
      qty,
      true,
    );
  }

  function handleAddProduct(product: CatalogProduct) {
    if (product.platform === "mix") {
      addItem({ skuId: MIX_SKU, platform: "mix" }, product.bundleQty);
      return;
    }
    addItem(
      {
        skuId: product.id,
        platform: product.platform,
        shape: product.shape,
        color: product.color,
        title: product.title,
        imageSrc: product.media.src,
      },
      product.bundleQty ?? 1,
      true,
    );
  }

  return (
    <PublicShell>
      {/* Header & Interactive Configurator */}
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-8 sm:py-12">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[780px] mb-6">
            <div className="dt-eyebrow mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6798ff]" />
              <span>{t.catalog.eyebrow}</span>
            </div>
            <h1 className="text-[36px] sm:text-[56px] font-medium leading-[1.12] tracking-[-0.03em] text-white mb-4">
              {t.catalog.title}
            </h1>
            <p className="text-[16px] leading-[1.55] text-[#a7a7a7]">
              {t.catalog.subtitle}
            </p>
          </div>

          {/* Interactive Builder Card */}
          <div className="dt-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Live Photo Preview */}
            <div className="lg:col-span-6 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#1e1e1e] bg-[#0a0a0a] flex flex-col gap-4">
              <div className="relative rounded-[8px] overflow-hidden border border-[#313131] bg-black aspect-video">
                <Image
                  unoptimized
                  width={configuredPreview.width}
                  height={configuredPreview.height}
                  src={configuredPreview.src}
                  alt={t.catalog.configTitle}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="dt-tag">
                  {shape === "round" ? t.common.round6x6 : t.common.square6x6}
                </span>
                <span className="dt-tag">{t.common.chipSpec}</span>
              </div>
              <p className="text-sm text-dt-ash">{t.common.materialSpec}</p>
            </div>
            {/* Configurator Controls */}
            <div className="lg:col-span-6 p-4 sm:p-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h2 className="text-[20px] font-medium text-white">
                    {t.catalog.configTitle}
                  </h2>
                  <p className="text-[13px] text-[#a7a7a7] mt-1">
                    {t.catalog.configSub}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    aria-pressed={custom}
                    className="dt-btn-secondary aria-pressed:border-indigo-soft"
                    onClick={() => setCustom(!custom)}
                  >
                    {custom && <Check size={16} />}
                    {t.common.customColor}
                  </button>
                  <span className="text-sm text-indigo-soft">{feeLabel}</span>
                </div>
                {!custom && (
                  <>
                    <div>
                      <div className="font-mono text-[12px] uppercase tracking-[0.7px] text-[#a7a7a7] mb-2">
                        {t.catalog.platformLabel}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { id: "google", label: "Google Maps" },
                            { id: "tripadvisor", label: "TripAdvisor" },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={platform === opt.id}
                            onClick={() => setPlatform(opt.id)}
                            className={`px-3 py-2.5 rounded-[8px] border text-[13px] font-medium cursor-pointer transition-colors ${
                              platform === opt.id
                                ? "border-[#6798ff] bg-[#1e1e1e] text-white"
                                : "border-[#313131] bg-[#0a0a0a] text-[#a7a7a7] hover:text-white"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="font-mono text-[12px] uppercase tracking-[0.7px] text-[#a7a7a7] mb-2">
                      {t.catalog.shapeLabel}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: "square", label: t.common.square6x6 },
                          { id: "round", label: t.common.round6x6 },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={shape === opt.id}
                          onClick={() => setShape(opt.id)}
                          className={`px-3 py-2 rounded-[8px] border text-[12px] font-medium cursor-pointer ${
                            shape === opt.id
                              ? "border-[#6798ff] bg-[#1e1e1e] text-white"
                              : "border-[#313131] bg-[#0a0a0a] text-[#a7a7a7]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-mono text-[12px] uppercase tracking-[0.7px] text-[#a7a7a7] mb-2">
                      {t.catalog.colorLabel}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          {
                            id: "black",
                            label: t.common.blackColor,
                            swatch: "#000000",
                          },
                          {
                            id: "white",
                            label: t.common.whiteColor,
                            swatch: "#FFFFFF",
                          },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={color === opt.id}
                          onClick={() => setColor(opt.id)}
                          className={`flex items-center justify-center gap-2 px-3 py-2 rounded-[8px] border text-[12px] font-medium cursor-pointer ${
                            color === opt.id
                              ? "border-[#6798ff] bg-[#1e1e1e] text-white"
                              : "border-[#313131] bg-[#0a0a0a] text-[#a7a7a7]"
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-[#454545]"
                            style={{ backgroundColor: opt.swatch }}
                          />
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Quantity Quick Presets + Stepper */}
                <div>
                  <div className="flex flex-wrap gap-2 items-center justify-between mb-2">
                    <span className="font-mono text-[12px] uppercase tracking-[0.7px] text-[#a7a7a7]">
                      {t.catalog.quantityLabel}
                    </span>
                    <span className="font-mono text-[12px] text-[#6798ff]">
                      {calc.unitPriceMdl} {t.common.perPiece}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center rounded-[8px] border border-[#313131] bg-[#0a0a0a]">
                      <button
                        type="button"
                        aria-label={t.cart.decrease}
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="w-9 h-9 flex items-center justify-center text-[#a7a7a7] hover:text-white cursor-pointer"
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="number"
                        aria-label={t.catalog.quantityLabel}
                        min={1}
                        max={500}
                        value={qty}
                        onChange={(e) =>
                          setQty(
                            Math.max(
                              1,
                              Math.min(
                                500,
                                Math.floor(Number(e.target.value)) || 1,
                              ),
                            ),
                          )
                        }
                        className="w-14 bg-transparent text-center font-mono text-[14px] text-white outline-none"
                      />
                      <button
                        type="button"
                        aria-label={t.cart.increase}
                        onClick={() => setQty((q) => Math.min(500, q + 1))}
                        className="w-9 h-9 flex items-center justify-center text-[#a7a7a7] hover:text-white cursor-pointer"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    {[1, 3, 5, 10, 25, 50].map((presetQty) => (
                      <button
                        key={presetQty}
                        type="button"
                        onClick={() => setQty(presetQty)}
                        className={`px-3 py-2 rounded-[8px] border font-mono text-[12px] cursor-pointer ${
                          qty === presetQty
                            ? "border-[#6798ff] bg-[#1e1e1e] text-white"
                            : "border-[#313131] bg-[#0a0a0a] text-[#a7a7a7]"
                        }`}
                      >
                        {presetQty} {pcsUnit}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Totals + CTA */}
              <div className="pt-4 border-t border-[#1e1e1e] space-y-4">
                {cart.totalQuantity > 0 && (
                  <p className="text-sm text-dt-ash">
                    {t.cart.inBasket} {cart.totalQuantity} · {t.cart.qtyTotal}{" "}
                    {cart.totalQuantity + qty} {pcsUnit}
                  </p>
                )}
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[12px] font-mono text-[#a7a7a7]">
                      {t.catalog.pricePerPieceLabel}: {calc.unitPriceMdl}{" "}
                      {t.common.mdlUnit}
                    </div>
                    <div className="text-[28px] font-semibold font-mono text-white">
                      {calc.totalMdl} {t.common.mdlUnit}
                    </div>
                  </div>

                  {calc.savingsMdl > 0 ? (
                    <span className="dt-tag border-[#6798ff]/50 text-[#6798ff]">
                      −{calc.savingsMdl} {t.common.mdlUnit}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleAddConfigured}
                    className="dt-btn-primary w-full sm:flex-1 py-3"
                  >
                    <ShoppingBag size={15} />
                    <span>
                      {t.catalog.addConfiguredBtn} ({qty} {pcsUnit})
                    </span>
                  </button>
                  <Link
                    href="/cart"
                    className="dt-btn-secondary w-full sm:w-auto py-3"
                  >
                    {t.common.openCart}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ready-Made SKU Grid */}
      <section className="px-4 sm:px-6 py-20 bg-[#0a0a0a]">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h2 className="text-[28px] sm:text-[34px] font-medium tracking-[-0.02em] text-white">
              {t.catalog.skuSectionTitle}
            </h2>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: t.catalog.filterAll },
                  { id: "google", label: t.catalog.filterGoogle },
                  { id: "tripadvisor", label: t.catalog.filterTripadvisor },
                  { id: "custom", label: t.catalog.filterCustom },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-[8px] border text-[13px] font-medium cursor-pointer transition-colors ${
                    filter === tab.id
                      ? "border-[#6798ff] bg-[#141414] text-white"
                      : "border-[#1e1e1e] bg-[#0a0a0a] text-[#a7a7a7] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const bundleQty = product.bundleQty ?? 1;
              const isBundle = bundleQty > 1;
              const quote = calculateCartSummary(
                [{ ...product, quantity: bundleQty }],
                cart.totalQuantity,
              );
              const bundleSubLabel = `${bundleQty} × ${quote.unitPriceMdl} ${t.common.mdlUnit}`;

              return (
                <div
                  key={product.id}
                  className="dt-card overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video bg-black border-b border-[#1e1e1e]">
                      <Image
                        unoptimized
                        width={product.media.width}
                        height={product.media.height}
                        src={product.media.src}
                        alt={product.title[locale]}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 dt-tag bg-[#0a0a0a]/90 text-white">
                        {product.badge[locale]}
                      </span>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="font-mono text-[12px] text-[#6798ff]">
                        {product.shape === "round"
                          ? t.common.round6x6
                          : t.common.square6x6}
                      </div>
                      <h3 className="text-[16px] font-medium text-white leading-[1.3]">
                        {product.title[locale]}
                      </h3>
                      <p className="text-[13px] leading-[1.5] text-[#a7a7a7]">
                        {product.subtitle[locale]}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-3 border-t border-[#1e1e1e] flex items-center justify-between flex-wrap gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-[14px] font-semibold text-white">
                        {quote.totalMdl} {t.common.mdlUnit}
                      </div>
                      <div className="font-mono text-[12px] leading-snug text-[#a7a7a7]">
                        {isBundle
                          ? bundleSubLabel
                          : isCustomized(product)
                            ? feeLabel
                            : t.common.perPiece}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddProduct(product)}
                      className="dt-btn-primary text-[12px] py-2 px-2.5 shrink-0 whitespace-nowrap"
                    >
                      <Plus size={13} />
                      <span>
                        {t.common.addToCart}
                        {isBundle ? ` (${bundleQty})` : ""}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 dt-card p-5 flex flex-wrap items-center gap-4 font-mono text-[12px] text-[#a7a7a7]">
            <span className="inline-flex items-center gap-2 text-white">
              <Truck size={15} className="text-[#6798ff]" />
              <span>{t.common.freeDeliveryMd}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Check size={14} className="text-[#6798ff]" />
              <span>
                {PRICE_TIERS_MDL.map((tier) => tier.priceMdl).join(" → ")}{" "}
                {t.common.mdlUnit}
              </span>
            </span>
            <Link href="/pricing" className="text-[#6798ff] hover:text-white">
              {t.home.secondaryCta} →
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
