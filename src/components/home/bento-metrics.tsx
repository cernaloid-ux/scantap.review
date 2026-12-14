"use client";

import { Clock, TrendingUp, Truck } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/provider";

function AnimatedMetricValue({ targetLabel }: { targetLabel: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Extract integer if +310% -> count up from 0 to 310 smoothly
  const [display, setDisplay] = useState(targetLabel);
  useEffect(() => {
    if (!visible) return;
    const match = targetLabel.match(/^(\+?)(\d+)(.*)$/);
    if (!match) {
      return;
    }
    const prefix = match[1];
    const targetNum = parseInt(match[2], 10);
    const suffix = match[3];
    if (targetNum === 0) {
      return;
    }

    const start = performance.now();
    const duration = 900;
    let raf = 0;

    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(`${prefix}${Math.round(targetNum * eased)}${suffix}`);
      if (p < 1) raf = requestAnimationFrame(frame);
      else setDisplay(targetLabel);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [visible, targetLabel]);

  return (
    <div
      ref={ref}
      className="text-[40px] sm:text-[46px] font-medium leading-[1.08] tracking-[-0.03em] text-white font-mono"
    >
      {visible ? display : targetLabel}
    </div>
  );
}

export function BentoMetricsSection() {
  const { t } = useI18n();
  const icons = [TrendingUp, Clock, Truck];

  return (
    <section className="px-4 sm:px-6 py-24 border-b border-[#1e1e1e]">
      <div className="max-w-[1200px] mx-auto">
        <div className="dt-eyebrow mb-6">{t.home.bentoEyebrow}</div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Electric Blue Dovetail Quote Card */}
          <div className="lg:col-span-5 rounded-[8px] bg-[#1d3aff] border border-[#6798ff]/50 p-7 sm:p-8 flex flex-col justify-between gap-8 text-white">
            <blockquote className="text-[20px] sm:text-[22px] font-medium leading-[1.35] tracking-[-0.02em]">
              {t.home.bentoQuote}
            </blockquote>

            <div className="pt-4 border-t border-white/20">
              <div className="text-[15px] font-semibold">{t.home.bentoAuthor}</div>
              <div className="text-[13px] text-white/80">{t.home.bentoRole}</div>
            </div>
          </div>

          {/* Charcoal 3-Metric Stat Grid Card */}
          <div className="lg:col-span-7 dt-card p-7 sm:p-8 flex flex-col justify-center">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {t.home.bentoMetrics.map((metric, idx) => {
                const Icon = icons[idx] ?? TrendingUp;
                return (
                  <div key={metric.label} className="space-y-3">
                    <Icon size={22} className="text-[#6798ff]" />
                    <AnimatedMetricValue targetLabel={metric.value} />
                    <div>
                      <div className="text-[15px] font-medium text-white">
                        {metric.label}
                      </div>
                      <p className="text-[13px] leading-[1.5] text-[#a7a7a7] mt-1">
                        {metric.caption}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
