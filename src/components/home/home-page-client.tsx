"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { PublicShell } from "@/components/site/public-shell";
import { CommandPreview } from "./command-preview";
import { PixelFunnelSection } from "./pixel-funnel";
import { CasesPixelSection } from "./cases-pixel-grid";

export function HomePageClient() {
  const { t } = useI18n();
  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-dt-elevated">
        <div className="dt-wrap grid items-center lg:grid-cols-2 gap-10 py-12 lg:py-20">
          <div>
            <div className="dt-eyebrow">
              <span className="size-2 rounded-full bg-indigo-soft" />
              {t.home.eyebrow}
            </div>
            <h1 className="mt-6 text-[44px] sm:text-[64px] font-medium leading-[1.13] tracking-[-0.036em] text-balance">
              {t.home.headline}
            </h1>
            <p className="mt-6 max-w-[465px] text-dt-ash leading-6">
              {t.home.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalog" className="dt-btn-primary">
                {t.home.primaryCta}
                <ArrowRight size={16} />
              </Link>
              <Link href="/pricing" className="dt-btn-secondary">
                {t.home.secondaryCta}
              </Link>
            </div>
            <div className="mt-8 flex gap-5 flex-wrap text-sm">
              <Link className="dt-link" href="/google-reviews">
                Google Maps <ArrowUpRight size={14} />
              </Link>
              <Link className="dt-link" href="/tripadvisor">
                TripAdvisor <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
          <CommandPreview />
        </div>
      </section>
      <PixelFunnelSection />
      <CasesPixelSection />
      <section className="dt-wrap py-16">
        <div className="dt-card p-6 sm:p-10 flex items-center justify-between gap-6 flex-wrap">
          <div className="max-w-xl">
            <div className="dt-eyebrow">{t.home.tierEyebrow}</div>
            <h2 className="dt-heading my-4">{t.home.tierTitle}</h2>
            <p className="text-dt-ash">{t.footer.colOrderCopy}</p>
          </div>
          <Link className="dt-btn-primary" href="/pricing">
            {t.home.secondaryCta}
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
