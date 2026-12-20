"use client";

import Image from "next/image";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-context";
import { useI18n } from "@/i18n/provider";
import { CATALOG_PRODUCTS } from "@/lib/catalog";
import { calculateCartSummary } from "@/lib/pricing";
import { PublicShell } from "./public-shell";

export function PlatformPage({
  platform,
}: {
  platform: "google" | "tripadvisor";
}) {
  const { t, locale } = useI18n();
  const { addItem, summary } = useCart();
  const google = platform === "google";
  const name = google ? "Google Maps" : "TripAdvisor";
  const models = CATALOG_PRODUCTS.filter(
    (p) => p.platform === platform && !p.bundleQty,
  );
  const quote = calculateCartSummary(
    [{ quantity: 5, platform }],
    summary.totalQuantity,
  );
  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-dt-elevated">
        <div className="dt-wrap py-12 sm:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="dt-eyebrow">{t.home.eyebrow}</div>
            <h1 className="text-[40px] sm:text-[56px] leading-[1.14] tracking-[-0.03em] font-medium">
              {t.home.headline} · {name}
            </h1>
            <p className="text-dt-ash">
              {t.home.tapBody} {t.home.linkBody}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/catalog" className="dt-btn-primary">
                {t.common.goToCatalog}
                <ArrowRight size={16} />
              </Link>
              <Link
                href={google ? "/pricing" : "/cases"}
                className="dt-btn-secondary"
              >
                {google ? t.home.secondaryCta : t.nav.cases}
              </Link>
            </div>
          </div>
          <Image
            unoptimized
            src={models[0].media.src}
            width={models[0].media.width}
            height={models[0].media.height}
            alt={models[0].title[locale]}
            className="dt-card w-full"
          />
        </div>
      </section>
      <section className="dt-wrap py-12 sm:py-20">
        <h2 className="dt-heading mb-4">{t.catalog.skuSectionTitle}</h2>
        <p className="text-dt-ash mb-8">{t.home.tierSub}</p>
        <div
          className={`grid gap-6 ${
            models.length >= 4 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"
          }`}
        >
          {models.map((item) => (
            <article
              key={item.id}
              className="dt-card overflow-hidden flex flex-col"
            >
              <Image
                unoptimized
                width={item.media.width}
                height={item.media.height}
                src={item.media.src}
                alt=""
                className="aspect-video w-full object-cover"
              />
              <h3 className="p-6 grow font-medium">{item.title[locale]}</h3>
              <div className="flex flex-wrap justify-between items-center p-6 pt-0 gap-3">
                <span className="text-sm">
                  5 × {quote.unitPriceMdl} = {quote.totalMdl} {t.common.mdlUnit}
                </span>
                <button
                  className="dt-btn-primary"
                  onClick={() =>
                    addItem(
                      {
                        skuId: item.id,
                        title: item.title,
                        platform,
                        color: item.color,
                        shape: item.shape,
                        imageSrc: item.media.src,
                      },
                      5,
                    )
                  }
                >
                  <ShoppingBag size={16} />
                  {t.common.addToCart} (+5)
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
