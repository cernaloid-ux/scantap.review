"use client";

import React, { useMemo, useState } from "react";

export interface DailyScanPoint {
  date: string;
  label: string;
  count: number;
}

export interface DeviceBreakdownPoint {
  deviceType: "ios" | "android" | "desktop" | "other";
  count: number;
}

export interface TopPlaquePoint {
  code: string;
  scanCount: number;
}

interface VenueAnalyticsProps {
  dailyScans: DailyScanPoint[];
  deviceBreakdown: DeviceBreakdownPoint[];
  topPlaques: TopPlaquePoint[];
  directScans: number;
  totalScans: number;
}

const DEVICE_LABELS: Record<DeviceBreakdownPoint["deviceType"], string> = {
  ios: "iOS (iPhone/iPad)",
  android: "Android",
  desktop: "Desktop",
  other: "Other / Bot",
};

export function VenueAnalytics({
  dailyScans,
  deviceBreakdown,
  topPlaques,
  directScans,
  totalScans,
}: VenueAnalyticsProps) {
  const [range, setRange] = useState<14 | 30>(14);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const visibleSeries = useMemo(() => {
    return dailyScans.slice(-range);
  }, [dailyScans, range]);

  const periodTotal = useMemo(
    () => visibleSeries.reduce((acc, p) => acc + p.count, 0),
    [visibleSeries]
  );

  const maxCount = useMemo(() => {
    return Math.max(1, ...visibleSeries.map((p) => p.count));
  }, [visibleSeries]);

  const chartCoords = useMemo(() => {
    const W = 560;
    const H = 140;
    const padX = 10;
    const padY = 14;
    const innerW = W - padX * 2;
    const innerH = H - padY * 2;
    const len = visibleSeries.length;

    return visibleSeries.map((pt, idx) => {
      const x =
        len <= 1 ? padX + innerW / 2 : padX + (idx / (len - 1)) * innerW;
      const y = padY + innerH - (pt.count / maxCount) * innerH;
      return { ...pt, x, y };
    });
  }, [visibleSeries, maxCount]);

  const polylinePoints = chartCoords
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const deviceTotal = useMemo(
    () => deviceBreakdown.reduce((acc, d) => acc + d.count, 0),
    [deviceBreakdown]
  );

  const hoveredPoint =
    hoveredIdx !== null ? chartCoords[hoveredIdx] ?? null : null;

  return (
    <section className="bg-carbon index-dashed-void p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed border-void pb-3">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-periwinkle">
            SCAN TELEMETRY · BLUEPRINT ANALYTICS
          </div>
          <p className="text-[12px] text-steel mt-0.5">
            Всего переходов: <span className="text-paper font-mono">{totalScans}</span>{" "}
            · За {range} дней:{" "}
            <span className="text-paper font-mono">{periodTotal}</span>
          </p>
        </div>

        <div className="inline-flex border border-dashed border-graphite bg-void p-0.5 self-start sm:self-auto">
          {([14, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => {
                setRange(days);
                setHoveredIdx(null);
              }}
              className={`px-3 py-1 font-mono text-[10px] uppercase cursor-pointer ${
                range === days
                  ? "bg-carbon text-paper"
                  : "text-steel hover:text-paper"
              }`}
            >
              {days} дней
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Blueprint SVG Line Chart */}
        <div className="lg:col-span-7 bg-void border border-dashed border-graphite p-4 space-y-3">
          <div className="flex items-center justify-between font-mono text-[10px] text-steel">
            <span>
              {hoveredPoint
                ? `${hoveredPoint.label}: ${hoveredPoint.count} сканов`
                : `ПИК ЗА ПЕРИОД: ${maxCount} / ДЕНЬ`}
            </span>
            <span>{visibleSeries[0]?.label} — {visibleSeries[visibleSeries.length - 1]?.label}</span>
          </div>

          <svg
            viewBox="0 0 560 140"
            className="w-full h-[140px] overflow-visible"
            role="img"
            aria-label="График сканирований"
          >
            {/* Horizontal dashed grid lines */}
            {[14, 70, 126].map((gy) => (
              <line
                key={gy}
                x1={10}
                y1={gy}
                x2={550}
                y2={gy}
                stroke="#262626"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            ))}

            {/* Polyline trace */}
            {chartCoords.length > 1 ? (
              <polyline
                fill="none"
                stroke="#7089BA"
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={polylinePoints}
              />
            ) : null}

            {/* Interactive Data Nodes */}
            {chartCoords.map((pt, idx) => (
              <g
                key={pt.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <circle cx={pt.x} cy={pt.y} r={9} fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === idx ? 4 : pt.count > 0 ? 2.5 : 1.5}
                  fill={
                    hoveredIdx === idx
                      ? "#FFFFFF"
                      : pt.count > 0
                        ? "#7089BA"
                        : "#4D4D4D"
                  }
                />
              </g>
            ))}
          </svg>
        </div>

        {/* Device OS Breakdown & Top Plaques */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="bg-void border border-dashed border-graphite p-4 space-y-2.5">
            <div className="font-mono text-[10px] uppercase text-steel">
              УСТРОЙСТВА (ПО ЛОГУ)
            </div>
            {deviceTotal === 0 ? (
              <div className="font-mono text-[11px] text-steel">
                События появятся после первых переходов.
              </div>
            ) : (
              <div className="space-y-2">
                {deviceBreakdown.map((d) => {
                  const pct =
                    deviceTotal > 0 ? Math.round((d.count / deviceTotal) * 100) : 0;
                  return (
                    <div key={d.deviceType} className="space-y-1">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-ash">
                          {DEVICE_LABELS[d.deviceType]}
                        </span>
                        <span className="text-paper tabular-nums">
                          {d.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1 bg-carbon overflow-hidden">
                        <div
                          className="h-full bg-periwinkle"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-void border border-dashed border-graphite p-4 space-y-2">
            <div className="font-mono text-[10px] uppercase text-steel">
              ТОП ТАБЛИЧЕК
            </div>
            {topPlaques.length === 0 && directScans === 0 ? (
              <div className="font-mono text-[11px] text-steel">
                Переходов пока не зафиксировано.
              </div>
            ) : (
              <div className="space-y-1.5 font-mono text-[11px]">
                {topPlaques.slice(0, 5).map((p) => (
                  <div
                    key={p.code}
                    className="flex items-center justify-between border-b border-dashed border-carbon pb-1 last:border-b-0 last:pb-0"
                  >
                    <span className="text-periwinkle">#{p.code}</span>
                    <span className="text-paper tabular-nums">
                      {p.scanCount} сканов
                    </span>
                  </div>
                ))}
                {directScans > 0 ? (
                  <div className="flex items-center justify-between pt-1 border-t border-dashed border-carbon text-steel">
                    <span>Прямой URL (общий)</span>
                    <span className="text-paper tabular-nums">{directScans}</span>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
