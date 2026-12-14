"use client";

import React, { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/provider";

interface Particle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  color: string;
  alpha: number;
}

const MODE_PALETTE: Record<string, string[]> = {
  resin: ["#6798ff", "#ffffff", "#a7c4ff", "#1d3aff"],
  compact: ["#ffffff", "#6798ff", "#34d399", "#fbbf24"],
  platforms: ["#4285F4", "#00AA6C", "#FBBC05", "#6798ff"],
  dynamic: ["#1d3aff", "#6798ff", "#ffffff", "#38bdf8"],
};

export function PixelFunnelSection() {
  const { t } = useI18n();
  const features = t.home.funnelFeatures;
  const [activeId, setActiveId] = useState<string>(features[0]?.id ?? "resin");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeIdRef = useRef(activeId);

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 460;
    let height = 380;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth || 460;
      height = parent.clientHeight || 380;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const particles: Particle[] = Array.from({ length: 130 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 1.0 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.4,
      size: Math.random() > 0.35 ? 4 : 3,
      color: "#6798ff",
      alpha: 0.45 + Math.random() * 0.55,
    }));

    const spawnParticle = (p: Particle, top = true) => {
      const palette = MODE_PALETTE[activeIdRef.current] ?? MODE_PALETTE.resin;
      p.x = width * 0.12 + Math.random() * (width * 0.76);
      p.y = top ? -Math.random() * 40 : Math.random() * height;
      p.vy = 1.15 + Math.random() * 1.35;
      p.vx = (Math.random() - 0.5) * 0.35;
      p.color = palette[Math.floor(Math.random() * palette.length)];
      p.alpha = 0.5 + Math.random() * 0.5;
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle wireframe isometric funnel guide lines
      const cx = width / 2;
      const funnelTopY = height * 0.14;
      const funnelMidY = height * 0.58;
      const funnelBotY = height * 0.88;
      const topHalfW = Math.min(width * 0.38, 170);
      const neckHalfW = 28;

      ctx.strokeStyle = "#262626";
      ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i += 1) {
        const tx = cx + (i / 3) * topHalfW;
        const mx = cx + (i / 3) * neckHalfW;
        ctx.beginPath();
        ctx.moveTo(tx, funnelTopY);
        ctx.lineTo(mx, funnelMidY);
        ctx.lineTo(mx, funnelBotY);
        ctx.stroke();
      }

      // Horizontal ring ribs
      ctx.strokeStyle = "#313131";
      for (const ratio of [0, 0.33, 0.66, 1]) {
        const y = funnelTopY + (funnelMidY - funnelTopY) * ratio;
        const hw = topHalfW + (neckHalfW - topHalfW) * ratio;
        ctx.beginPath();
        ctx.moveTo(cx - hw, y);
        ctx.lineTo(cx + hw, y);
        ctx.stroke();
      }

      // Active bottom 5-star target bar
      ctx.fillStyle = "#1e1e1e";
      ctx.fillRect(cx - neckHalfW - 14, funnelBotY - 6, (neckHalfW + 14) * 2, 12);
      ctx.fillStyle = "#6798ff";
      ctx.fillRect(cx - neckHalfW - 6, funnelBotY - 3, (neckHalfW + 6) * 2, 6);

      // Update and render crisp square Dovetail micro-pixels
      for (const p of particles) {
        const progress = Math.max(0, Math.min(1, p.y / funnelMidY));
        const targetHalfW =
          p.y < funnelMidY
            ? topHalfW + (neckHalfW - topHalfW) * progress
            : neckHalfW * 0.85;
        const pull = (cx - p.x) * (p.y < funnelMidY ? 0.028 : 0.045);
        p.x += p.vx + pull;
        if (Math.abs(p.x - cx) > targetHalfW && p.y > funnelTopY) {
          p.x = cx + Math.sign(p.x - cx) * targetHalfW;
        }
        p.y += p.vy * (p.y > funnelMidY ? 1.35 : 1);

        if (p.y > funnelBotY - 2) {
          spawnParticle(p, true);
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <section className="px-4 sm:px-6 py-20 border-b border-[#1e1e1e]">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[740px] mb-12">
          <div className="dt-eyebrow mb-3">{t.home.funnelEyebrow}</div>
          <h2 className="text-[32px] sm:text-[40px] font-medium leading-[1.18] tracking-[-0.02em] text-white">
            {t.home.funnelTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 4 interactive switches */}
          <div className="lg:col-span-6 space-y-3">
            {features.map((feat, idx) => {
              const active = activeId === feat.id;
              return (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => setActiveId(feat.id)}
                  onMouseEnter={() => setActiveId(feat.id)}
                  className={`w-full text-left rounded-[8px] border p-5 transition-colors cursor-pointer ${
                    active
                      ? "bg-[#141414] border-[#6798ff]"
                      : "bg-[#0a0a0a] border-[#1e1e1e] hover:border-[#313131]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.75px] text-[#6798ff]">
                      0{idx + 1} · {feat.tag}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        active ? "bg-[#6798ff]" : "bg-[#313131]"
                      }`}
                    />
                  </div>
                  <h3 className="text-[18px] font-medium tracking-[-0.015em] text-white mb-1.5">
                    {feat.title}
                  </h3>
                  <p className="text-[14px] leading-[1.57] text-[#a7a7a7]">
                    {feat.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Live Pixel Particle Funnel Canvas */}
          <div className="lg:col-span-6 dt-card p-5 sm:p-6 flex flex-col justify-between min-h-[380px] relative overflow-hidden">
            <div className="flex items-center justify-between z-10">
              <span className="font-mono text-[11px] uppercase tracking-[0.75px] text-[#a7a7a7]">
                ПОТОК ГОСТЕЙ → 5★ ОТЗЫВЫ
              </span>
              <span className="dt-tag text-[#6798ff]">60 FPS PARTICLE STREAM</span>
            </div>

            <div className="relative flex-1 w-full min-h-[310px]">
              <canvas ref={canvasRef} className="block w-full h-full" />
            </div>

            <div className="flex items-center justify-between border-t border-[#1e1e1e] pt-3 font-mono text-[11px] text-[#a7a7a7] z-10">
              <span>TAP NFC / SCAN QR</span>
              <span className="text-white">GOOGLE MAPS · TRIPADVISOR</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
