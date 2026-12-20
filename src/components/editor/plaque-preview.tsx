"use client";

import React, { useMemo, useRef } from "react";
import type { PrepressFontSet } from "@/lib/prepress/fonts";
import { computePlaqueLayout } from "@/lib/prepress/layout";
import type { PlaqueDesignConfig } from "@/types/plaque";

type MoveKey = "logoMm" | "headlineMm" | "subtitleMm" | "qrMm";

interface PlaquePreviewProps {
  onMove?: (key: MoveKey, x: number, y: number) => void;
  design: PlaqueDesignConfig;
  fonts: PrepressFontSet | null;
  url: string;
  plaqueNumber?: string | null;
  showGuides?: boolean;
  showGrid?: boolean;
  showPrintOverlay?: boolean;
  showRuler?: boolean;
  zoom?: number;
  compact?: boolean;
  fullscreen?: boolean;
}

const RULER_BAR_PX = 20;

export function PlaquePreview({
  design,
  onMove,
  fonts,
  url,
  plaqueNumber,
  showGuides = true,
  showGrid = false,
  showPrintOverlay = false,
  showRuler = false,
  zoom = 1,
  compact = false,
  fullscreen = false,
}: PlaquePreviewProps) {
  const drag = useRef<{ key: MoveKey; x: number; y: number; pointer: number } | null>(null);
  const layout = useMemo(() => {
    if (!fonts) return null;
    return computePlaqueLayout(design, fonts, {
      url,
      plaqueNumber,
      includeBleed: showPrintOverlay,
      includeCutContour: showPrintOverlay && design.showCutContour,
      includeCropMarks: showPrintOverlay && design.showCropMarks,
    });
  }, [design, fonts, url, plaqueNumber, showPrintOverlay]);

  if (!fonts || !layout) {
    return (
      <div className="w-full h-full min-h-[200px] flex items-center justify-center font-mono text-[11px] text-steel uppercase tracking-[0.04em]">
        ЗАГРУЖАЕМ ШРИФТЫ…
      </div>
    );
  }

  const maxDisplayWidth = compact
    ? 220
    : fullscreen
      ? 420
      : Math.round(360 * zoom);
  const maxDisplayHeight = compact
    ? 170
    : fullscreen
      ? 560
      : Math.round(500 * zoom);

  function draggable(key?: MoveKey) {
    if (!key || !onMove) return {};
    return {
      style: { cursor: "move", touchAction: "none" },
      pointerEvents: "bounding-box",
      onPointerDown(event: React.PointerEvent<SVGElement>) {
        const svg = event.currentTarget.ownerSVGElement!;
        const matrix = svg.getScreenCTM()!;
        svg.setPointerCapture(event.pointerId);
        drag.current = {
          key, pointer: event.pointerId,
          x: event.clientX / matrix.a - (design.elementOffsetsX?.[key] ?? 0),
          y: event.clientY / matrix.d - design.elementOffsetsY[key],
        };
      },
    };
  }

  function move(event: React.PointerEvent<SVGSVGElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId || !onMove) return;
    const matrix = event.currentTarget.getScreenCTM()!;
    const snap = (n: number) => Math.max(-20, Math.min(20, Math.round(n * 2) / 2));
    onMove(start.key, snap(event.clientX / matrix.a - start.x), snap(event.clientY / matrix.d - start.y));
  }

  const aspect = layout.pageWidthMm / layout.pageHeightMm;
  let renderW = maxDisplayWidth;
  let renderH = renderW / aspect;
  if (renderH > maxDisplayHeight) {
    renderH = maxDisplayHeight;
    renderW = renderH * aspect;
  }

  const pxW = Math.round(renderW);
  const pxH = Math.round(renderH);
  const showRulersNow = showRuler && !compact;

  const hLabelStepMm = layout.trimWidthMm >= 80 ? 20 : 10;
  const vLabelStepMm = layout.trimHeightMm >= 80 ? 20 : 10;

  const hTicksMm: number[] = [];
  for (let mm = 0; mm <= Math.floor(layout.trimWidthMm); mm += 5) {
    hTicksMm.push(mm);
  }
  const vTicksMm: number[] = [];
  for (let mm = 0; mm <= Math.floor(layout.trimHeightMm); mm += 5) {
    vTicksMm.push(mm);
  }

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <div
        className="relative flex flex-col"
        style={{
          paddingLeft: showRulersNow ? `${RULER_BAR_PX}px` : undefined,
          paddingTop: showRulersNow ? `${RULER_BAR_PX}px` : undefined,
        }}
      >
        {showRulersNow ? (
          <>
            {/* Top-left corner unit marker */}
            <div
              className="absolute top-0 left-0 flex items-center justify-center border-r border-b border-dashed border-graphite bg-void font-mono text-[8px] text-periwinkle"
              style={{ width: `${RULER_BAR_PX}px`, height: `${RULER_BAR_PX}px` }}
            >
              MM
            </div>

            {/* Horizontal mm ruler along top trim width */}
            <div
              className="absolute top-0 overflow-hidden border-b border-dashed border-graphite bg-void"
              style={{ left: `${RULER_BAR_PX}px`, width: `${pxW}px`, height: `${RULER_BAR_PX}px` }}
            >
              {hTicksMm.map((mm) => {
                const pct = ((layout.trimXMm + mm) / layout.pageWidthMm) * 100;
                const isMajor = mm % hLabelStepMm === 0;
                const isMid = mm % 10 === 0;
                const tickH = isMajor ? 8 : isMid ? 6 : 3;
                return (
                  <div
                    key={`ht-${mm}`}
                    className="absolute bottom-0"
                    style={{ left: `${pct}%` }}
                  >
                    <div
                      className={isMajor ? "bg-periwinkle" : "bg-graphite"}
                      style={{ width: "1px", height: `${tickH}px` }}
                    />
                    {isMajor && mm < layout.trimWidthMm - 4 ? (
                      <span className="absolute -top-2.5 left-1 font-mono text-[8px] leading-none text-ash">
                        {mm}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Vertical mm ruler along left trim height */}
            <div
              className="absolute left-0 overflow-hidden border-r border-dashed border-graphite bg-void"
              style={{ top: `${RULER_BAR_PX}px`, width: `${RULER_BAR_PX}px`, height: `${pxH}px` }}
            >
              {vTicksMm.map((mm) => {
                const pct = ((layout.trimYMm + mm) / layout.pageHeightMm) * 100;
                const isMajor = mm % vLabelStepMm === 0;
                const isMid = mm % 10 === 0;
                const tickW = isMajor ? 8 : isMid ? 6 : 3;
                return (
                  <div
                    key={`vt-${mm}`}
                    className="absolute right-0"
                    style={{ top: `${pct}%` }}
                  >
                    <div
                      className={isMajor ? "bg-periwinkle" : "bg-graphite"}
                      style={{ width: `${tickW}px`, height: "1px" }}
                    />
                    {isMajor && mm > 2 && mm < layout.trimHeightMm - 4 ? (
                      <span
                        className="absolute right-2.5 -top-1 font-mono text-[8px] leading-none text-ash"
                      >
                        {mm}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </>
        ) : null}

        <div
          className="relative transition-all duration-150"
          style={{
            width: `${pxW}px`,
            height: `${pxH}px`,
            backgroundImage: showGrid
              ? "radial-gradient(#4d4d4d 0.75px, transparent 0.75px)"
              : undefined,
            backgroundSize: showGrid ? "12px 12px" : undefined,
          }}
        >
          <svg
            onPointerMove={move}
            onLostPointerCapture={() => { drag.current = null; }}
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
                    {...draggable(item.id === "QRQuietZone" ? "qrMm" : item.moveKey)}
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
                    {...draggable("qrMm")}
                    d={item.svgPathD}
                    fill={item.fill}
                  />
                );
              }
              if (item.kind === "png-logo") {
                return (
                  <image
                    key={`png-${idx}`}
                    {...draggable("logoMm")}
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
                      {...draggable("logoMm")}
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
      </div>

      {!compact ? (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 font-mono text-[12px] uppercase tracking-[0.04em] text-steel">
          <span>
            После реза · {design.widthMm} × {design.heightMm} MM
          </span>
          {showPrintOverlay ? (
            <>
              <span>·</span>
              <span>
                С вылетами · {layout.pageWidthMm} × {layout.pageHeightMm} MM
              </span>
            </>
          ) : null}
          {showPrintOverlay && design.showCutContour ? (
            <>
              <span>·</span>
              <span className="text-periwinkle">Контур реза включён</span>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
