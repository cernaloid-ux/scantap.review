"use client";

import React, { useMemo } from "react";
import type { PrepressFontSet } from "@/lib/prepress/fonts";
import { computePlaqueLayout } from "@/lib/prepress/layout";
import type { PlaqueDesignConfig } from "@/types/plaque";

interface PlaquePreviewProps {
  design: PlaqueDesignConfig;
  fonts: PrepressFontSet | null;
  url: string;
  plaqueNumber?: string | null;
  showGuides?: boolean;
  showGrid?: boolean;
  zoom?: number;
  compact?: boolean;
}

export function PlaquePreview({
  design,
  fonts,
  url,
  plaqueNumber,
  showGuides = true,
  showGrid = false,
  zoom = 1,
  compact = false,
}: PlaquePreviewProps) {
  const layout = useMemo(() => {
    if (!fonts) return null;
    return computePlaqueLayout(design, fonts, { url, plaqueNumber });
  }, [design, fonts, url, plaqueNumber]);

  if (!fonts || !layout) {
    return (
      <div className="w-full h-full min-h-[200px] flex items-center justify-center font-mono text-[11px] text-steel uppercase tracking-[0.04em]">
        LOADING VECTOR FONTS...
      </div>
    );
  }

  const maxDisplayWidth = compact ? 220 : Math.round(360 * zoom);
  const maxDisplayHeight = compact ? 180 : Math.round(520 * zoom);

  const aspect = layout.pageWidthMm / layout.pageHeightMm;
  let renderW = maxDisplayWidth;
  let renderH = renderW / aspect;
  if (renderH > maxDisplayHeight) {
    renderH = maxDisplayHeight;
    renderW = renderH * aspect;
  }

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <div
        className="relative transition-all duration-150"
        style={{
          width: `${Math.round(renderW)}px`,
          height: `${Math.round(renderH)}px`,
          backgroundImage: showGrid
            ? "radial-gradient(#4d4d4d 0.75px, transparent 0.75px)"
            : undefined,
          backgroundSize: showGrid ? "12px 12px" : undefined,
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${layout.pageWidthMm} ${layout.pageHeightMm}`}
          xmlns="http://www.w3.org/2000/svg"
          className="block w-full h-full"
        >
          {layout.primitives.map((item, idx) => {
            if (item.kind === "path") {
              return (
                <path
                  key={`p-${idx}`}
                  d={item.d}
                  fill={item.fill ?? "none"}
                  stroke={item.stroke}
                  strokeWidth={item.strokeWidthMm}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            }
            if (item.kind === "qr") {
              return (
                <path
                  key={`qr-${idx}`}
                  d={item.svgPathD}
                  fill={item.fill}
                />
              );
            }
            if (item.kind === "png-logo") {
              return (
                <image
                  key={`png-${idx}`}
                  x={item.xMm}
                  y={item.yMm}
                  width={item.widthMm}
                  height={item.heightMm}
                  href={item.dataUrl}
                  preserveAspectRatio="xMidYMid meet"
                />
              );
            }
            if (item.kind === "svg-logo") {
              const vb = item.parsed.viewBox;
              const scaleX = item.widthMm / vb.width;
              const scaleY = item.heightMm / vb.height;
              const uniform = Math.min(scaleX, scaleY);
              const tx =
                item.xMm +
                (item.widthMm - vb.width * uniform) / 2 -
                vb.x * uniform;
              const ty =
                item.yMm +
                (item.heightMm - vb.height * uniform) / 2 -
                vb.y * uniform;

              if (item.parsed.shapes.length > 0) {
                return (
                  <g
                    key={`svg-${idx}`}
                    transform={`translate(${tx}, ${ty}) scale(${uniform})`}
                  >
                    {item.parsed.shapes.map((s, sIdx) => (
                      <path
                        key={`s-${sIdx}`}
                        d={s.d}
                        fill={s.fill ?? "none"}
                        stroke={s.stroke}
                        strokeWidth={s.strokeWidth}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                  </g>
                );
              }
              return null;
            }
            return null;
          })}

          {showGuides ? (
            <g pointerEvents="none">
              <line
                x1={layout.guides.centerXMm}
                y1={0}
                x2={layout.guides.centerXMm}
                y2={layout.pageHeightMm}
                stroke="#7089BA"
                strokeWidth={0.3}
                strokeDasharray="1.5 1.5"
              />
              <line
                x1={0}
                y1={layout.guides.centerYMm}
                x2={layout.pageWidthMm}
                y2={layout.guides.centerYMm}
                stroke="#7089BA"
                strokeWidth={0.3}
                strokeDasharray="1.5 1.5"
              />
              <rect
                x={layout.guides.safeLeftMm}
                y={layout.guides.safeTopMm}
                width={layout.guides.safeRightMm - layout.guides.safeLeftMm}
                height={layout.guides.safeBottomMm - layout.guides.safeTopMm}
                fill="none"
                stroke="#7089BA"
                strokeWidth={0.25}
                strokeDasharray="1 1.5"
              />
            </g>
          ) : null}
        </svg>
      </div>

      {!compact ? (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 font-mono text-[10px] uppercase tracking-[0.04em] text-steel">
          <span>
            TRIM: {design.widthMm} × {design.heightMm} MM
          </span>
          <span>·</span>
          <span>
            PAGE (+BLEED): {layout.pageWidthMm} × {layout.pageHeightMm} MM
          </span>
          {design.showCutContour ? (
            <>
              <span>·</span>
              <span className="text-periwinkle">CUTCONTOUR ON</span>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
