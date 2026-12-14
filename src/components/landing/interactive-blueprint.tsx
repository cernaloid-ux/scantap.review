"use client";

import { Check, Radio, RotateCcw, Smartphone, Star } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/brand-logo";

type PlaqueSurface = "light" | "dark";
type PlaqueVariant = "logo" | "minimal";

const CALLOUTS = [
  {
    id: "nfc",
    code: "01",
    label: "NFC ANTENNA ZONE",
    detail: "NTAG213 · 13.56 MHz",
  },
  {
    id: "qr",
    code: "02",
    label: "HIGH-CONTRAST VECTOR QR",
    detail: "Merged SVG Paths · 0px Blur",
  },
  {
    id: "slug",
    code: "03",
    label: "DYNAMIC REDIRECT SLUG",
    detail: "scantap.review/bistro/04",
  },
  {
    id: "brand",
    code: "04",
    label: "CUSTOM BRAND MARK",
    detail: "Corner Print Lockup",
  },
] as const;

/**
 * Deterministic high-density geometric QR matrix SVG (pure <path> runs)
 */
function BlueprintQrSvg({ fill }: { fill: string }) {
  const cells = [
    // Top-left finder
    "M2 2h14v14H2z M4 4v10h10V4z M6 6h6v6H6z",
    // Top-right finder
    "M34 2h14v14H34z M36 4v10h10V4z M38 6h6v6h-6z",
    // Bottom-left finder
    "M2 34h14v14H2z M4 36v10h10V36z M6 38h6v6H6z",
    // Alignment pattern
    "M36 36h8v8h-8z M38 38v4h4v-4z",
    // Timing & data blocks
    "M18 4h4v2h-4z M24 4h2v4h-2z M28 2h4v4h-4z M18 8h2v4h-2z M22 10h6v2h-6z M30 8h2v6h-2z",
    "M4 18h4v2H4z M10 18h2v4h-2z M14 18h6v2h-6z M22 16h4v4h-4z M28 18h4v2h-4z M36 18h6v2h-6z M44 18h4v4h-4z",
    "M2 22h4v4H2z M8 24h4v2H8z M14 22h2v6h-2z M18 24h4v2h-4z M24 22h6v4h-6z M32 22h4v2h-4z M38 24h4v4h-4z M44 26h4v2h-4z",
    "M4 28h6v2H4z M12 30h4v2h-4z M18 28h4v4h-4z M24 28h2v6h-2z M28 30h6v2h-6z M36 28h4v4h-4z M42 30h6v2h-6z",
    "M18 36h4v2h-4z M24 36h6v2h-6z M32 34h2v6h-2z M18 40h2v6h-2z M22 42h4v2h-4z M28 40h4v4h-4z M26 46h6v2h-6z M40 46h8v2h-8z",
  ].join(" ");

  return (
    <svg
      viewBox="0 0 50 50"
      className="w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d={cells} fill={fill} fillRule="evenodd" />
    </svg>
  );
}

export function InteractiveBlueprint() {
  const [surface, setSurface] = useState<PlaqueSurface>("light");
  const [variant, setVariant] = useState<PlaqueVariant>("logo");
  const [simStep, setSimStep] = useState<0 | 1 | 2 | 3>(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clearTimers() {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  }

  useEffect(() => clearTimers, []);

  function handleSimulateTap() {
    clearTimers();
    setSimStep(1);
    timersRef.current.push(setTimeout(() => setSimStep(2), 450));
    timersRef.current.push(setTimeout(() => setSimStep(3), 1050));
  }

  function handleResetSim() {
    clearTimers();
    setSimStep(0);
  }

  const isLight = surface === "light";
  const plaqueBg = isLight ? "#FFFFFF" : "#0A0A0A";
  const plaqueFg = isLight ? "#000000" : "#FFFFFF";
  const plaqueMuted = isLight ? "#4D4D4D" : "#ABABAB";
  const plaqueBorder = isLight ? "#D4D4D4" : "#4D4D4D";

  return (
    <div className="bg-carbon index-dashed-carbon outline outline-1 outline-dashed outline-graphite p-5 sm:p-8 lg:p-10">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 mb-7 border-b border-dashed border-void">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-steel mb-2">
            INTERACTIVE CAD SCHEMATIC · ST-100×150-R5
          </div>
          <h2 className="index-heading text-paper">
            Inspect the plaque hardware &amp; redirect flow.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Surface Toggle */}
          <div className="inline-flex border border-dashed border-graphite bg-void p-0.5">
            <button
              type="button"
              onClick={() => setSurface("light")}
              className={`px-3 py-1.5 font-mono text-[11px] uppercase cursor-pointer transition-colors ${
                isLight ? "bg-carbon text-paper" : "text-steel hover:text-paper"
              }`}
            >
              Light Plaque
            </button>
            <button
              type="button"
              onClick={() => setSurface("dark")}
              className={`px-3 py-1.5 font-mono text-[11px] uppercase cursor-pointer transition-colors ${
                !isLight ? "bg-carbon text-paper" : "text-steel hover:text-paper"
              }`}
            >
              Dark Plaque
            </button>
          </div>

          {/* Logo Toggle */}
          <div className="inline-flex border border-dashed border-graphite bg-void p-0.5">
            <button
              type="button"
              onClick={() => setVariant("logo")}
              className={`px-3 py-1.5 font-mono text-[11px] uppercase cursor-pointer transition-colors ${
                variant === "logo"
                  ? "bg-carbon text-paper"
                  : "text-steel hover:text-paper"
              }`}
            >
              With Logo
            </button>
            <button
              type="button"
              onClick={() => setVariant("minimal")}
              className={`px-3 py-1.5 font-mono text-[11px] uppercase cursor-pointer transition-colors ${
                variant === "minimal"
                  ? "bg-carbon text-paper"
                  : "text-steel hover:text-paper"
              }`}
            >
              Minimal
            </button>
          </div>

          <button
            type="button"
            onClick={simStep === 3 ? handleResetSim : handleSimulateTap}
            className="index-pill-btn text-[13px] py-1.5 px-4"
          >
            {simStep === 3 ? (
              <>
                <RotateCcw size={13} />
                <span>Reset Tap</span>
              </>
            ) : (
              <>
                <Radio size={13} className="text-periwinkle" />
                <span>Simulate Tap / Scan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Drafting Canvas + Live Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* CAD Drafting Table (Left) */}
        <div className="lg:col-span-7 bg-void index-drafting-grid border border-dashed border-graphite p-4 sm:p-8 relative overflow-hidden">
          {/* Top Dimension Bar: 100 mm */}
          <div className="max-w-[260px] mx-auto mb-3 flex items-center gap-2 font-mono text-[10px] text-periwinkle">
            <span className="w-1.5 h-2.5 border-l border-periwinkle" />
            <span className="flex-1 border-t border-periwinkle" />
            <span className="px-1.5">100.0 mm</span>
            <span className="flex-1 border-t border-periwinkle" />
            <span className="w-1.5 h-2.5 border-r border-periwinkle" />
          </div>

          <div className="flex items-center justify-center gap-3 sm:gap-5">
            {/* Left Vertical Dimension: 150 mm */}
            <div className="hidden sm:flex flex-col items-center h-[350px] font-mono text-[10px] text-periwinkle">
              <span className="w-2.5 h-1.5 border-t border-periwinkle" />
              <span className="flex-1 border-l border-periwinkle" />
              <span className="py-2 [writing-mode:vertical-rl] rotate-180">
                150.0 mm
              </span>
              <span className="flex-1 border-l border-periwinkle" />
              <span className="w-2.5 h-1.5 border-b border-periwinkle" />
            </div>

            {/* Bleed Outer Trace + Physical Plaque */}
            <div className="relative p-2.5 border border-dashed border-periwinkle/60">
              <span className="hidden sm:block absolute -top-2.5 right-2 bg-void px-1.5 font-mono text-[9px] text-periwinkle">
                +2MM BLEED · R5.0
              </span>

              {/* 100x150 Aspect Plaque */}
              <div
                className="w-[228px] sm:w-[252px] aspect-[2/3] rounded-[12px] p-5 flex flex-col justify-between relative transition-colors duration-200 border"
                style={{
                  backgroundColor: plaqueBg,
                  color: plaqueFg,
                  borderColor: plaqueBorder,
                }}
              >
                {/* Top Header Zone */}
                <div className="flex flex-col items-center text-center pt-1">
                  {variant === "logo" ? (
                    <div
                      className="mb-3 px-2.5 py-1 border border-dashed flex items-center gap-1.5"
                      style={{ borderColor: plaqueBorder }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: "#7089BA" }}
                      />
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em]">
                        BISTRO NO. 4
                      </span>
                    </div>
                  ) : null}

                  {/* Rating row */}
                  <div className="flex items-center gap-1.5 mb-2">
                    <span
                      className="w-4 h-4 rounded-full border flex items-center justify-center font-sans text-[10px] font-black"
                      style={{ borderColor: plaqueFg }}
                    >
                      G
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <Star
                          key={star}
                          size={12}
                          fill="#7089BA"
                          stroke="#7089BA"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="text-[19px] sm:text-[21px] font-black leading-[1.08] tracking-[-0.03em]">
                    Review us on Google
                  </div>
                </div>

                {/* Middle QR + NFC Antenna Zone */}
                <div className="flex items-center justify-center gap-3 my-2">
                  <div className="w-[104px] h-[104px] sm:w-[116px] sm:h-[116px] shrink-0">
                    <BlueprintQrSvg fill={plaqueFg} />
                  </div>

                  {/* NFC Antenna Pad */}
                  <div
                    className={`w-[52px] h-[94px] sm:h-[104px] rounded-[8px] border border-dashed flex flex-col items-center justify-center gap-2 relative transition-colors ${
                      simStep === 1 ? "border-periwinkle" : ""
                    }`}
                    style={{
                      borderColor:
                        simStep === 1 ? "#7089BA" : plaqueBorder,
                    }}
                  >
                    {simStep >= 1 ? (
                      <span className="absolute inset-1 rounded-[6px] border border-periwinkle animate-ping opacity-40" />
                    ) : null}
                    <Radio size={20} strokeWidth={1.5} color="#7089BA" />
                    <span
                      className="font-mono text-[9px] font-medium tracking-[0.08em]"
                      style={{ color: plaqueMuted }}
                    >
                      NFC
                    </span>
                  </div>
                </div>

                {/* Bottom Instruction & Corner Brand Mark */}
                <div className="space-y-2.5">
                  <div
                    className="text-center text-[11px] leading-[1.35]"
                    style={{ color: plaqueMuted }}
                  >
                    Tap phone or scan QR code
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span
                      className="font-mono text-[9px]"
                      style={{ color: plaqueMuted }}
                    >
                      #04
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BrandMark
                        color={plaqueMuted}
                        accentColor="#7089BA"
                        size={11}
                      />
                      <span
                        className="font-mono text-[9px]"
                        style={{ color: plaqueMuted }}
                      >
                        scantap.review
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop CAD Callout Leader Lines (Right of plaque) */}
            <div className="hidden xl:flex flex-col justify-between h-[320px] w-[205px] shrink-0 py-2">
              {CALLOUTS.map((c) => (
                <div key={c.id} className="flex items-start gap-2">
                  <div className="flex items-center mt-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-periwinkle" />
                    <span className="w-6 border-t border-periwinkle" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-[0.06em] text-periwinkle">
                      {c.code} · {c.label}
                    </div>
                    <div className="font-mono text-[10px] text-ash truncate">
                      {c.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile/Tablet Callout Legend */}
          <div className="xl:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-6 pt-4 border-t border-dashed border-carbon">
            {CALLOUTS.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-2 bg-carbon/50 border border-dashed border-graphite px-3 py-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-periwinkle mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-mono text-[9px] uppercase tracking-[0.05em] text-periwinkle">
                    {c.code} · {c.label}
                  </div>
                  <div className="font-mono text-[10px] text-ash truncate">
                    {c.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Telemetry & Mobile Tap Simulator */}
        <div className="lg:col-span-5 space-y-4">
          {/* Active Hardware Telemetry */}
          <div className="bg-void border border-dashed border-graphite p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-steel">
                ACTIVE SPEC CONFIGURATION
              </span>
              <span className="font-mono text-[10px] text-periwinkle">
                READY
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="border border-dashed border-carbon bg-carbon/40 p-2.5">
                <div className="text-[9px] text-steel mb-0.5">SURFACE</div>
                <div className="text-paper">
                  {isLight ? "#FFFFFF MATTE" : "#0A0A0A MATTE"}
                </div>
              </div>
              <div className="border border-dashed border-carbon bg-carbon/40 p-2.5">
                <div className="text-[9px] text-steel mb-0.5">LAYOUT</div>
                <div className="text-paper">
                  {variant === "logo" ? "WITH BRAND LOGO" : "MINIMALIST"}
                </div>
              </div>
              <div className="border border-dashed border-carbon bg-carbon/40 p-2.5">
                <div className="text-[9px] text-steel mb-0.5">SHORT URL</div>
                <div className="text-paper truncate">scantap.review/bistro</div>
              </div>
              <div className="border border-dashed border-carbon bg-carbon/40 p-2.5">
                <div className="text-[9px] text-steel mb-0.5">TRIM SIZE</div>
                <div className="text-paper">100 × 150 × 3 MM</div>
              </div>
            </div>
          </div>

          {/* Interactive Tap / Scan Phone Simulation */}
          <div className="bg-void border border-dashed border-graphite p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone size={14} className="text-periwinkle" />
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-paper">
                  DEVICE TAP SIMULATION
                </span>
              </div>
              <span className="font-mono text-[10px] text-steel">
                iOS / ANDROID
              </span>
            </div>

            {simStep === 0 ? (
              <div className="border border-dashed border-carbon bg-carbon/30 p-6 text-center space-y-3">
                <p className="text-[13px] text-ash leading-[1.5]">
                  Press{" "}
                  <span className="font-mono text-paper">
                    Simulate Tap / Scan
                  </span>{" "}
                  to preview what appears on a guest&apos;s smartphone the
                  instant it touches the plaque.
                </p>
                <button
                  type="button"
                  onClick={handleSimulateTap}
                  className="index-pill-btn-muted text-[12px] py-1.5 px-4"
                >
                  <Radio size={13} className="text-periwinkle" />
                  <span>Run Tap Simulation</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Step 1: OS NFC Notification Banner */}
                <div className="border border-dashed border-periwinkle bg-carbon p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-void border border-dashed border-periwinkle flex items-center justify-center shrink-0">
                      <Radio size={13} className="text-periwinkle" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase text-periwinkle">
                        NFC TAG DETECTED
                      </div>
                      <div className="font-mono text-[12px] text-paper truncate">
                        scantap.review/bistro
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-steel shrink-0">
                    0ms
                  </span>
                </div>

                {/* Step 2: 307 Routing Trace */}
                {simStep >= 2 ? (
                  <div className="border border-dashed border-graphite bg-carbon/60 px-3 py-2 flex items-center justify-between font-mono text-[11px]">
                    <span className="text-ash truncate">
                      HTTP 307 → g.page/r/bistro-reviews
                    </span>
                    <span className="text-periwinkle shrink-0">38ms</span>
                  </div>
                ) : null}

                {/* Step 3: Target 5-Star Review Sheet */}
                {simStep >= 3 ? (
                  <div className="border border-dashed border-paper/70 bg-carbon p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-paper">
                        GOOGLE REVIEWS · BISTRO NO. 4
                      </span>
                      <Check size={14} className="text-periwinkle" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2, 3, 4].map((s) => (
                        <Star
                          key={s}
                          size={18}
                          fill="#7089BA"
                          stroke="#7089BA"
                        />
                      ))}
                    </div>
                    <p className="text-[13px] text-ash leading-[1.5]">
                      Native review composer opens directly — zero app downloads,
                      zero login hurdles.
                    </p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
