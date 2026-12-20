"use client";

import {
  ChevronDown,
  ChevronRight,
  Menu,
  Phone,
  ShoppingBag,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Drawer } from "./drawer";
import React, { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { useCart } from "@/components/cart/cart-context";
import { useI18n } from "@/i18n/provider";
import { SUPPORTED_LOCALES, type Locale } from "@/i18n/types";

export function SiteHeader() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();
  const { summary, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [platformsOpen, setPlatformsOpen] = useState(false);

  const primaryLinks = [
    { href: "/catalog", label: t.nav.catalog },
    { href: "/how-it-works", label: t.nav.howItWorks },
    { href: "/pricing", label: t.nav.pricing },
    { href: "/industries", label: t.nav.industries },
    { href: "/cases", label: t.nav.cases },
    { href: "/blog", label: t.nav.blog },
    { href: "/contacts", label: t.nav.contacts },
  ];

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const reset = () => {
      setMobileOpen(false);
      setPlatformsOpen(false);
    };
    desktop.addEventListener("change", reset);
    return () => desktop.removeEventListener("change", reset);
  }, []);

  return (
    <>
      <div className="sticky top-0 z-40">
        {/* Main Nav Bar */}
        <header className="bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#1e1e1e]">
          <div className="max-w-[1248px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
            {/* Brand Logo — vertically aligned on the exact same h-9 axis as nav pills */}
            <Link
              href="/"
              className="inline-flex items-center h-9 shrink-0 hover:opacity-90 transition-opacity"
              onClick={() => setMobileOpen(false)}
            >
              <span className="inline-flex items-center sm:hidden">
                <BrandLogo variant="dark" size="sm" />
              </span>
              <span className="hidden sm:inline-flex items-center">
                <BrandLogo variant="dark" size="md" />
              </span>
            </Link>

            {/* Desktop Navigation Pills */}
            <nav
              aria-label={t.cart.menu}
              className="hidden xl:flex items-center gap-0.5 xl:gap-1 min-w-0"
            >
              <Link
                href="/catalog"
                className={`dt-nav-pill ${
                  isActive("/catalog") ? "bg-[#141414] text-[#6798ff]" : ""
                }`}
              >
                {t.nav.catalog}
              </Link>

              {/* Platforms Dropdown */}
              <div
                className="relative"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget))
                    setPlatformsOpen(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setPlatformsOpen(false);
                    e.currentTarget.querySelector("button")?.focus();
                  }
                }}
              >
                <button
                  type="button"
                  aria-expanded={platformsOpen}
                  onClick={() => setPlatformsOpen((v) => !v)}
                  className={`dt-nav-pill cursor-pointer ${
                    isActive("/google-reviews") || isActive("/tripadvisor")
                      ? "bg-[#141414] text-[#6798ff]"
                      : ""
                  }`}
                >
                  <span>{t.nav.platforms}</span>
                  <ChevronDown size={13} className="text-[#a7a7a7]" />
                </button>

                {platformsOpen ? (
                  <div className="absolute top-full left-0 pt-2 w-60 z-50">
                    <div className="dt-card-elevated p-2 space-y-1">
                      <Link
                        href="/google-reviews"
                        onClick={() => setPlatformsOpen(false)}
                        className="block rounded-[8px] px-3 py-2 text-[13px] font-medium text-white hover:bg-[#141414] transition-colors"
                      >
                        <div>{t.nav.googleReviews}</div>
                        <div className="font-mono text-[12px] text-[#a7a7a7]">
                          {t.common.square6x6} · {t.common.round6x6}
                        </div>
                      </Link>
                      <Link
                        href="/tripadvisor"
                        onClick={() => setPlatformsOpen(false)}
                        className="block rounded-[8px] px-3 py-2 text-[13px] font-medium text-white hover:bg-[#141414] transition-colors"
                      >
                        <div>{t.nav.tripadvisor}</div>
                        <div className="font-mono text-[12px] text-[#a7a7a7]">
                          {t.common.square6x6} · {t.common.round6x6}
                        </div>
                      </Link>
                    </div>
                  </div>
                ) : null}
              </div>

              {primaryLinks.slice(1).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`dt-nav-pill ${
                    isActive(item.href) ? "bg-[#141414] text-[#6798ff]" : ""
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Right Controls: Language + Cart + Order */}
            <div className="flex items-center gap-2 shrink-0 h-9">
              {/* Language Switcher */}
              <div
                className="hidden sm:inline-flex items-center h-9 rounded-[8px] border border-[#313131] bg-[#141414] p-0.5"
                role="group"
                aria-label="RU / RO / EN"
              >
                {SUPPORTED_LOCALES.map((code: Locale) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={locale === code}
                    onClick={() => setLocale(code)}
                    className={`px-2 py-1 rounded-[4px] font-mono text-[12px] uppercase cursor-pointer transition-colors ${
                      locale === code
                        ? "bg-white text-[#0a0a0a] font-semibold"
                        : "text-[#a7a7a7] hover:text-white"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={openDrawer}
                className="relative inline-flex items-center h-9 gap-2 rounded-[8px] border border-[#313131] bg-[#141414] hover:border-[#6798ff] px-3 text-[13px] font-medium text-white transition-colors cursor-pointer"
                aria-label={t.nav.cart}
              >
                <ShoppingBag size={15} className="text-[#6798ff]" />
                <span className="hidden xl:inline">{t.nav.cart}</span>
                <span className="font-mono text-[12px] rounded-[4px] bg-[#1e1e1e] border border-[#313131] px-1.5 py-0.5 text-white">
                  {summary.totalQuantity}
                </span>
              </button>

              <Link
                href="/catalog"
                className="hidden sm:inline-flex items-center justify-center h-9 rounded-[8px] bg-white hover:bg-[#e5e5e5] text-[#0a0a0a] text-[13px] font-semibold px-3.5 whitespace-nowrap transition-colors"
              >
                {t.nav.orderNow}
              </Link>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-[#313131] bg-[#141414] hover:border-[#6798ff] text-white cursor-pointer transition-colors"
                aria-label={mobileOpen ? t.cart.close : t.cart.menu}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Full-Screen Dimmed Drawer Navigation */}
      {mobileOpen ? (
        <Drawer label={t.cart.menu} close={() => setMobileOpen(false)}>
          <nav className="w-[86vw] max-w-[360px] h-full bg-[#0a0a0a] border-l border-[#1e1e1e] flex flex-col">
            {/* Drawer Header */}
            <div className="px-5 h-16 border-b border-[#1e1e1e] flex items-center justify-between gap-3 shrink-0">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center h-9"
              >
                <BrandLogo variant="dark" size="sm" />
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-9 h-9 rounded-[8px] border border-[#313131] bg-[#141414] flex items-center justify-center text-[#a7a7a7] hover:text-white cursor-pointer"
                aria-label={t.cart.close}
              >
                <X size={17} />
              </button>
            </div>

            {/* Language + Quick Contact Bar */}
            <div className="px-5 py-3 bg-[#141414]/80 border-b border-[#1e1e1e] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="inline-flex items-center rounded-[8px] border border-[#313131] bg-[#0a0a0a] p-0.5">
                {SUPPORTED_LOCALES.map((code: Locale) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={locale === code}
                    onClick={() => setLocale(code)}
                    className={`px-2.5 py-1 rounded-[4px] font-mono text-[12px] uppercase cursor-pointer transition-colors ${
                      locale === code
                        ? "bg-white text-[#0a0a0a] font-semibold"
                        : "text-[#a7a7a7] hover:text-white"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <a
                href="tel:+37376720214"
                className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#6798ff] hover:text-white transition-colors"
              >
                <Phone size={12} />
                <span>+373 76 720 214</span>
              </a>
            </div>

            {/* Clean Scrollable Navigation List */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Primary Navigation */}
              <div className="space-y-1">
                <div className="font-mono text-[12px] uppercase tracking-[0.7px] text-[#a7a7a7] px-2 pb-1">
                  {t.footer.colPlatform}
                </div>
                {[
                  { href: "/catalog", label: t.nav.catalog },
                  { href: "/google-reviews", label: t.nav.googleReviews },
                  { href: "/tripadvisor", label: t.nav.tripadvisor },
                  { href: "/how-it-works", label: t.nav.howItWorks },
                  { href: "/pricing", label: t.nav.pricing },
                ].map((link) => {
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-3 py-3 rounded-[8px] border text-[15px] font-medium transition-colors ${
                        active
                          ? "border-[#6798ff]/60 bg-[#141414] text-white"
                          : "border-transparent hover:border-[#1e1e1e] hover:bg-[#141414]/60 text-[#d4d4d4]"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronRight
                        size={15}
                        className={active ? "text-[#6798ff]" : "text-[#a7a7a7]"}
                      />
                    </Link>
                  );
                })}
              </div>

              {/* Company & Resources */}
              <div className="space-y-1 pt-3 border-t border-[#1e1e1e]">
                <div className="font-mono text-[12px] uppercase tracking-[0.7px] text-[#a7a7a7] px-2 pb-1">
                  {t.footer.colResources}
                </div>
                {[
                  { href: "/industries", label: t.nav.industries },
                  { href: "/cases", label: t.nav.cases },
                  { href: "/blog", label: t.nav.blog },
                  { href: "/faq", label: t.nav.faq },
                  { href: "/contacts", label: t.nav.contacts },
                ].map((link) => {
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-[8px] border text-[14px] font-medium transition-colors ${
                        active
                          ? "border-[#6798ff]/60 bg-[#141414] text-white"
                          : "border-transparent hover:border-[#1e1e1e] hover:bg-[#141414]/60 text-[#a7a7a7]"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronRight
                        size={14}
                        className={active ? "text-[#6798ff]" : "text-[#a7a7a7]"}
                      />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Sticky Bottom Action Bar */}
            <div className="p-5 border-t border-[#1e1e1e] bg-[#141414] space-y-3 shrink-0">
              <div className="font-mono text-[12px] text-[#a7a7a7]">
                {t.common.freeDeliveryShort}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="dt-btn-secondary justify-center py-2.5 text-[13px]"
                >
                  <ShoppingBag size={14} className="text-[#6798ff]" />
                  <span>
                    {t.nav.cart} ({summary.totalQuantity})
                  </span>
                </Link>
                <Link
                  href="/catalog"
                  onClick={() => setMobileOpen(false)}
                  className="dt-btn-primary justify-center py-2.5 text-[13px]"
                >
                  {t.nav.orderNow}
                </Link>
              </div>
            </div>
          </nav>
        </Drawer>
      ) : null}
    </>
  );
}
