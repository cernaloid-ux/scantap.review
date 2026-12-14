import { ArrowRight, Check, Layers, RefreshCw, Smartphone } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import {
  HardwareSpecBlueprint,
  IsometricRoutingSchematic,
} from "@/components/landing/cad-illustrations";
import { HeroRoutingBar } from "@/components/landing/hero-routing-bar";
import { InteractiveBlueprint } from "@/components/landing/interactive-blueprint";
import { OrderForm } from "@/components/landing/order-form";
import { TopNav } from "@/components/landing/top-nav";

const PROCESS_STEPS = [
  {
    step: "01. Place on Every Table",
    description:
      "Set matte acrylic, walnut, or brushed metal stands across tables, bars, and checkout counters.",
    icon: Layers,
  },
  {
    step: "02. Guest Taps or Scans",
    description:
      "Works natively on iPhone and Android via NFC tap or camera QR scan — zero apps required.",
    icon: Smartphone,
  },
  {
    step: "03. Edit Links Anytime",
    description:
      "Switch from Google Reviews to a menu, 2GIS, or campaign link in seconds without reprinting.",
    icon: RefreshCw,
  },
] as const;

const ROUTING_BENEFITS = [
  "Swap Google Maps, 2GIS, menu, or Instagram targets in 1 second",
  "Per-table URL tracking (/01, /02, /vip) with live scan counts",
  "Override destination for a single plaque without touching others",
  "HTTP 307 Temporary Redirect with strict no-cache headers",
];

const HOSPITALITY_BENEFITS = [
  "Glare-resistant matte acrylic, natural walnut, or anodized metal",
  "Instant zero-app detection on iOS and Android devices",
  "High-contrast vector QR geometry crisp even under dim lighting",
  "Print-ready PDF 1.4 & SVG 1.1 prepress verified for CorelDRAW",
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-void text-paper flex flex-col overflow-x-hidden">
      <TopNav />

      <main className="flex-1">
        {/* 1. Hero Spotlight */}
        <section
          className="relative -mt-16 pt-28 pb-16 sm:pt-36 sm:pb-24 px-4"
          style={{
            background:
              "radial-gradient(ellipse 75% 65% at 50% 40%, #1c1c1c 0%, #000000 100%)",
          }}
        >
          <div className="max-w-[820px] mx-auto text-center flex flex-col items-center">
            <div className="index-eyebrow mb-7">
              <span>NFC NTAG213 + VECTOR QR · DYNAMIC REDIRECT</span>
              <span className="w-3.5 h-3.5 rounded-full border border-dashed border-paper/60 inline-flex items-center justify-center shrink-0">
                <ArrowRight size={8} />
              </span>
            </div>

            <h1 className="index-display text-[38px] sm:text-[54px] lg:text-[70px] text-paper mb-5">
              Turn every table into a 5-star review.
            </h1>

            <p className="text-[16px] leading-[1.6] tracking-[-0.01em] text-steel max-w-[540px] mb-8">
              Programmable NFC &amp; QR review plaques engineered for
              hospitality. Re-route links anytime without reprinting a single
              stand.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a href="#order" className="index-pill-btn">
                <span>Order Plaques</span>
                <ArrowRight size={14} />
              </a>
              <a href="#interactive" className="index-pill-btn-muted">
                <span>Inspect Blueprint</span>
              </a>
            </div>

            <HeroRoutingBar />
          </div>
        </section>

        {/* 2. Interactive Blueprint Plaque Demonstrator */}
        <section id="interactive" className="px-4 py-10 sm:py-12">
          <div className="max-w-[1200px] mx-auto">
            <InteractiveBlueprint />
          </div>
        </section>

        {/* 3. 3-Column Process Row */}
        <section id="how-it-works" className="px-4 py-10 sm:py-12">
          <div className="max-w-[1200px] mx-auto bg-carbon index-dashed-carbon outline outline-1 outline-dashed outline-graphite px-6 py-12 sm:px-12 sm:py-16">
            <div className="text-center mb-12">
              <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-steel mb-2">
                WORKFLOW · 01 / 02 / 03
              </div>
              <h2 className="index-heading text-paper">
                Built for effortless guest feedback.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
              {PROCESS_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="w-10 h-10 rounded-[50px] bg-void border border-dashed border-graphite flex items-center justify-center mb-4">
                      <Icon
                        size={18}
                        strokeWidth={1.35}
                        className="text-periwinkle"
                      />
                    </div>
                    <h3 className="text-[16px] font-medium tracking-[-0.01em] text-paper mb-2">
                      {item.step}
                    </h3>
                    <p className="text-[14px] leading-[1.6] tracking-[-0.01em] text-steel max-w-[300px]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Feature Split Panel 1: Dynamic Routing Engine */}
        <section className="px-4 py-10 sm:py-12">
          <div className="max-w-[1200px] mx-auto bg-carbon index-dashed-carbon outline outline-1 outline-dashed outline-graphite p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="font-mono text-[12px] font-medium uppercase tracking-[0.02em] text-steel">
                DYNAMIC ROUTING ENGINE
              </div>
              <h2 className="index-heading text-paper">
                Every plaque stays evergreen.
              </h2>
              <p className="text-[16px] leading-[1.6] tracking-[-0.01em] text-ash">
                Printed QR codes and programmed NFC tags never lock you into one
                destination. Update Google Maps links, seasonal menus, or social
                profiles across your whole venue in one click.
              </p>

              <ul className="space-y-2.5 pt-2">
                {ROUTING_BENEFITS.map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <Check
                      size={15}
                      strokeWidth={2}
                      className="text-periwinkle shrink-0 mt-1"
                    />
                    <span className="text-[14px] leading-[1.6] text-paper">
                      {line}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <IsometricRoutingSchematic />
            </div>
          </div>
        </section>

        {/* 5. Feature Split Panel 2: Built for Hospitality + Spec Table */}
        <section id="specifications" className="px-4 py-10 sm:py-12">
          <div className="max-w-[1200px] mx-auto bg-carbon index-dashed-carbon outline outline-1 outline-dashed outline-graphite p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <HardwareSpecBlueprint />
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
              <div className="font-mono text-[12px] font-medium uppercase tracking-[0.02em] text-steel">
                BUILT FOR HOSPITALITY
              </div>
              <h2 className="index-heading text-paper">
                Engineered for physical tables.
              </h2>
              <p className="text-[16px] leading-[1.6] tracking-[-0.01em] text-ash">
                Crafted in glare-free matte acrylic, natural walnut, or brushed
                aluminum so camera scanners lock instantly in sunlit patios or
                candlelit dining rooms.
              </p>

              <ul className="space-y-2.5 pt-2">
                {HOSPITALITY_BENEFITS.map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <Check
                      size={15}
                      strokeWidth={2}
                      className="text-periwinkle shrink-0 mt-1"
                    />
                    <span className="text-[14px] leading-[1.6] text-paper">
                      {line}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 6. Order Lead Form */}
        <section id="order" className="px-4 py-10 sm:py-12 pb-20">
          <div className="max-w-[1200px] mx-auto">
            <OrderForm />
          </div>
        </section>
      </main>

      {/* Minimalist Footer */}
      <footer className="px-4 pb-10">
        <div className="max-w-[1200px] mx-auto border border-dashed border-graphite bg-void px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo variant="dark" size="sm" />
            <span className="font-mono text-[11px] text-steel">
              © 2026 scantap.review
            </span>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-5 text-[13px] font-medium text-ash"
          >
            <a href="#how-it-works" className="hover:text-paper transition-colors">
              How it works
            </a>
            <a href="#interactive" className="hover:text-paper transition-colors">
              Interactive Preview
            </a>
            <a href="#specifications" className="hover:text-paper transition-colors">
              Specifications
            </a>
            <a href="#order" className="hover:text-paper transition-colors">
              Order
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
