"use client";

import Image from "next/image";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import Link from "next/link";
import { Drawer } from "./drawer";
import { formatUnitPrices } from "@/lib/pricing";
import { useCart } from "@/components/cart/cart-context";
import { useI18n } from "@/i18n/provider";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    summary,
  } = useCart();
  const { locale, t } = useI18n();

  if (!isDrawerOpen) return null;

  const progressText =
    summary.nextTier.nextTierMinQty === null
      ? t.cart.progressMax.replace(
          "{price}",
          formatUnitPrices(summary.prices, t.cart),
        )
      : t.cart.progressRemaining
          .replace("{count}", String(summary.nextTier.missingQty))
          .replace("{price}", formatUnitPrices(summary.nextPrices, t.cart));

  return (
    <Drawer close={closeDrawer} label={t.cart.drawerTitle}>
      <aside className="w-full max-w-[440px] bg-[#0a0a0a] border-l border-[#1e1e1e] flex flex-col h-full">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#1e1e1e] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={18} className="text-[#6798ff]" />
            <h2 className="text-[17px] font-semibold text-white">
              {t.cart.drawerTitle}
            </h2>
            {summary.totalQuantity > 0 ? (
              <span className="font-mono text-[12px] rounded-[4px] bg-[#141414] border border-[#313131] px-2 py-0.5 text-[#a7a7a7]">
                {summary.totalQuantity}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label={t.cart.close}
            className="w-8 h-8 rounded-[8px] border border-[#313131] bg-[#141414] flex items-center justify-center text-[#a7a7a7] hover:text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Wholesale Tier Progress Bar */}
        {summary.totalQuantity > 0 ? (
          <div className="px-5 py-3 bg-[#141414] border-b border-[#1e1e1e] space-y-2">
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
        ) : null}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-12 h-12 rounded-[8px] border border-[#313131] bg-[#141414] flex items-center justify-center mb-4">
                <ShoppingBag size={20} className="text-[#6798ff]" />
              </div>
              <div className="text-[16px] font-medium text-white mb-2">
                {t.cart.emptyTitle}
              </div>
              <p className="text-[13px] text-[#a7a7a7] mb-6 max-w-[300px]">
                {t.cart.emptySub}
              </p>
              <Link
                href="/catalog"
                onClick={closeDrawer}
                className="dt-btn-primary"
              >
                {t.cart.browseCatalog}
              </Link>
            </div>
          ) : (
            items.map((item, index) => (
              <div
                key={item.id}
                className="dt-card p-3 flex items-center gap-3.5"
              >
                <Image
                  unoptimized
                  width={64}
                  height={64}
                  src={item.imageSrc}
                  alt={item.title[locale]}
                  className="w-16 h-16 rounded-[8px] object-cover border border-[#313131] shrink-0 bg-black"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium text-white">
                    {item.title[locale]}
                  </div>
                  <div className="font-mono text-[12px] text-[#a7a7a7] mt-0.5">
                    {item.shape === "round"
                      ? t.common.round6x6
                      : t.common.square6x6}{" "}
                    · {summary.unitPrices[index]} {t.common.perPiece}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-2.5">
                    <div className="inline-flex items-center rounded-[8px] border border-[#313131] bg-[#0a0a0a]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        className="w-9 h-9 flex items-center justify-center text-[#a7a7a7] hover:text-white cursor-pointer"
                        aria-label={t.cart.decrease}
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-9 text-center font-mono text-[12px] text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="w-9 h-9 flex items-center justify-center text-[#a7a7a7] hover:text-white cursor-pointer"
                        aria-label={t.cart.increase}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-[#a7a7a7] hover:text-white p-1 cursor-pointer"
                      title={t.cart.removeItem}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 ? (
          <div className="p-4 border-t border-[#1e1e1e] bg-[#141414] space-y-3">
            <div className="space-y-1.5 text-[13px]">
              <div className="flex justify-between gap-3 text-[#a7a7a7]">
                <span>{t.cart.qtyTotal}</span>
                <span className="font-mono text-white shrink-0 text-right">
                  {summary.totalQuantity}
                </span>
              </div>
              <div className="flex justify-between gap-3 text-[#a7a7a7]">
                <span>{t.cart.unitPrice}</span>
                <span className="text-[#6798ff] text-right text-sm">
                  {formatUnitPrices(summary.prices, t.cart)} {t.common.perPiece}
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
                <span className="inline-flex items-center gap-1.5">
                  <Truck size={13} className="text-[#6798ff] shrink-0" />
                  <span>{t.cart.delivery}</span>
                </span>
                <span className="font-mono text-white shrink-0 text-right">
                  {t.cart.freeLabel}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1e1e1e] flex items-baseline justify-between">
              <span className="text-[14px] font-medium text-white">
                {t.cart.total}
              </span>
              <span className="text-[22px] font-semibold tracking-[-0.02em] text-white font-mono">
                {summary.totalMdl} {t.common.mdlUnit}
              </span>
            </div>

            <Link
              href="/cart"
              onClick={closeDrawer}
              className="dt-btn-primary w-full py-3"
            >
              <span>{t.cart.checkoutBtn}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : null}
      </aside>
    </Drawer>
  );
}
