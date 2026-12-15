"use client";

import { Check, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { InlineVisual } from "@/components/site/inline-visual";
import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";
import {
  CATALOG_PRODUCTS,
  type CatalogProduct,
  type SkuColor,
  type SkuPlatform,
  type SkuShape,
} from "@/lib/catalog";
import { MEDIA } from "@/lib/media";
import { calculateCartSummary } from "@/lib/pricing";

export default function CatalogPage() {
  const { locale, t } = useI18n();
  const { addItem } = useCart();

  const [platform, setPlatform] = useState<SkuPlatform>("google");
  const [shape, setShape] = useState<SkuShape>("square");
  const [color, setColor] = useState<SkuColor>("black");
  const [qty, setQty] = useState(5);
  const [filter, setFilter] = useState<"all" | SkuPlatform>("all");

  const configuredPreview = useMemo(() => {
    if (platform === "custom" || color === "custom") {
      return MEDIA.productCustomLogoExample;
    }
    if (platform === "tripadvisor") {
      if (shape === "round") return MEDIA.productTripadvisorBlackRound;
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
    () => calculateCartSummary([{ quantity: qty }]),
    [qty]
  );

  const filteredProducts = useMemo(() => {
    if (filter === "all") return CATALOG_PRODUCTS;
    return CATALOG_PRODUCTS.filter((p) => p.platform === filter);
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
      true
    );
  }

  function handleAddProduct(product: CatalogProduct) {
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
      true
    );
  }

  return (
    <PublicShell>
      {/* Header & Interactive Configurator */}
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-14 sm:py-20">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[780px] mb-10">
            <div className="dt-eyebrow mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6798ff]" />
              <span>{t.catalog.eyebrow}</span>
            </div>
            <h1 className="text-[36px] sm:text-[54px] font-medium leading-[1.12] tracking-[-0.03em] text-white mb-4">
              {t.catalog.title}
              <InlineVisual
                asset={MEDIA.inlineStickerGoogleRound}
                alt="3D round resin sticker"
                className="h-[36px] sm:h-[48px] w-auto"
              />
            </h1>
            <p className="text-[16px] leading-[1.55] text-[#a7a7a7]">
              {t.catalog.subtitle}
            </p>
          </div>

          {/* Interactive Builder Card */}
          <div className="dt-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Live Photo Preview */}
            <div className="lg:col-span-6 p-6 border-b lg:border-b-0 lg:border-r border-[#1e1e1e] bg-[#0a0a0a] flex flex-col justify-between gap-4">
              <div className="relative rounded-[8px] overflow-hidden border border-[#313131] bg-black aspect-video">
                <img
                  src={configuredPreview.src}
                  alt={t.catalog.configTitle}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 dt-tag bg-[#0a0a0a]/90 text-white">
                  {shape === "round" ? "Ø 60 ММ" : "60 × 60 ММ"} · 3D EPOXY
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono text-[11px] text-[#a7a7a7]">
                <div className="rounded-[6px] border border-[#1e1e1e] bg-[#141414] px-3 py-2">
                  <div className="text-[#7c7c7c]">CHIP</div>
                  <div className="text-white mt-0.5">NTAG213 + QR</div>
                </div>
                <div className="rounded-[6px] border border-[#1e1e1e] bg-[#141414] px-3 py-2">
                  <div className="text-[#7c7c7c]">BASE</div>
                  <div className="text-white mt-0.5">3M ADHESIVE</div>
                </div>
                <div className="rounded-[6px] border border-[#1e1e1e] bg-[#141414] px-3 py-2">
                  <div className="text-[#7c7c7c]">SHIPPING</div>
                  <div className="text-[#6798ff] mt-0.5">CHIȘINĂU 0 · NOVA POSTA</div>
                </div>
              </div>
            </div>

            {/* Configurator Controls */}
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h2 className="text-[20px] font-medium text-white">
                    {t.catalog.configTitle}
                  </h2>
                  <p className="text-[13px] text-[#a7a7a7] mt-1">
                    {t.catalog.configSub}
                  </p>
                </div>

                {/* Platform Selector */}
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.7px] text-[#a7a7a7] mb-2">
                    {t.catalog.platformLabel}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "google", label: "Google Maps" },
                        { id: "tripadvisor", label: "TripAdvisor" },
                        { id: "custom", label: t.common.customColor },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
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

                {/* Shape + Color */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.7px] text-[#a7a7a7] mb-2">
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
                    <div className="font-mono text-[11px] uppercase tracking-[0.7px] text-[#a7a7a7] mb-2">
                      {t.catalog.colorLabel}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: "black", label: t.common.blackColor, swatch: "#000000" },
                          { id: "white", label: t.common.whiteColor, swatch: "#FFFFFF" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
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
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.7px] text-[#a7a7a7]">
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
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="w-9 h-9 flex items-center justify-center text-[#a7a7a7] hover:text-white cursor-pointer"
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        value={qty}
                        onChange={(e) =>
                          setQty(
                            Math.max(1, Math.min(500, Number(e.target.value) || 1))
                          )
                        }
                        className="w-14 bg-transparent text-center font-mono text-[14px] text-white outline-none"
                      />
                      <button
                        type="button"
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
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[12px] font-mono text-[#a7a7a7]">
                      {t.catalog.pricePerPieceLabel}: {calc.unitPriceMdl}{" "}
                      {t.common.mdlUnit} · {t.common.freeDeliveryShort}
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
                    className="dt-btn-primary flex-1 py-3"
                  >
                    <ShoppingBag size={15} />
                    <span>
                      {t.catalog.addConfiguredBtn} ({qty} {pcsUnit})
                    </span>
                  </button>
                  <Link href="/cart" className="dt-btn-secondary py-3">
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
              const baseCardPrice = 300 * bundleQty;
              const wholesaleBundleTotal =
                calculateCartSummary([{ quantity: bundleQty }]).totalMdl;
              const bundleSubLabel =
                locale === "ro"
                  ? `${bundleQty}×300 lei · în coș ${wholesaleBundleTotal}`
                  : locale === "en"
                    ? `${bundleQty}×300 MDL · tier ${wholesaleBundleTotal}`
                    : `${bundleQty}×300 лей · опт ${wholesaleBundleTotal}`;

              return (
                <div
                  key={product.id}
                  className="dt-card overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video bg-black border-b border-[#1e1e1e]">
                      <img
                        src={product.media.src}
                        alt={product.title[locale]}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 dt-tag bg-[#0a0a0a]/90 text-white">
                        {product.badge[locale]}
                      </span>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="font-mono text-[11px] text-[#6798ff]">
                        {product.dimensionsLabel}
                      </div>
                      <h3 className="text-[16px] font-medium text-white leading-[1.3]">
                        {product.title[locale]}
                      </h3>
                      <p className="text-[13px] leading-[1.5] text-[#a7a7a7]">
                        {product.subtitle[locale]}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-3 border-t border-[#1e1e1e] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-[14px] font-semibold text-white">
                        {baseCardPrice} {t.common.mdlUnit}
                      </div>
                      <div className="font-mono text-[10px] leading-snug text-[#a7a7a7]">
                        {isBundle ? bundleSubLabel : t.common.fromPrice}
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

          <div className="mt-10 dt-card p-5 flex flex-wrap items-center justify-between gap-4 font-mono text-[12px] text-[#a7a7a7]">
            <span className="inline-flex items-center gap-2 text-white">
              <Truck size={15} className="text-[#6798ff]" />
              <span>{t.common.freeDeliveryMd}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Check size={14} className="text-[#6798ff]" />
              <span>300 → 280 → 270 → 250 → 200 {t.common.mdlUnit}</span>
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
