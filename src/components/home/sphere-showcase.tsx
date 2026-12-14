"use client";

import { useScroll } from "framer-motion";
import React, { useEffect, useRef } from "react";
import { useI18n } from "@/i18n/provider";
import { MEDIA } from "@/lib/media";

const STEP_IMAGES = [
  MEDIA.macro3mMounting,
  MEDIA.inlinePhoneNfcTap,
  MEDIA.personHoldingGoogle6x6,
  MEDIA.macroQrSharpness,
];

export function SphereShowcaseSection() {
  const { t } = useI18n();
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const scrollAngleRef = useRef(0);

  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      scrollAngleRef.current = latest * Math.PI * 2.2;
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    // Generate Fibonacci sphere lattice points
    const numPoints = 150;
    const points: { x: number; y: number; z: number }[] = [];
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < numPoints; i += 1) {
      const y = 1 - (i / (numPoints - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = (2 * Math.PI * i) / goldenRatio;
      points.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
      });
    }

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.min(parent.clientWidth || 280, 290);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const draw = () => {
      time += 0.0055;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const cx = w / 2;
      const cy = h / 2;
      const radius = w * 0.265;

      ctx.clearRect(0, 0, w, h);

      const angleY = time + scrollAngleRef.current;
      const angleX = 0.28 + Math.sin(time * 0.5) * 0.14;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      // Draw latitude wireframe rings
      ctx.strokeStyle = "rgba(103, 152, 255, 0.22)";
      ctx.lineWidth = 1;
      for (const lat of [-0.6, -0.3, 0, 0.3, 0.6]) {
        ctx.beginPath();
        const ringR = Math.sqrt(1 - lat * lat);
        for (let a = 0; a <= 36; a += 1) {
          const ang = (a / 36) * Math.PI * 2;
          const x0 = Math.cos(ang) * ringR;
          const y0 = lat;
          const z0 = Math.sin(ang) * ringR;

          const x1 = x0 * cosY - z0 * sinY;
          const z1 = x0 * sinY + z0 * cosY;
          const y2 = y0 * cosX - z1 * sinX;
          const z2 = y0 * sinX + z1 * cosX;

          const scale = 2.6 / (2.6 - z2);
          const px = cx + x1 * radius * scale;
          const py = cy + y2 * radius * scale;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Draw Fibonacci nodes
      for (const pt of points) {
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = pt.y * sinX + z1 * cosX;

        const scale = 2.6 / (2.6 - z2);
        const px = cx + x1 * radius * scale;
        const py = cy + y2 * radius * scale;
        const alpha = 0.22 + ((z2 + 1) / 2) * 0.78;

        ctx.fillStyle =
          z2 > 0.35
            ? `rgba(255, 255, 255, ${alpha})`
            : `rgba(103, 152, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, z2 > 0.2 ? 2.1 : 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="px-4 sm:px-6 py-24 border-b border-[#1e1e1e] dt-blueprint-grid"
    >
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Sticky 3D Sphere Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
          <div>
            <div className="dt-eyebrow mb-3">{t.home.sphereEyebrow}</div>
            <h2 className="text-[30px] sm:text-[38px] font-medium leading-[1.18] tracking-[-0.02em] text-white">
              {t.home.sphereTitle}
            </h2>
          </div>

          <div className="dt-card p-5 flex flex-col items-center justify-center bg-[#0a0a0a] overflow-hidden">
            <div className="w-full max-w-[290px] aspect-square flex items-center justify-center overflow-hidden mx-auto">
              <canvas ref={canvasRef} className="block max-w-full max-h-full" />
            </div>
            <div className="w-full pt-3 border-t border-[#1e1e1e] flex items-center justify-between font-mono text-[11px] text-[#a7a7a7]">
              <span>NFC RF FIELD · 13.56 MHZ</span>
              <span className="text-[#6798ff]">ISO 14443-A</span>
            </div>
          </div>
        </div>

        {/* Right Scrollable Real Photo Step Cards */}
        <div className="lg:col-span-7 space-y-8">
          {t.home.sphereSteps.map((step, idx) => {
            const media = STEP_IMAGES[idx] ?? MEDIA.macro3mMounting;
            return (
              <div key={step.num} className="dt-card overflow-hidden">
                <div className="relative aspect-video bg-black border-b border-[#1e1e1e]">
                  <img
                    src={media.src}
                    alt={step.title}
                    className={`w-full h-full ${
                      idx === 1 ? "object-contain p-4" : "object-cover"
                    }`}
                  />
                  <div className="absolute top-3 left-3 dt-tag bg-[#0a0a0a]/90 text-[#6798ff] border-[#313131]">
                    {step.num} · {step.metricLabel}: {step.metricValue}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-[22px] font-medium tracking-[-0.02em] text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-[15px] leading-[1.58] text-[#a7a7a7]">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
