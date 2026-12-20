"use client";

import Image from "next/image";
import Link from "next/link";
import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";
import { MEDIA } from "@/lib/media";

export default function HowItWorksPage() {
  const { t, locale } = useI18n();
  const layers = [
    [
      t.common.materialSpec,
      {
        ru: "Прозрачная поверхность над печатным слоем.",
        ro: "Suprafață transparentă peste stratul imprimat.",
        en: "A transparent finish covers the printed layer.",
      }[locale],
    ],
    ["QR", t.home.linkBody],
    ["NFC · NTAG213", t.home.tapBody],
  ];
  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-dt-elevated">
        <div className="dt-wrap py-12 sm:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="dt-eyebrow">{t.nav.howItWorks} · ScanTap</span>
            <h1 className="text-[40px] sm:text-[56px] font-medium tracking-tight leading-tight">
              {t.home.steps}
            </h1>
            <p className="text-dt-ash">
              {t.home.tapBody} {t.home.linkBody}
            </p>
            <p className="dt-eyebrow">{t.common.sizeSpec}</p>
            <div className="flex gap-3 flex-wrap">
              <Link href="/catalog" className="dt-btn-primary">
                {t.common.goToCatalog}
              </Link>
              <Link href="/pricing" className="dt-btn-secondary">
                {t.home.secondaryCta}
              </Link>
            </div>
          </div>
          <Image
            unoptimized
            width={MEDIA.inlineEpoxyLayers.width}
            height={MEDIA.inlineEpoxyLayers.height}
            className="w-full max-h-96 object-contain mix-blend-screen"
            src={MEDIA.inlineEpoxyLayers.src}
            alt={t.common.materialSpec}
          />
        </div>
      </section>
      <div className="dt-wrap py-12 sm:py-20 grid gap-6 md:grid-cols-3">
        {layers.map(([title, body], i) => (
          <section className="dt-card p-6" key={title}>
            <span className="dt-eyebrow text-indigo-soft">0{i + 1}</span>
            <h2 className="my-4 text-xl tracking-tight">{title}</h2>
            <p className="text-dt-ash text-sm leading-relaxed">{body}</p>
          </section>
        ))}
      </div>
    </PublicShell>
  );
}
