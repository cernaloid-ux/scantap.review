"use client";

import { motion } from "framer-motion";
import React from "react";
import { InlineVisual } from "@/components/site/inline-visual";
import { useI18n } from "@/i18n/provider";
import { MEDIA } from "@/lib/media";

const ORBIT_COORDS = [
  { x: 14, y: 18 },
  { x: 78, y: 14 },
  { x: 6, y: 46 },
  { x: 84, y: 42 },
  { x: 10, y: 74 },
  { x: 78, y: 72 },
  { x: 30, y: 90 },
  { x: 64, y: 89 },
];

export function OrbitalCoreSection() {
  const { t } = useI18n();

  return (
    <section className="px-4 sm:px-6 py-24 border-b border-[#1e1e1e] bg-[#0a0a0a]">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center max-w-[820px] mx-auto mb-14">
          <div className="dt-eyebrow mb-4 justify-center">{t.home.orbitalEyebrow}</div>
          <h2 className="text-[36px] sm:text-[52px] font-medium leading-[1.12] tracking-[-0.03em] text-white mb-5">
            {t.home.orbitalTitlePart1}
            <InlineVisual
              asset={MEDIA.inlineStickerGoogleRound}
              alt="3D round resin sticker"
              className="h-[46px] sm:h-[60px] w-auto"
              delaySec={0.4}
            />
            {t.home.orbitalTitlePart2}
          </h2>
          <p className="text-[16px] leading-[1.55] text-[#a7a7a7] max-w-[580px] mx-auto">
            {t.home.orbitalSub}
          </p>
        </div>

        {/* Orbital Chamber */}
        <div className="relative rounded-[8px] border border-[#1e1e1e] bg-[#000000] py-16 px-4 overflow-hidden min-h-[480px] flex items-center justify-center">
          {/* Concentric dashed blueprint ellipses */}
          <svg
            viewBox="0 0 900 480"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <ellipse
              cx="450"
              cy="240"
              rx="400"
              ry="185"
              fill="none"
              stroke="#1e1e1e"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <ellipse
              cx="450"
              cy="240"
              rx="315"
              ry="145"
              fill="none"
              stroke="#313131"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <ellipse
              cx="450"
              cy="240"
              rx="215"
              ry="105"
              fill="none"
              stroke="#6798ff"
              strokeOpacity="0.35"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
          </svg>

          {/* Center Exploded 3D Epoxy Layers Render */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="relative z-10 w-[260px] sm:w-[360px]"
          >
            <img
              src={MEDIA.inlineEpoxyLayers.src}
              alt="3D epoxy resin layers with NTAG213 coil and vector QR"
              width={MEDIA.inlineEpoxyLayers.width}
              height={MEDIA.inlineEpoxyLayers.height}
              className="w-full h-auto mix-blend-lighten"
              style={{
                maskImage:
                  "radial-gradient(ellipse 90% 90% at 50% 50%, #000 76%, transparent 100%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 90% 90% at 50% 50%, #000 76%, transparent 100%)",
              }}
            />
          </motion.div>

          {/* Orbiting Feature Tags (Desktop positioned cleanly, mobile wraps below) */}
          <div className="hidden md:block absolute inset-0 pointer-events-none">
            {t.home.orbitalTags.map((tag, idx) => {
              const coord = ORBIT_COORDS[idx % ORBIT_COORDS.length];
              return (
                <motion.div
                  key={tag}
                  animate={{ y: [0, idx % 2 === 0 ? -5 : 5, 0] }}
                  transition={{
                    duration: 4 + (idx % 3),
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute dt-tag bg-[#141414] border-[#313131] text-white"
                  style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6798ff]" />
                  <span>{tag}</span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Mobile Orbit Tags Fallback Grid */}
        <div className="md:hidden grid grid-cols-2 gap-2 mt-4">
          {t.home.orbitalTags.map((tag) => (
            <div key={tag} className="dt-tag justify-center py-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6798ff]" />
              <span>{tag}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
