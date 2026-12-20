"use client";

import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { formatUnitPrices } from "@/lib/pricing";
import { useCart } from "@/components/cart/cart-context";
import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";

export default function CartPage() {
  const { items, ready, updateQuantity, removeItem, clearCart, summary } =
    useCart();
  const { locale, t } = useI18n();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [venueName, setVenueName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<{
    orderNumber: string;
    totalMdl: number;
    quantity: string;
  } | null>(null);

  const progressText =
    summary.nextTier.nextTierMinQty === null
      ? t.cart.progressMax.replace(
          "{price}",
          formatUnitPrices(summary.prices, t.cart),
        )
      : t.cart.progressRemaining
          .replace("{count}", String(summary.nextTier.missingQty))
          .replace("{price}", formatUnitPrices(summary.nextPrices, t.cart));

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          phone,
          venueName,
          city,
          address,
          comment,
          website,
          items: items.map((it) => ({
            skuId: it.skuId,
            platform: it.platform,
            shape: it.shape,
            color: it.color,
            title: it.title[locale],
            quantity: it.quantity,
          })),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        orderNumber?: string;
        totalMdl?: number;
        quantity?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(res.status === 429 ? t.cart.retry : t.cart.failed);
        return;
      }

      setOrderSuccess({
        orderNumber: data.orderNumber || "ST-NEW",
        totalMdl: data.totalMdl ?? summary.totalMdl,
        quantity: data.quantity ?? String(summary.totalQuantity),
      });
      clearCart();
    } catch {
      setError(t.cart.call + " " + t.common.phoneValue);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-14 sm:py-20 min-h-[75vh]">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[780px] mb-10">
            <div className="dt-eyebrow mb-4">
              <Truck size={14} className="text-[#6798ff]" />
              <span>{t.cart.pageEyebrow}</span>
            </div>
            <h1 className="text-[36px] sm:text-[50px] font-medium leading-[1.12] tracking-[-0.03em] text-white mb-3">
              {t.cart.pageTitle}
            </h1>
            <p className="text-[16px] text-[#a7a7a7]">{t.cart.pageSub}</p>
          </div>

          {orderSuccess ? (
            <div className="dt-card p-8 sm:p-10 max-w-[680px] space-y-6 border-[#6798ff]">
              <div className="flex items-center gap-3 text-[#6798ff]">
                <CheckCircle2 size={26} />
                <span className="font-mono text-[12px] uppercase tracking-[0.8px]">
                  {t.cart.successOrderNo}: #{orderSuccess.orderNumber}
                </span>
              </div>
              <h2 className="text-[28px] font-medium text-white">
                {t.cart.successTitle}
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#a7a7a7]">
                {t.cart.successSub}
              </p>
              <div className="rounded-[8px] border border-[#1e1e1e] bg-[#0a0a0a] p-4 flex flex-wrap items-center justify-between gap-4 font-mono text-[13px]">
                <span className="text-white">
                  {orderSuccess.quantity}{" "}
                  {locale === "ro" ? "buc." : locale === "en" ? "pcs" : "шт."} ·{" "}
                  {orderSuccess.totalMdl} {t.common.mdlUnit}
                </span>
                <span className="text-[#6798ff]">{t.cart.freeLabel}</span>
              </div>
              <Link href="/" className="dt-btn-primary">
                <span>{t.cart.backHomeBtn}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : !ready ? (
            <p role="status">{t.cart.loading}</p>
          ) : items.length === 0 ? (
            <div className="dt-card p-10 text-center max-w-[620px] mx-auto space-y-4">
              <div className="w-12 h-12 rounded-[8px] border border-[#313131] bg-[#0a0a0a] flex items-center justify-center mx-auto">
                <ShoppingBag size={20} className="text-[#6798ff]" />
              </div>
              <h2 className="text-[22px] font-medium text-white">
                {t.cart.emptyTitle}
              </h2>
              <p className="text-[14px] text-[#a7a7a7]">{t.cart.emptySub}</p>
              <div className="pt-2">
                <Link href="/catalog" className="dt-btn-primary">
                  <span>{t.cart.browseCatalog}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Cart Items + Wholesale Bar */}
              <div className="lg:col-span-6 space-y-4">
                <div className="dt-card p-4 space-y-2">
                  <div className="font-mono text-[12px] text-white">
                    {progressText}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#1e1e1e] overflow-hidden">
                    <div
                      className="h-full bg-[#6798ff] transition-all duration-300"
                      style={{ width: `${summary.nextTier.progressPercent}%` }}
                    />
                  </div>
                </div>

                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="dt-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Image
                        unoptimized
                        width={64}
                        height={64}
                        src={item.imageSrc}
                        alt={item.title[locale]}
                        className="w-18 h-18 rounded-[8px] object-cover border border-[#313131] bg-black shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[15px] font-medium text-white">
                          {item.title[locale]}
                        </div>
                        <div className="font-mono text-[12px] text-[#a7a7a7] mt-1">
                          {item.shape === "round"
                            ? t.common.round6x6
                            : t.common.square6x6}{" "}
                          · {summary.unitPrices[index]} {t.common.perPiece}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="inline-flex items-center rounded-[8px] border border-[#313131] bg-[#0a0a0a]">
                        <button
                          type="button"
                          aria-label={t.cart.decrease}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-[#a7a7a7] hover:text-white cursor-pointer"
                        >
                          <Minus size={13} />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={item.quantity}
                          aria-label={t.catalog.quantityLabel}
                          onChange={(e) =>
                            updateQuantity(item.id, Number(e.target.value) || 1)
                          }
                          className="w-12 bg-transparent text-center font-mono text-[13px] text-white outline-none"
                        />
                        <button
                          type="button"
                          aria-label={t.cart.increase}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-[#a7a7a7] hover:text-white cursor-pointer"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div className="font-mono text-[14px] font-semibold text-white w-24 text-right">
                        {item.quantity * summary.unitPrices[index]}{" "}
                        {t.common.mdlUnit}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 text-[#a7a7a7] hover:text-white cursor-pointer"
                        title={t.cart.removeItem}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Price Breakdown */}
                <div className="dt-card p-5 space-y-2.5 text-[14px]">
                  <div className="flex justify-between gap-3 text-[#a7a7a7]">
                    <span>{t.cart.qtyTotal}</span>
                    <span className="font-mono text-white shrink-0 text-right">
                      {summary.totalQuantity}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-[#a7a7a7]">
                    <span>{t.cart.unitPrice}</span>
                    <span className="text-[#6798ff] text-right text-sm">
                      {formatUnitPrices(summary.prices, t.cart)}{" "}
                      {t.common.perPiece}
                    </span>
                  </div>
                  {summary.savingsMdl > 0 ? (
                    <div className="flex justify-between gap-3 text-[#a7a7a7]">
                      <span>{t.cart.wholesaleSavings}</span>
                      <span className="font-mono text-white shrink-0 text-right">
                        −{summary.savingsMdl} {t.common.mdlUnit}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex justify-between gap-3 text-[#a7a7a7]">
                    <span>{t.cart.delivery}</span>
                    <span className="font-mono text-white shrink-0 text-right">
                      {t.cart.freeLabel}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-[#1e1e1e] flex items-baseline justify-between gap-3">
                    <span className="text-[16px] font-medium text-white">
                      {t.cart.total}
                    </span>
                    <span className="text-[28px] font-semibold font-mono text-white shrink-0 text-right">
                      {summary.totalMdl} {t.common.mdlUnit}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Moldova Delivery Checkout Form */}
              <div className="lg:col-span-6 dt-card p-6 sm:p-8">
                <h2 className="text-[22px] font-medium text-white mb-6">
                  {t.cart.formTitle}
                </h2>

                <form onSubmit={handleCheckout} className="space-y-4">
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="firstNameLabel"
                        className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                      >
                        {t.cart.firstNameLabel} *
                      </label>
                      <input
                        id="firstNameLabel"
                        type="text"
                        required
                        minLength={2}
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="lastNameLabel"
                        className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                      >
                        {t.cart.lastNameLabel} *
                      </label>
                      <input
                        id="lastNameLabel"
                        type="text"
                        required
                        minLength={2}
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="phoneLabel"
                        className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                      >
                        {t.cart.phoneLabel} *
                      </label>
                      <input
                        id="phoneLabel"
                        type="tel"
                        required
                        minLength={6}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+373 6X XXX XXX"
                        className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="venueNameLabel"
                        className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                      >
                        {t.cart.venueNameLabel} *
                      </label>
                      <input
                        id="venueNameLabel"
                        type="text"
                        required
                        minLength={2}
                        value={venueName}
                        onChange={(e) => setVenueName(e.target.value)}
                        placeholder="La Brasserie / Salon"
                        className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="cityLabel"
                        className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                      >
                        {t.cart.cityLabel} *
                      </label>
                      <input
                        id="cityLabel"
                        type="text"
                        required
                        minLength={2}
                        placeholder={locale === "ru" ? "Кишинёв" : "Chișinău"}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="addressLabel"
                        className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                      >
                        {t.cart.addressLabel} *
                      </label>
                      <input
                        id="addressLabel"
                        type="text"
                        required
                        minLength={4}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={
                          locale === "ru"
                            ? "Улица, дом"
                            : locale === "ro"
                              ? "Strada și numărul"
                              : "Street and number"
                        }
                        className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="commentLabel"
                      className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                    >
                      {t.cart.commentLabel}
                    </label>
                    <textarea
                      id="commentLabel"
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="https://g.page/r/..."
                      className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                    />
                  </div>

                  {error ? (
                    <div role="alert" className="dt-error">
                      {error}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="dt-btn-primary w-full py-3.5 text-[15px]"
                  >
                    {submitting ? t.cart.submittingBtn : t.cart.submitOrderBtn}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
