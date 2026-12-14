"use client";

import { ChevronDown, Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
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

  return (
    <div className="sticky top-0 z-40">
      {/* Top Promo Strip */}
      <div className="bg-[#1d3aff] text-white px-4 py-2 border-b border-[#313131]">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center font-mono text-[11px] tracking-[0.55px] uppercase">
          <span>{t.nav.promo}</span>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-1 rounded-[4px] bg-white/15 hover:bg-white/25 px-2 py-0.5 text-white transition-colors"
          >
            <span>{t.nav.promoCta}</span>
            <span>→</span>
          </Link>
        </div>
      </div>

      {/* Main Nav Bar */}
      <header className="bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#1e1e1e]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link
            href="/"
            className="shrink-0 hover:opacity-90 transition-opacity"
            onClick={() => setMobileOpen(false)}
          >
            <span className="sm:hidden">
              <BrandLogo variant="dark" size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <BrandLogo variant="dark" size="md" />
            </span>
          </Link>

          {/* Desktop Navigation Pills */}
          <nav className="hidden lg:flex items-center gap-0.5">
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
              onMouseEnter={() => setPlatformsOpen(true)}
              onMouseLeave={() => setPlatformsOpen(false)}
            >
              <button
                type="button"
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
                      className="block rounded-[6px] px-3 py-2 text-[13px] font-medium text-white hover:bg-[#141414] transition-colors"
                    >
                      <div>{t.nav.googleReviews}</div>
                      <div className="font-mono text-[10px] text-[#a7a7a7]">
                        6×6 см / Ø6 · Google Maps
                      </div>
                    </Link>
                    <Link
                      href="/tripadvisor"
                      onClick={() => setPlatformsOpen(false)}
                      className="block rounded-[6px] px-3 py-2 text-[13px] font-medium text-white hover:bg-[#141414] transition-colors"
                    >
                      <div>{t.nav.tripadvisor}</div>
                      <div className="font-mono text-[10px] text-[#a7a7a7]">
                        6×6 см / Ø6 · HoReCa &amp; Hotels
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
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Language Switcher */}
            <div
              className="hidden sm:inline-flex items-center rounded-[6px] border border-[#313131] bg-[#141414] p-0.5"
              role="group"
              aria-label="Language switcher"
            >
              {SUPPORTED_LOCALES.map((code: Locale) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`px-2 py-1 rounded-[4px] font-mono text-[11px] uppercase cursor-pointer transition-colors ${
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
              className="relative inline-flex items-center gap-2 rounded-[8px] border border-[#313131] bg-[#141414] hover:border-[#6798ff] px-3 py-2 text-[13px] font-medium text-white transition-colors cursor-pointer"
              aria-label={t.nav.cart}
            >
              <ShoppingBag size={15} className="text-[#6798ff]" />
              <span className="hidden md:inline">{t.nav.cart}</span>
              <span className="font-mono text-[11px] rounded-[4px] bg-[#1e1e1e] border border-[#313131] px-1.5 py-0.5 text-white">
                {summary.totalQuantity}
              </span>
            </button>

            <Link
              href="/catalog"
              className="hidden sm:inline-flex dt-btn-primary text-[13px] py-2 px-3.5"
            >
              {t.nav.orderNow}
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-[#313131] bg-[#141414] text-white cursor-pointer"
              aria-label="Menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileOpen ? (
          <div className="lg:hidden border-t border-[#1e1e1e] bg-[#0a0a0a] px-4 py-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center rounded-[6px] border border-[#313131] bg-[#141414] p-0.5">
                {SUPPORTED_LOCALES.map((code: Locale) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    className={`px-2.5 py-1 rounded-[4px] font-mono text-[11px] uppercase cursor-pointer ${
                      locale === code
                        ? "bg-white text-[#0a0a0a] font-semibold"
                        : "text-[#a7a7a7]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <a
                href="tel:+37376720214"
                className="font-mono text-[12px] text-[#6798ff]"
              >
                +373 76 720 214
              </a>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { href: "/", label: "scantap.review" },
                { href: "/catalog", label: t.nav.catalog },
                { href: "/google-reviews", label: t.nav.googleReviews },
                { href: "/tripadvisor", label: t.nav.tripadvisor },
                { href: "/how-it-works", label: t.nav.howItWorks },
                { href: "/pricing", label: t.nav.pricing },
                { href: "/industries", label: t.nav.industries },
                { href: "/cases", label: t.nav.cases },
                { href: "/blog", label: t.nav.blog },
                { href: "/faq", label: t.nav.faq },
                { href: "/contacts", label: t.nav.contacts },
                { href: "/cart", label: t.nav.cart },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-[8px] border text-[13px] font-medium ${
                    isActive(link.href)
                      ? "border-[#6798ff] bg-[#141414] text-white"
                      : "border-[#1e1e1e] bg-[#141414]/60 text-[#a7a7a7]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </header>
    </div>
  );
}
