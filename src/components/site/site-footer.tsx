"use client";

import { ArrowRight, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import React from "react";
import { BrandLogo } from "@/components/brand-logo";
import { useI18n } from "@/i18n/provider";
import { SUPPORTED_LOCALES, type Locale } from "@/i18n/types";

export function SiteFooter() {
  const { locale, setLocale, t } = useI18n();

  return (
    <footer className="bg-[#0a0a0a] border-t border-[#1e1e1e] px-4 sm:px-6 py-16">
      <div className="max-w-[1200px] mx-auto space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="dark" size="md" />
            <p className="text-[14px] leading-[1.6] text-[#a7a7a7] max-w-[320px]">
              {t.footer.tagline}
            </p>
            <div className="space-y-1.5 font-mono text-[12px] text-[#a7a7a7] pt-1">
              <div className="flex items-center gap-2">
                <MapPin size={13} className="text-[#6798ff] shrink-0" />
                <span>{t.common.addressValue}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={13} className="text-[#6798ff] shrink-0" />
                <a
                  href="tel:+37376720214"
                  className="hover:text-white transition-colors"
                >
                  {t.common.phoneValue}
                </a>
              </div>
            </div>
          </div>

          {/* Link Columns */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="font-mono text-[12px] uppercase tracking-[0.85px] text-white">
                {t.footer.colPlatform}
              </div>
              <ul className="space-y-2.5 text-[14px] text-[#a7a7a7]">
                <li>
                  <Link
                    href="/catalog"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.catalog}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/google-reviews"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.googleReviews}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tripadvisor"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.tripadvisor}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/how-it-works"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.howItWorks}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.pricing}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[12px] uppercase tracking-[0.85px] text-white">
                {t.footer.colResources}
              </div>
              <ul className="space-y-2.5 text-[14px] text-[#a7a7a7]">
                <li>
                  <Link
                    href="/industries"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.industries}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cases"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.cases}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.blog}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.faq}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[12px] uppercase tracking-[0.85px] text-white">
                {t.footer.colCompany}
              </div>
              <ul className="space-y-2.5 text-[14px] text-[#a7a7a7]">
                <li>
                  <Link
                    href="/contacts"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.contacts}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cart"
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.cart}
                  </Link>
                </li>
                <li>
                  <a
                    href="https://wa.me/37376720214"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    WhatsApp
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+37376720214"
                    className="hover:text-white transition-colors"
                  >
                    +373 76 720 214
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Quick Order Block */}
          <div className="lg:col-span-3">
            <div className="dt-card p-5 space-y-3">
              <div className="font-mono text-[12px] uppercase tracking-[0.85px] text-[#6798ff]">
                {t.footer.colOrder}
              </div>
              <p className="text-[13px] leading-[1.55] text-[#a7a7a7]">
                {t.footer.colOrderCopy}
              </p>
              <Link
                href="/catalog"
                className="dt-btn-primary w-full text-[13px]"
              >
                <span>{t.footer.colOrderBtn}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Locale Row */}
        <div className="pt-8 border-t border-[#1e1e1e] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="font-mono text-[12px] text-[#a7a7a7] flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{t.footer.copyright}</span>
            <span>·</span>
            <span>{t.footer.madeForMd}</span>
            <Link href="/contacts/privacy/qr">{{ru:"Приватность QR/NFC",ro:"Confidențialitate QR/NFC",en:"QR/NFC privacy"}[locale]}</Link>
          </div>

          <div className="inline-flex items-center rounded-[8px] border border-[#313131] bg-[#141414] p-0.5">
            {SUPPORTED_LOCALES.map((code: Locale) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={`px-2.5 py-1 rounded-[4px] font-mono text-[12px] uppercase cursor-pointer ${
                  locale === code
                    ? "bg-white text-[#0a0a0a] font-semibold"
                    : "text-[#a7a7a7] hover:text-white"
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
