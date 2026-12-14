"use client";

import { ArrowRight, Check, Layers } from "lucide-react";
import Link from "next/link";
import React from "react";
import { InlineVisual } from "@/components/site/inline-visual";
import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";
import { MEDIA } from "@/lib/media";

export default function HowItWorksPage() {
  const { locale, t } = useI18n();

  const specs =
    locale === "ro"
      ? [
          {
            media: MEDIA.macroResinWaterproof,
            tag: "PROTECȚIE LA LICHIDE",
            title: "Rezistență 100% la apă și dezinfectanți",
            desc: "Rășina epoxidică poliuretanică sigilează imprimarea împotriva cafelei, alcoolului, soluțiilor de curățare și razelor UV.",
          },
          {
            media: MEDIA.macroResinGlareEdge,
            tag: "LENTILĂ OPTICĂ 3D",
            title: "Dom volumetric de ~1.8 mm fără bule",
            desc: "Marginea turnată neted creează un efect de profunzime ca de sticlă, plăcut la atingere pe orice blat.",
          },
          {
            media: MEDIA.macroQrSharpness,
            tag: "QR VECTORIAL CLARE",
            title: "Citire instantanee și cu camera foto",
            desc: "Chiar și telefoanele mai vechi fără NFC scanează codul QR într-o secundă datorită contrastului curat.",
          },
          {
            media: MEDIA.macro3mMounting,
            tag: "ADEZIV INDUSTRIAL 3M",
            title: "Fixare rapidă în 15 secunde",
            desc: "Aderă puternic pe lemn lăcuit, piatră, marmură, sticlă, metal sau terminale bancare fără a cădea de pe masă.",
          },
        ]
      : locale === "en"
        ? [
            {
              media: MEDIA.macroResinWaterproof,
              tag: "HERMETIC RESIN SEAL",
              title: "100% Waterproof & Wipe-Safe",
              desc: "UV-stabilized 3D crystal epoxy sheds espresso spills, alcohol sanitizer, and daily wipe-downs cleanly.",
            },
            {
              media: MEDIA.macroResinGlareEdge,
              tag: "1.8 MM 3D LENS",
              title: "Sculpted Tactile Gloss Dome",
              desc: "Precision meniscus curing gives every sticker deep glass-like refraction without cracking or yellowing.",
            },
            {
              media: MEDIA.macroQrSharpness,
              tag: "HIGH-CONTRAST VECTOR QR",
              title: "Zero-Blur Micro Print Sharpness",
              desc: "Crisp high-contrast vector QR geometry guarantees instant camera locks even for non-NFC devices.",
            },
            {
              media: MEDIA.macro3mMounting,
              tag: "3M ADHESIVE BACKING",
              title: "Mounts Firmly in 15 Seconds",
              desc: "Bonds reliably onto oak tables, stone bars, glass counters, and mirror stations with zero tools.",
            },
          ]
        : [
            {
              media: MEDIA.macroResinWaterproof,
              tag: "ГЕРМЕТИЧНАЯ ЗАЩИТА",
              title: "Не боится воды, кофе и спирта",
              desc: "Двухкомпонентная оптическая смола полностью изолирует печать и антенну от влаги, антисептиков и царапин.",
            },
            {
              media: MEDIA.macroResinGlareEdge,
              tag: "ВЫПУКЛАЯ 3D-ЛИНЗА",
              title: "Объёмный полимерный купол ~1.8 мм",
              desc: "Мягкая стеклянная капля не желтеет на солнце, не мутнеет и ощущается как премиальный аксессуар.",
            },
            {
              media: MEDIA.macroQrSharpness,
              tag: "ВЕКТОРНЫЙ QR 300+ DPI",
              title: "Мгновенная фокусировка камеры",
              desc: "Высококонтрастный векторный QR-код дублирует NFC-чип для 100% совместимости со всеми смартфонами.",
            },
            {
              media: MEDIA.macro3mMounting,
              tag: "ПРОМЫШЛЕННЫЙ СКОТЧ 3M",
              title: "Монтаж за 15 секунд на любую поверхность",
              desc: "Надёжно держится на массиве дерева, камне, стекле, акриле, кафеле и кассовом терминале.",
            },
          ];

  return (
    <PublicShell>
      {/* Hero with Exploded Diagram + Scale Proof */}
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-16 sm:py-24">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="dt-eyebrow">
              <Layers size={13} className="text-[#6798ff]" />
              <span>{t.home.orbitalEyebrow}</span>
            </div>
            <h1 className="text-[36px] sm:text-[54px] font-medium leading-[1.12] tracking-[-0.03em] text-white">
              {t.home.orbitalTitlePart1}
              <InlineVisual
                asset={MEDIA.inlinePhoneNfcTap}
                alt="Phone NFC tap"
                className="h-[34px] sm:h-[48px] w-auto"
              />
              {t.home.orbitalTitlePart2}
            </h1>
            <p className="text-[16px] leading-[1.6] text-[#a7a7a7]">
              {t.home.orbitalSub}
            </p>

            <div className="dt-card p-4 grid grid-cols-2 gap-3 font-mono text-[12px]">
              <div>
                <div className="text-[#7c7c7c]">DIMENSIONS</div>
                <div className="text-white mt-0.5">60 × 60 mm / Ø60 mm</div>
              </div>
              <div>
                <div className="text-[#7c7c7c]">NFC CHIP</div>
                <div className="text-white mt-0.5">NTAG213 (13.56 MHz)</div>
              </div>
              <div>
                <div className="text-[#7c7c7c]">REDIRECT LATENCY</div>
                <div className="text-[#6798ff] mt-0.5">HTTP 307 · &lt; 45 ms</div>
              </div>
              <div>
                <div className="text-[#7c7c7c]">APP REQUIRED</div>
                <div className="text-white mt-0.5">None (iOS / Android)</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/catalog" className="dt-btn-primary py-3 px-5">
                <span>{t.common.goToCatalog}</span>
                <ArrowRight size={14} />
              </Link>
              <Link href="/pricing" className="dt-btn-secondary py-3 px-5">
                <span>{t.home.secondaryCta}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="dt-card bg-black p-6 flex items-center justify-center">
              <img
                src={MEDIA.inlineEpoxyLayers.src}
                alt="3D epoxy resin and NFC coil layers"
                className="w-full max-w-[440px] h-auto mix-blend-lighten"
              />
            </div>
            <div className="dt-card overflow-hidden">
              <img
                src={MEDIA.personHoldingGoogle6x6.src}
                alt="60x60 mm compact scale held in hand"
                className="w-full aspect-video object-cover bg-black"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Macro Hardware Breakdown + Custom Brand Option */}
      <section className="px-4 sm:px-6 py-20 bg-[#0a0a0a]">
        <div className="max-w-[1200px] mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {specs.map((item) => (
              <div key={item.tag} className="dt-card overflow-hidden">
                <div className="aspect-video bg-black border-b border-[#1e1e1e] relative">
                  <img
                    src={item.media.src}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 dt-tag bg-[#0a0a0a]/90 text-[#6798ff]">
                    {item.tag}
                  </span>
                </div>
                <div className="p-6 space-y-2">
                  <h2 className="text-[20px] font-medium text-white">
                    {item.title}
                  </h2>
                  <p className="text-[14px] leading-[1.6] text-[#a7a7a7]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="dt-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 aspect-video bg-black border-b lg:border-b-0 lg:border-r border-[#1e1e1e]">
              <img
                src={MEDIA.productCustomLogoExample.src}
                alt="Custom branded 3D NFC sticker example"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-8 space-y-4">
              <div className="dt-eyebrow">CUSTOM BRAND EDITION</div>
              <h3 className="text-[26px] font-medium text-white">
                {locale === "ro"
                  ? "Autocolante cu logo-ul și culorile dvs."
                  : locale === "en"
                    ? "Bespoke 3D Stickers with Your Logo"
                    : "Индивидуальные 3D-стикеры с вашим логотипом"}
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#a7a7a7]">
                {locale === "ro"
                  ? "Putem integra logo-ul localului, linkul direct către Google/TripAdvisor sau meniu sub aceeași lentilă 3D de 6×6 cm."
                  : locale === "en"
                    ? "Match your interior palette with your logo embedded cleanly above the QR and NFC core."
                    : "Адаптируем макет под фирменный цвет и логотип вашего бренда с сохранением читаемости QR и 3D-линзы."}
              </p>
              <div className="flex items-center gap-3 text-[13px] text-white">
                <Check size={14} className="text-[#6798ff]" />
                <span>{t.common.freeDeliveryMd}</span>
              </div>
              <Link href="/catalog" className="dt-btn-primary">
                <span>{t.common.configureSticker}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
