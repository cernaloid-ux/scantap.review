import { ArrowRight, Check, QrCode, RefreshCw, Smartphone } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import {
  IsometricPlaqueIllustration,
  RedirectPipelineIllustration,
} from "@/components/landing/cad-illustrations";
import { TopNav } from "@/components/landing/top-nav";

const STEPS = [
  {
    step: "01. Tap or Scan",
    description:
      "Guests tap any phone onto the embedded NFC chip or scan the high-contrast vector QR code.",
    icon: Smartphone,
  },
  {
    step: "02. Leave a Review",
    description:
      "Instant HTTP 307 routing opens Google Reviews, 2GIS, or any landing link with zero friction.",
    icon: QrCode,
  },
  {
    step: "03. Update Anytime",
    description:
      "Reassign links across an entire restaurant or a single table in seconds without reprinting.",
    icon: RefreshCw,
  },
] as const;

const ROUTING_CHECKS = [
  "HTTP 307 Temporary Redirect prevents stale browser caching",
  "Atomic per-plaque scan counters and latest tap timestamps",
  "Override destination links per individual table or stand",
  "Export TXT & CSV link batches for NTAG213/215 programming",
];

const PREPRESS_CHECKS = [
  "PDF 1.4 & SVG 1.1 with 100% typography converted to outlines",
  "Pure merged vector QR curves with zero embedded bitmaps",
  "Exact millimeter trim dimensions, bleed, crop marks & CutContour",
  "Automated A4, A3 & SRA3 print-sheet imposition + ZIP bundles",
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-void text-paper flex flex-col">
      <TopNav />

      <main className="flex-1">
        {/* Hero Spotlight Banner */}
        <section
          className="relative -mt-16 pt-32 pb-24 sm:pt-40 sm:pb-28 px-4"
          style={{
            background:
              "radial-gradient(ellipse 75% 65% at 50% 42%, #1c1c1c 0%, #000000 100%)",
          }}
        >
          <div className="max-w-[720px] mx-auto text-center flex flex-col items-center">
            <div className="index-eyebrow mb-7">
              <span>NFC + QR · SMART REVIEW PLAQUES</span>
              <span className="w-3.5 h-3.5 rounded-full border border-dashed border-paper/60 inline-flex items-center justify-center">
                <ArrowRight size={8} />
              </span>
            </div>

            <h1 className="index-display text-[42px] sm:text-[58px] lg:text-[70px] text-paper mb-6">
              Turn every table into a 5-star review.
            </h1>

            <p className="text-[16px] leading-[1.6] tracking-[-0.01em] text-steel max-w-[520px] mb-9">
              Dynamic NFC &amp; QR review plaques engineered for hospitality.
              Change destination links anytime and export CorelDRAW-ready vector
              files straight to print.
            </p>

            <Link href="/admin" className="index-pill-btn">
              <span>Open Admin Studio</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>

        {/* 3-Column Step Row */}
        <section id="how-it-works" className="px-4 py-10 sm:py-16">
          <div className="max-w-[1200px] mx-auto bg-carbon index-dashed-carbon outline outline-1 outline-dashed outline-graphite px-6 py-12 sm:px-12 sm:py-16">
            <h2 className="index-heading text-paper text-center mb-12">
              Three steps from table to rating.
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
              {STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="w-10 h-10 rounded-[50px] bg-void border border-dashed border-graphite flex items-center justify-center mb-4">
                      <Icon size={18} strokeWidth={1.5} className="text-periwinkle" />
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

        {/* Feature Split Panel 1: Dynamic Redirects */}
        <section id="features" className="px-4 py-10">
          <div className="max-w-[1200px] mx-auto bg-carbon index-dashed-carbon outline outline-1 outline-dashed outline-graphite p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="font-mono text-[12px] font-medium uppercase tracking-[0.02em] text-steel">
                DYNAMIC REDIRECT ENGINE
              </div>
              <h2 className="index-heading text-paper">
                Print once. Re-route forever.
              </h2>
              <p className="text-[16px] leading-[1.6] tracking-[-0.01em] text-ash">
                Every plaque points to a clean short route on{" "}
                <span className="font-mono text-paper">scantap.review</span>.
                Switch Google Maps URLs, track individual tables, or pause a
                campaign without touching physical hardware.
              </p>

              <ul className="space-y-2.5 pt-2">
                {ROUTING_CHECKS.map((line) => (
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
              <IsometricPlaqueIllustration />
            </div>
          </div>
        </section>

        {/* Feature Split Panel 2: Print Shop Vector Prepress */}
        <section id="specs" className="px-4 py-10 pb-20">
          <div className="max-w-[1200px] mx-auto bg-carbon index-dashed-carbon outline outline-1 outline-dashed outline-graphite p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <RedirectPipelineIllustration />
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
              <div className="font-mono text-[12px] font-medium uppercase tracking-[0.02em] text-steel">
                PRINT SHOP PREPRESS
              </div>
              <h2 className="index-heading text-paper">
                Built for CorelDRAW X4 / X5.
              </h2>
              <p className="text-[16px] leading-[1.6] tracking-[-0.01em] text-ash">
                Design custom plaques in millimeters from desktop or mobile,
                upload client logos with smart reflow, and export legacy-safe
                outlines ready for immediate production.
              </p>

              <ul className="space-y-2.5 pt-2">
                {PREPRESS_CHECKS.map((line) => (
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
      </main>

      {/* Compact Footer */}
      <footer className="px-4 pb-10">
        <div className="max-w-[1200px] mx-auto border border-dashed border-graphite bg-void px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo variant="dark" size="sm" />

          <div className="font-mono text-[10px] uppercase tracking-[0.04em] text-steel text-center">
            HTTP 307 ROUTING · NTAG213/215 READY · PDF 1.4 OUTLINES
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-[13px] font-medium text-ash hover:text-paper transition-colors"
            >
              Login
            </Link>
            <Link href="/admin" className="index-pill-btn text-[12px] py-1.5 px-4">
              Admin Panel
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
