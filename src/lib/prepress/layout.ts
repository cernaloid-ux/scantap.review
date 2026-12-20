import type { PlaqueAlignment, PlaqueDesignConfig } from "@/types/plaque";
import {
  measureTextWidthMm,
  textLineToPathData,
  wrapTextLines,
  type PrepressFontSet,
} from "./fonts";
import { createVectorQr } from "./qr";
import { parseAndSanitizeSvgLogo, type ParsedSvgLogo } from "./svg-sanitize";

export interface VectorPathPrimitive {
  kind: "path";
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidthMm?: number;
  id?: string;
  moveKey?: "headlineMm" | "subtitleMm";
}

export interface VectorRectGroupPrimitive {
  kind: "qr";
  runs: { x: number; y: number; w: number; h: number }[];
  svgPathD: string;
  fill: string;
}

export interface LogoImagePrimitive {
  kind: "png-logo";
  dataUrl: string;
  xMm: number;
  yMm: number;
  widthMm: number;
  heightMm: number;
}

export interface LogoSvgPrimitive {
  kind: "svg-logo";
  parsed: ParsedSvgLogo;
  xMm: number;
  yMm: number;
  widthMm: number;
  heightMm: number;
}

export type PlaquePrimitive =
  | VectorPathPrimitive
  | VectorRectGroupPrimitive
  | LogoImagePrimitive
  | LogoSvgPrimitive;

export interface PlaqueComputedLayout {
  pageWidthMm: number;
  pageHeightMm: number;
  trimXMm: number;
  trimYMm: number;
  trimWidthMm: number;
  trimHeightMm: number;
  cornerRadiusMm: number;
  bleedMm: number;
  primitives: PlaquePrimitive[];
  guides: {
    centerXMm: number;
    centerYMm: number;
    safeLeftMm: number;
    safeRightMm: number;
    safeTopMm: number;
    safeBottomMm: number;
  };
}

function fmt(n: number): string {
  return Number(n.toFixed(4)).toString();
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function alignedX(
  align: PlaqueAlignment,
  safeLeft: number,
  safeRight: number,
  itemWidth: number
): number {
  if (align === "left") return safeLeft;
  if (align === "right") return safeRight - itemWidth;
  return (safeLeft + safeRight) / 2 - itemWidth / 2;
}

export function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  if (rad <= 0.01) {
    return `M${fmt(x)} ${fmt(y)}h${fmt(w)}v${fmt(h)}h${fmt(-w)}Z`;
  }
  return [
    `M${fmt(x + rad)} ${fmt(y)}`,
    `h${fmt(w - 2 * rad)}`,
    `a${fmt(rad)} ${fmt(rad)} 0 0 1 ${fmt(rad)} ${fmt(rad)}`,
    `v${fmt(h - 2 * rad)}`,
    `a${fmt(rad)} ${fmt(rad)} 0 0 1 ${fmt(-rad)} ${fmt(rad)}`,
    `h${fmt(-(w - 2 * rad))}`,
    `a${fmt(rad)} ${fmt(rad)} 0 0 1 ${fmt(-rad)} ${fmt(-rad)}`,
    `v${fmt(-(h - 2 * rad))}`,
    `a${fmt(rad)} ${fmt(rad)} 0 0 1 ${fmt(rad)} ${fmt(-rad)}Z`,
  ].join("");
}

/**
 * Generates explicit dashed vector line segments along a rectangle perimeter
 * so CorelDRAW X4/X5 and pdf-lib render identical dashed blueprint borders.
 */
function dashedRectSegmentsPath(
  x: number,
  y: number,
  w: number,
  h: number,
  dashMm = 2.2,
  gapMm = 1.8
): string {
  const step = dashMm + gapMm;
  const parts: string[] = [];

  for (let dx = 0; dx < w; dx += step) {
    const len = Math.min(dashMm, w - dx);
    parts.push(`M${fmt(x + dx)} ${fmt(y)}h${fmt(len)}`);
    parts.push(`M${fmt(x + dx)} ${fmt(y + h)}h${fmt(len)}`);
  }
  for (let dy = 0; dy < h; dy += step) {
    const len = Math.min(dashMm, h - dy);
    parts.push(`M${fmt(x)} ${fmt(y + dy)}v${fmt(len)}`);
    parts.push(`M${fmt(x + w)} ${fmt(y + dy)}v${fmt(len)}`);
  }

  return parts.join("");
}

/**
 * 5-pointed star path centered at (cx, cy) with outer radius R.
 */
function starPath(cx: number, cy: number, outerR: number): string {
  const innerR = outerR * 0.4;
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    pts.push(`${i === 0 ? "M" : "L"}${fmt(px)} ${fmt(py)}`);
  }
  pts.push("Z");
  return pts.join("");
}

function circlePath(cx: number, cy: number, r: number): string {
  const rad = Math.max(0.05, r);
  return `M${fmt(cx - rad)} ${fmt(cy)}a${fmt(rad)} ${fmt(rad)} 0 1 0 ${fmt(rad * 2)} 0a${fmt(rad)} ${fmt(rad)} 0 1 0 ${fmt(-rad * 2)} 0Z`;
}

/**
 * Clean geometric TripAdvisor owl emblem rendered via flat CorelDRAW-safe vector fills.
 */
function buildTripAdvisorOwlPaths(
  x: number,
  y: number,
  size: number,
  owlColor: string,
  cutoutColor: string
): VectorPathPrimitive[] {
  const w = size * 1.48;
  const h = size;
  const eyeY = y + h * 0.56;
  const lx = x + w * 0.28;
  const rx = x + w * 0.72;
  const rOuter = h * 0.36;
  const rInner = h * 0.22;
  const rPupil = h * 0.1;

  const midX = x + w * 0.5;
  const browTop = y + h * 0.08;
  const browBot = y + h * 0.25;

  return [
    // Brow arch + ear tips bridging both eyes
    {
      kind: "path",
      fill: owlColor,
      d: `M${fmt(x + w * 0.06)} ${fmt(y + h * 0.22)}L${fmt(x + w * 0.26)} ${fmt(browTop + h * 0.06)}Q${fmt(midX)} ${fmt(browTop)} ${fmt(x + w * 0.74)} ${fmt(browTop + h * 0.06)}L${fmt(x + w * 0.94)} ${fmt(y + h * 0.22)}L${fmt(x + w * 0.84)} ${fmt(browBot + h * 0.12)}Q${fmt(midX)} ${fmt(browBot)} ${fmt(x + w * 0.16)} ${fmt(browBot + h * 0.12)}Z`,
    },
    // Center triangular beak
    {
      kind: "path",
      fill: owlColor,
      d: `M${fmt(midX - w * 0.07)} ${fmt(y + h * 0.62)}L${fmt(midX + w * 0.07)} ${fmt(y + h * 0.62)}L${fmt(midX)} ${fmt(y + h * 0.92)}Z`,
    },
    // Twin eye rings + pupils
    { kind: "path", fill: owlColor, d: circlePath(lx, eyeY, rOuter) },
    { kind: "path", fill: owlColor, d: circlePath(rx, eyeY, rOuter) },
    { kind: "path", fill: cutoutColor, d: circlePath(lx, eyeY, rInner) },
    { kind: "path", fill: cutoutColor, d: circlePath(rx, eyeY, rInner) },
    { kind: "path", fill: owlColor, d: circlePath(lx, eyeY, rPupil) },
    { kind: "path", fill: owlColor, d: circlePath(rx, eyeY, rPupil) },
  ];
}

function buildRatingBadgePrimitives(
  design: PlaqueDesignConfig,
  bh: number,
  align: PlaqueAlignment,
  safeLeft: number,
  safeRight: number,
  by: number,
  wideGap: boolean
): VectorPathPrimitive[] {
  const result: VectorPathPrimitive[] = [];
  const showG = design.showGoogleIcon;
  const showTA = Boolean(design.showTripAdvisorIcon) && !showG;
  const iconW = showG ? bh : showTA ? bh * 1.48 : 0;

  const starR = bh * 0.35;
  const starStep = wideGap ? starR * 2.35 : starR * 2.2;
  const starsW = design.showStars ? starR * 2 + 4 * starStep : 0;
  const innerGap =
    iconW > 0 && starsW > 0
      ? wideGap
        ? Math.max(2, bh * 0.4)
        : 2
      : 0;
  const totalW = iconW + innerGap + starsW;

  let bx = alignedX(align, safeLeft, safeRight, totalW);
  if (showG) {
    result.push(...buildGoogleGPaths(bx, by, bh));
    bx += iconW + innerGap;
  } else if (showTA) {
    result.push(
      ...buildTripAdvisorOwlPaths(
        bx,
        by,
        bh,
        design.accentColor,
        design.backgroundColor
      )
    );
    bx += iconW + innerGap;
  }

  if (design.showStars) {
    for (let i = 0; i < 5; i += 1) {
      const cx = bx + starR + i * starStep;
      const cy = by + bh / 2;
      if (showTA) {
        result.push({
          kind: "path",
          fill: design.accentColor,
          d: circlePath(cx, cy, starR * 0.92),
        });
        result.push({
          kind: "path",
          fill: design.backgroundColor,
          d: circlePath(cx, cy, starR * 0.62),
        });
        result.push({
          kind: "path",
          fill: design.accentColor,
          d: circlePath(cx, cy, starR * 0.4),
        });
      } else {
        result.push({
          kind: "path",
          fill: design.accentColor,
          d: starPath(cx, cy, starR),
        });
      }
    }
  }

  return result;
}

/**
 * Builds clean flat vector paths for the Google "G" emblem inside [x, x+size] x [y, y+size].
 * Uses 4 explicit HEX fills without masks, gradients, or transparency for CorelDRAW X4/X5 safety.
 */
function buildGoogleGPaths(
  x: number,
  y: number,
  size: number
): VectorPathPrimitive[] {
  const s = size / 24;
  const tx = (vx: number) => fmt(x + vx * s);
  const ty = (vy: number) => fmt(y + vy * s);

  return [
    {
      kind: "path",
      fill: "#4285F4",
      d: `M${tx(22.56)} ${ty(12.25)}C${tx(22.56)} ${ty(11.47)} ${tx(22.49)} ${ty(10.72)} ${tx(22.36)} ${ty(10)}H${tx(12)}V${ty(14.26)}H${tx(17.92)}C${tx(17.66)} ${ty(15.63)} ${tx(16.88)} ${ty(16.79)} ${tx(15.71)} ${ty(17.57)}V${ty(20.34)}H${tx(19.28)}C${tx(21.36)} ${ty(18.42)} ${tx(22.56)} ${ty(15.6)} ${tx(22.56)} ${ty(12.25)}Z`,
    },
    {
      kind: "path",
      fill: "#34A853",
      d: `M${tx(12)} ${ty(23)}C${tx(14.97)} ${ty(23)} ${tx(17.46)} ${ty(22.02)} ${tx(19.28)} ${ty(20.34)}L${tx(15.71)} ${ty(17.57)}C${tx(14.73)} ${ty(18.23)} ${tx(13.48)} ${ty(18.63)} ${tx(12)} ${ty(18.63)}C${tx(9.14)} ${ty(18.63)} ${tx(6.71)} ${ty(16.7)} ${tx(5.84)} ${ty(14.1)}H${tx(2.18)}V${ty(16.94)}C${tx(3.99)} ${ty(20.53)} ${tx(7.7)} ${ty(23)} ${tx(12)} ${ty(23)}Z`,
    },
    {
      kind: "path",
      fill: "#FBBC05",
      d: `M${tx(5.84)} ${ty(14.09)}C${tx(5.62)} ${ty(13.43)} ${tx(5.49)} ${ty(12.73)} ${tx(5.49)} ${ty(12)}C${tx(5.49)} ${ty(11.27)} ${tx(5.62)} ${ty(10.57)} ${tx(5.84)} ${ty(9.91)}V${ty(7.07)}H${tx(2.18)}C${tx(1.43)} ${ty(8.55)} ${tx(1)} ${ty(10.22)} ${tx(1)} ${ty(12)}C${tx(1)} ${ty(13.78)} ${tx(1.43)} ${ty(15.45)} ${tx(2.18)} ${ty(16.93)}L${tx(5.84)} ${ty(14.09)}Z`,
    },
    {
      kind: "path",
      fill: "#EA4335",
      d: `M${tx(12)} ${ty(5.38)}C${tx(13.62)} ${ty(5.38)} ${tx(15.06)} ${ty(5.94)} ${tx(16.21)} ${ty(7.02)}L${tx(19.36)} ${ty(3.87)}C${tx(17.45)} ${ty(2.09)} ${tx(14.97)} ${ty(1)} ${tx(12)} ${ty(1)}C${tx(7.7)} ${ty(1)} ${tx(3.99)} ${ty(3.47)} ${tx(2.18)} ${ty(7.07)}L${tx(5.84)} ${ty(9.91)}C${tx(6.71)} ${ty(7.31)} ${tx(9.14)} ${ty(5.38)} ${tx(12)} ${ty(5.38)}Z`,
    },
  ];
}

/**
 * Builds crisp contactless NFC wave strokes + tap circle in millimeter space.
 */
function buildNfcSymbolPaths(
  cx: number,
  cy: number,
  sizeMm: number,
  color: string
): VectorPathPrimitive[] {
  const r1 = sizeMm * 0.14;
  const r2 = sizeMm * 0.27;
  const r3 = sizeMm * 0.4;
  const strokeW = Math.max(0.45, sizeMm * 0.085);
  const ox = cx - sizeMm * 0.18;

  const arc = (r: number) => {
    const a = (50 * Math.PI) / 180;
    const x1 = ox + Math.cos(-a) * r;
    const y1 = cy + Math.sin(-a) * r;
    const x2 = ox + Math.cos(a) * r;
    const y2 = cy + Math.sin(a) * r;
    return `M${fmt(x1)} ${fmt(y1)}A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x2)} ${fmt(y2)}`;
  };

  return [
    {
      kind: "path",
      d: `M${fmt(ox - r1 * 0.55)} ${fmt(cy)}a${fmt(r1 * 0.55)} ${fmt(r1 * 0.55)} 0 1 0 ${fmt(r1 * 1.1)} 0a${fmt(r1 * 0.55)} ${fmt(r1 * 0.55)} 0 1 0 ${fmt(-r1 * 1.1)} 0Z`,
      fill: color,
    },
    { kind: "path", d: arc(r1 * 1.35), stroke: color, strokeWidthMm: strokeW },
    { kind: "path", d: arc(r2 * 1.25), stroke: color, strokeWidthMm: strokeW },
    { kind: "path", d: arc(r3 * 1.18), stroke: color, strokeWidthMm: strokeW },
  ];
}

function buildBrandCornerMarkPaths(
  x: number,
  y: number,
  size: number,
  color: string,
  accent: string
): VectorPathPrimitive[] {
  const s = size / 24;
  const sw = Math.max(0.25, 1.8 * s);
  const px = (n: number) => fmt(x + n * s);
  const py = (n: number) => fmt(y + n * s);
  return [
    {
      kind: "path",
      stroke: color,
      strokeWidthMm: sw,
      d: `M${px(3)} ${py(8)}V${py(4)}H${px(8)}M${px(16)} ${py(3)}H${px(21)}V${py(8)}M${px(21)} ${py(16)}V${py(21)}H${px(16)}M${px(8)} ${py(21)}H${px(3)}V${py(16)}`,
    },
    {
      kind: "path",
      stroke: accent,
      strokeWidthMm: sw,
      d: `M${px(9.5)} ${py(14.5)}A${fmt(5 * s)} ${fmt(5 * s)} 0 0 1 ${px(14.5)} ${py(9.5)}`,
    },
    {
      kind: "path",
      fill: accent,
      d: `M${px(12.5)} ${py(14.5)}a${fmt(2 * s)} ${fmt(2 * s)} 0 1 0 ${fmt(4 * s)} 0a${fmt(2 * s)} ${fmt(2 * s)} 0 1 0 ${fmt(-4 * s)} 0Z`,
    },
  ];
}

function buildCropMarkPaths(
  trimX: number,
  trimY: number,
  trimW: number,
  trimH: number,
  bleedMm: number,
  color: string
): VectorPathPrimitive[] {
  const offset = Math.max(0.8, Math.min(1.5, bleedMm * 0.45));
  const len = Math.max(2.5, Math.min(5, bleedMm + 2));
  const sw = 0.2;

  const corners = [
    { x: trimX, y: trimY, dx: -1, dy: -1 },
    { x: trimX + trimW, y: trimY, dx: 1, dy: -1 },
    { x: trimX, y: trimY + trimH, dx: -1, dy: 1 },
    { x: trimX + trimW, y: trimY + trimH, dx: 1, dy: 1 },
  ];

  const segments: string[] = [];
  for (const c of corners) {
    segments.push(
      `M${fmt(c.x + c.dx * offset)} ${fmt(c.y)}h${fmt(c.dx * len)}`
    );
    segments.push(
      `M${fmt(c.x)} ${fmt(c.y + c.dy * offset)}v${fmt(c.dy * len)}`
    );
  }

  return [
    {
      kind: "path",
      d: segments.join(""),
      stroke: color,
      strokeWidthMm: sw,
      id: "CropMarks",
    },
  ];
}

export function computePlaqueLayout(
  design: PlaqueDesignConfig,
  fonts: PrepressFontSet,
  options: {
    url: string;
    plaqueNumber?: string | null;
    includeBleed?: boolean;
    includeCutContour?: boolean;
    includeCropMarks?: boolean;
  }
): PlaqueComputedLayout {
  const widthMm = clamp(design.widthMm || 100, 40, 400);
  const heightMm = clamp(design.heightMm || 150, 40, 400);
  const includeBleed = options.includeBleed ?? true;
  const bleedMm = includeBleed ? clamp(design.bleedMm ?? 2, 0, 10) : 0;
  const cornerRadiusMm = clamp(
    design.cornerRadiusMm ?? 5,
    0,
    Math.min(widthMm, heightMm) / 2
  );

  const pageWidthMm = widthMm + bleedMm * 2;
  const pageHeightMm = heightMm + bleedMm * 2;
  const trimX = bleedMm;
  const trimY = bleedMm;

  const primitives: PlaquePrimitive[] = [];

  // 1. Background surface (bleeds all the way to page edges)
  primitives.push({
    kind: "path",
    id: "Background",
    d: roundedRectPath(
      0,
      0,
      pageWidthMm,
      pageHeightMm,
      bleedMm > 0 ? 0 : cornerRadiusMm
    ),
    fill: design.backgroundColor,
  });

  // Optional Blueprint dashed border inside trim
  if (design.showBlueprintBorder) {
    const inset = Math.max(3, Math.min(5, widthMm * 0.035));
    primitives.push({
      kind: "path",
      id: "BlueprintBorder",
      d: dashedRectSegmentsPath(
        trimX + inset,
        trimY + inset,
        widthMm - inset * 2,
        heightMm - inset * 2,
        2.2,
        1.8
      ),
      stroke: design.accentColor,
      strokeWidthMm: 0.3,
    });
  }

  const isCircle = cornerRadiusMm >= Math.min(widthMm, heightMm) * 0.4;
  const sideMargin = isCircle
    ? clamp(widthMm * 0.135, 6, 16)
    : clamp(widthMm * 0.085, 4.5, 14);
  const safeLeft = trimX + sideMargin;
  const safeRight = trimX + widthMm - sideMargin;
  const safeWidth = safeRight - safeLeft;

  const offsets = design.elementOffsetsY ?? {
    logoMm: 0,
    badgeMm: 0,
    headlineMm: 0,
    qrMm: 0,
    subtitleMm: 0,
    brandMm: 0,
  };
  const dx = design.elementOffsetsX ?? {};
  // Keep moved content inside the trim, including on a multi-plaque sheet.
  function movedX(x: number, width: number, offset = 0) {
    return clamp(x + offset, trimX, trimX + widthMm - width);
  }
  function movedY(y: number, height: number, offset = 0) {
    return clamp(y + offset, trimY, trimY + heightMm - height);
  }
  const aligns = design.elementAlignments ?? {};

  const badgeScale = clamp(design.badgeScale ?? 1, 0.6, 1.5);
  const headlineScale = clamp(design.headlineScale ?? 1, 0.6, 1.5);
  const subtitleScale = clamp(design.subtitleScale ?? 1, 0.6, 1.5);
  const brandScale = clamp(design.brandScale ?? 1, 0.6, 1.5);

  const hasFooter =
    design.brandPosition !== "hidden" ||
    Boolean(design.showPlaqueNumber && options.plaqueNumber);
  const footerHeight = hasFooter
    ? clamp(heightMm * 0.052 * brandScale, 3.6, 9)
    : 0;

  const padTop = clamp(design.paddingTopMm, 4, heightMm * 0.25);
  const padBottom = clamp(design.paddingBottomMm, 4, heightMm * 0.25);

  const safeTop = trimY + padTop;
  const safeBottom = trimY + heightMm - padBottom - footerHeight;
  const availableHeight = Math.max(20, safeBottom - safeTop);

  const qrMatrix = createVectorQr(options.url);
  const parsedSvgLogo =
    design.logo?.format === "svg"
      ? parseAndSanitizeSvgLogo(design.logo.data)
      : null;

  // Draw the entire four-module quiet zone above the other artwork.
  const qrLayer: PlaquePrimitive[] = [];
  function placeQr(x: number, y: number, size: number) {
    const left = clamp(x + (dx.qrMm ?? 0), trimX + 1, trimX + widthMm - size - 1);
    const top = clamp(y + offsets.qrMm, trimY + 1, trimY + heightMm - size - 1);
    const cell = size / (qrMatrix.moduleCount + 8);
    const inset = cell * 4;
    const innerSize = cell * qrMatrix.moduleCount;
    qrLayer.push({
      kind: "path",
      id: "QRQuietZone",
      d: roundedRectPath(left, top, size, size, 0),
      fill: design.qrQuietZoneBg ? design.qrQuietZoneColor : design.backgroundColor,
    }, {
      kind: "qr",
      runs: qrMatrix.toMmRuns(left + inset, top + inset, innerSize),
      svgPathD: qrMatrix.toSvgPathData(left + inset, top + inset, innerSize),
      fill: design.qrColor,
    });
  }

  const isLandscape = widthMm > heightMm * 1.15;

  if (isLandscape) {
    // LANDSCAPE / BUSINESS CARD LAYOUT (e.g. 85x55 mm)
    const rightColWidth = Math.min(safeWidth * 0.44, availableHeight * 0.94);
    const leftColWidth = Math.max(20, safeWidth - rightColWidth - 4);
    const leftSafeRight = safeLeft + leftColWidth;

    const baseHeadSize =
      clamp(heightMm * 0.095, 3.6, 6.2) * design.fontScale * headlineScale;
    const baseSubSize =
      clamp(heightMm * 0.052, 2.3, 3.5) * design.fontScale * subtitleScale;

    const logoH = design.logo
      ? Math.min(design.logoSizeMm * 0.55, availableHeight * 0.26, 12)
      : 0;
    const badgeH =
      design.showGoogleIcon || design.showTripAdvisorIcon || design.showStars
        ? clamp(heightMm * 0.075, 3.6, 7) * badgeScale
        : 0;

    const headLines = wrapTextLines(
      fonts.black,
      design.headline,
      baseHeadSize,
      leftColWidth
    );
    const subLines = wrapTextLines(
      fonts.regular,
      design.subtitle,
      baseSubSize,
      leftColWidth
    );

    const headBlockH = headLines.length * (baseHeadSize * 1.18);
    const subBlockH = subLines.length * (baseSubSize * 1.3);
    const gap = clamp(design.blockGapMm * 0.55, 1.8, 4);

    const blocksCount =
      (logoH > 0 ? 1 : 0) +
      (badgeH > 0 ? 1 : 0) +
      (headLines.length > 0 ? 1 : 0) +
      (subLines.length > 0 ? 1 : 0);
    const rawH =
      logoH +
      badgeH +
      headBlockH +
      subBlockH +
      Math.max(0, blocksCount - 1) * gap;
    const scaleDown = rawH > availableHeight ? availableHeight / rawH : 1;

    let cursorY =
      safeTop + Math.max(0, (availableHeight - rawH * scaleDown) / 2);

    if (design.logo && logoH > 0) {
      const h = logoH * scaleDown;
      const ratio = parsedSvgLogo?.aspectRatio ?? design.logo.aspectRatio ?? 1;
      const w = Math.min(leftColWidth, h * ratio);
      const finalH = w / ratio;
      const lx = movedX(
        alignedX(aligns.logo ?? design.alignment, safeLeft, leftSafeRight, w), w, dx.logoMm
      );
      const ly = movedY(cursorY, finalH, offsets.logoMm);
      if (design.logo.format === "svg" && parsedSvgLogo) {
        primitives.push({
          kind: "svg-logo",
          parsed: parsedSvgLogo,
          xMm: lx,
          yMm: ly,
          widthMm: w,
          heightMm: finalH,
        });
      } else if (design.logo.format === "png") {
        primitives.push({
          kind: "png-logo",
          dataUrl: design.logo.data,
          xMm: lx,
          yMm: ly,
          widthMm: w,
          heightMm: finalH,
        });
      }
      cursorY += finalH + gap * scaleDown;
    }

    if (badgeH > 0) {
      const bh = badgeH * scaleDown;
      const by = cursorY + (offsets.badgeMm || 0);
      primitives.push(
        ...buildRatingBadgePrimitives(
          design,
          bh,
          aligns.badge ?? design.alignment,
          safeLeft,
          leftSafeRight,
          by,
          false
        )
      );
      cursorY += bh + gap * scaleDown;
    }

    if (headLines.length > 0) {
      const fs = baseHeadSize * scaleDown;
      const lh = fs * 1.18;
      let hy = movedY(cursorY, headLines.length * lh, offsets.headlineMm);
      for (const line of headLines) {
        const lw = measureTextWidthMm(fonts.black, line, fs);
        const lx = movedX(
          alignedX(aligns.headline ?? design.alignment, safeLeft, leftSafeRight, lw),
          lw,
          dx.headlineMm
        );
        const d = textLineToPathData(fonts.black, line, lx, hy + fs * 0.85, fs);
        if (d) primitives.push({ kind: "path", moveKey: "headlineMm", fill: design.textColor, d });
        hy += lh;
      }
      cursorY += headLines.length * lh + gap * scaleDown;
    }

    if (subLines.length > 0) {
      const fs = baseSubSize * scaleDown;
      const lh = fs * 1.3;
      let sy = movedY(cursorY, subLines.length * lh, offsets.subtitleMm);
      for (const line of subLines) {
        const lw = measureTextWidthMm(fonts.regular, line, fs);
        const lx = movedX(
          alignedX(aligns.subtitle ?? design.alignment, safeLeft, leftSafeRight, lw),
          lw,
          dx.subtitleMm
        );
        const d = textLineToPathData(
          fonts.regular,
          line,
          lx,
          sy + fs * 0.85,
          fs
        );
        if (d) primitives.push({ kind: "path", moveKey: "subtitleMm", fill: design.subtitleColor, d });
        sy += lh;
      }
    }

    // Right column: QR + optional NFC badge
    const nfcBandH = design.showNfcIcon ? 5.5 : 0;
    const maxQr = Math.min(
      rightColWidth,
      availableHeight - nfcBandH - (nfcBandH > 0 ? 2 : 0),
      design.qrSizeMm
    );
    const qrSize = Math.max(18, maxQr);
    const totalRightH = qrSize + (nfcBandH > 0 ? nfcBandH + 2 : 0);
    const rightCenterX = safeRight - rightColWidth / 2;
    const qrX = rightCenterX - qrSize / 2;
    const qrY =
      safeTop + (availableHeight - totalRightH) / 2;

    placeQr(qrX, qrY, qrSize);

    if (design.showNfcIcon) {
      const nfcY = qrY + qrSize + 2;
      const iconSize = 4.6;
      const labelFs = 2.6;
      const labelW = measureTextWidthMm(fonts.mono, "NFC", labelFs);
      const totalNfcW = iconSize + 1.5 + labelW;
      const startX = rightCenterX - totalNfcW / 2;
      primitives.push(
        ...buildNfcSymbolPaths(
          startX + iconSize / 2,
          nfcY + nfcBandH / 2,
          iconSize,
          design.nfcColor
        )
      );
      const nfcD = textLineToPathData(
        fonts.mono,
        "NFC",
        startX + iconSize + 1.5,
        nfcY + nfcBandH / 2 + labelFs * 0.35,
        labelFs
      );
      if (nfcD) primitives.push({ kind: "path", fill: design.nfcColor, d: nfcD });
    }
  } else {
    // PORTRAIT / SQUARE SMART REFLOW LAYOUT (e.g. 60x60, Ø60, 100x150, 120x170)
    let logoTargetH = design.logo ? clamp(design.logoSizeMm, 5, 44) : 0;
    let qrTargetSize = Math.max(
      16,
      Math.min(safeWidth * 0.86, design.qrSizeMm || 24)
    );
    let headSize =
      clamp(widthMm * 0.068, 3.6, 11) * design.fontScale * headlineScale;
    let subSize =
      clamp(widthMm * 0.036, 2.3, 5.6) * design.fontScale * subtitleScale;
    let gap = clamp(design.blockGapMm, 1.5, 12);

    const badgeH =
      design.showGoogleIcon || design.showTripAdvisorIcon || design.showStars
        ? clamp(widthMm * 0.072, 4.2, 9.5) * badgeScale
        : 0;

    let headLines = wrapTextLines(fonts.black, design.headline, headSize, safeWidth);
    let subLines = wrapTextLines(fonts.regular, design.subtitle, subSize, safeWidth);

    const computeNfcH = (qrS: number) => {
      if (!design.showNfcIcon) return 0;
      if (design.layoutPreset === "compact") return Math.max(6.5, qrS * 0.17);
      return 0;
    };

    const computeQrRowHeight = (qrS: number) => {
      if (!design.showNfcIcon) return qrS;
      if (design.layoutPreset === "compact") {
        return qrS + computeNfcH(qrS) + Math.max(2.5, gap * 0.65);
      }
      const nfcBlockW = Math.max(14, qrS * 0.32);
      if (qrS + nfcBlockW + 4 <= safeWidth) {
        return qrS;
      }
      return qrS + 8;
    };

    const sumBlocks = () => {
      const blocks: number[] = [];
      if (logoTargetH > 0) blocks.push(logoTargetH);
      if (badgeH > 0) blocks.push(badgeH);
      if (headLines.length > 0) blocks.push(headLines.length * headSize * 1.18);
      blocks.push(computeQrRowHeight(qrTargetSize));
      if (subLines.length > 0) blocks.push(subLines.length * subSize * 1.32);
      return (
        blocks.reduce((a, b) => a + b, 0) + Math.max(0, blocks.length - 1) * gap
      );
    };

    let totalH = sumBlocks();
    if (totalH > availableHeight) {
      gap = Math.max(1.8, gap * 0.5);
      totalH = sumBlocks();
      if (totalH > availableHeight) {
        const ratio = Math.max(0.55, availableHeight / totalH);
        logoTargetH = logoTargetH * ratio;
        qrTargetSize = Math.max(18, qrTargetSize * ratio);
        headSize = Math.max(3.8, headSize * ratio);
        subSize = Math.max(2.6, subSize * ratio);
        headLines = wrapTextLines(fonts.black, design.headline, headSize, safeWidth);
        subLines = wrapTextLines(fonts.regular, design.subtitle, subSize, safeWidth);
        totalH = sumBlocks();
        if (totalH > availableHeight) {
          const r2 = availableHeight / totalH;
          qrTargetSize = Math.max(16, qrTargetSize * r2);
          logoTargetH = logoTargetH * r2;
          gap = Math.max(1.2, gap * r2);
          totalH = sumBlocks();
        }
      }
    }

    let cursorY = safeTop + Math.max(0, (availableHeight - totalH) / 2);

    // Block 1: Client Logo
    if (design.logo && logoTargetH > 0) {
      const ratio = parsedSvgLogo?.aspectRatio ?? design.logo.aspectRatio ?? 1;
      let w = logoTargetH * ratio;
      let h = logoTargetH;
      const maxLogoW = safeWidth * 0.8;
      if (w > maxLogoW) {
        w = maxLogoW;
        h = w / ratio;
      }
      const lx = movedX(
        alignedX(aligns.logo ?? design.alignment, safeLeft, safeRight, w), w, dx.logoMm
      );
      const ly = movedY(cursorY, h, offsets.logoMm);
      if (design.logo.format === "svg" && parsedSvgLogo) {
        primitives.push({
          kind: "svg-logo",
          parsed: parsedSvgLogo,
          xMm: lx,
          yMm: ly,
          widthMm: w,
          heightMm: h,
        });
      } else if (design.logo.format === "png") {
        primitives.push({
          kind: "png-logo",
          dataUrl: design.logo.data,
          xMm: lx,
          yMm: ly,
          widthMm: w,
          heightMm: h,
        });
      }
      cursorY += h + gap;
    }

    // Block 2: Platform Badge (Google G / TripAdvisor Owl) + 5 Stars/Circles
    if (badgeH > 0) {
      const by = cursorY + (offsets.badgeMm || 0);
      primitives.push(
        ...buildRatingBadgePrimitives(
          design,
          badgeH,
          aligns.badge ?? design.alignment,
          safeLeft,
          safeRight,
          by,
          true
        )
      );
      cursorY += badgeH + gap;
    }

    // Block 3: Headline
    if (headLines.length > 0) {
      const lh = headSize * 1.18;
      let hy = movedY(cursorY, headLines.length * lh, offsets.headlineMm);
      for (const line of headLines) {
        const lw = measureTextWidthMm(fonts.black, line, headSize);
        const lx = movedX(
          alignedX(aligns.headline ?? design.alignment, safeLeft, safeRight, lw),
          lw,
          dx.headlineMm
        );
        const d = textLineToPathData(
          fonts.black,
          line,
          lx,
          hy + headSize * 0.84,
          headSize
        );
        if (d) primitives.push({ kind: "path", moveKey: "headlineMm", fill: design.textColor, d });
        hy += lh;
      }
      cursorY += headLines.length * lh + gap;
    }

    // Block 4: QR + NFC zone
    const qrRowY = cursorY;
    const qrAlign = aligns.qr ?? design.alignment;

    if (design.layoutPreset === "compact") {
      let qy = qrRowY;
      if (design.showNfcIcon) {
        const nfcH = Math.max(6.5, qrTargetSize * 0.17);
        const iconSize = Math.min(7.5, nfcH * 0.9);
        const labelFs = Math.min(3.8, iconSize * 0.56);
        const labelW = measureTextWidthMm(fonts.mono, "NFC", labelFs);
        const totalW = iconSize + 1.8 + labelW;
        const nx = alignedX(qrAlign, safeLeft, safeRight, totalW);
        primitives.push(
          ...buildNfcSymbolPaths(
            nx + iconSize / 2,
            qy + nfcH / 2,
            iconSize,
            design.nfcColor
          )
        );
        const nfcD = textLineToPathData(
          fonts.mono,
          "NFC",
          nx + iconSize + 1.8,
          qy + nfcH / 2 + labelFs * 0.36,
          labelFs
        );
        if (nfcD) primitives.push({ kind: "path", fill: design.nfcColor, d: nfcD });
        qy += nfcH + Math.max(2.5, gap * 0.65);
      }
      const qrX = alignedX(qrAlign, safeLeft, safeRight, qrTargetSize);
      placeQr(qrX, qy, qrTargetSize);
      cursorY += computeQrRowHeight(qrTargetSize) + gap;
    } else {
      const nfcBlockW = design.showNfcIcon
        ? Math.max(14, qrTargetSize * 0.32)
        : 0;
      const sideBySide =
        design.showNfcIcon && qrTargetSize + nfcBlockW + 4 <= safeWidth;

      if (sideBySide) {
        const pairGap = clamp(widthMm * 0.05, 3.5, 7);
        const totalPairW = qrTargetSize + pairGap + nfcBlockW;
        const qrX = alignedX(qrAlign, safeLeft, safeRight, totalPairW);

        placeQr(qrX, qrRowY, qrTargetSize);

        const nfcCx = qrX + qrTargetSize + pairGap + nfcBlockW / 2;
        const nfcCy = qrRowY + qrTargetSize / 2;
        const iconSize = Math.min(12, nfcBlockW * 0.72);
        const labelFs = clamp(iconSize * 0.38, 3.0, 4.2);
        const labelW = measureTextWidthMm(fonts.mono, "NFC", labelFs);

        const padW = nfcBlockW;
        const padH = Math.min(qrTargetSize, Math.max(20, iconSize + labelFs + 8));
        const padY = nfcCy - padH / 2;
        primitives.push({
          kind: "path",
          d: roundedRectPath(
            nfcCx - padW / 2,
            padY,
            padW,
            padH,
            Math.min(3, padW * 0.18)
          ),
          stroke: design.nfcColor,
          strokeWidthMm: 0.3,
        });
        primitives.push(
          ...buildNfcSymbolPaths(
            nfcCx,
            nfcCy - labelFs * 0.65,
            iconSize,
            design.nfcColor
          )
        );
        const nfcTextD = textLineToPathData(
          fonts.mono,
          "NFC",
          nfcCx - labelW / 2,
          nfcCy + iconSize * 0.55 + labelFs * 0.65,
          labelFs
        );
        if (nfcTextD) {
          primitives.push({
            kind: "path",
            fill: design.nfcColor,
            d: nfcTextD,
          });
        }

        cursorY += qrTargetSize + gap;
      } else {
        const qrX = alignedX(qrAlign, safeLeft, safeRight, qrTargetSize);
        placeQr(qrX, qrRowY, qrTargetSize);
        cursorY += qrTargetSize + gap;

        if (design.showNfcIcon) {
          const iconSize = 5.8;
          const labelFs = 3.2;
          const labelW = measureTextWidthMm(fonts.mono, "NFC", labelFs);
          const totalW = iconSize + 1.8 + labelW;
          const nx = alignedX(qrAlign, safeLeft, safeRight, totalW);
          const ny = qrRowY + qrTargetSize + gap;
          primitives.push(
            ...buildNfcSymbolPaths(
              nx + iconSize / 2,
              ny + 3,
              iconSize,
              design.nfcColor
            )
          );
          const nfcTextD = textLineToPathData(
            fonts.mono,
            "NFC",
            nx + iconSize + 1.8,
            ny + 3 + labelFs * 0.36,
            labelFs
          );
          if (nfcTextD) {
            primitives.push({ kind: "path", fill: design.nfcColor, d: nfcTextD });
          }
          cursorY += 7 + gap * 0.5;
        }
      }
    }

    // Block 5: Subtitle / instruction
    if (subLines.length > 0) {
      const lh = subSize * 1.32;
      let sy = movedY(cursorY, subLines.length * lh, offsets.subtitleMm);
      for (const line of subLines) {
        const lw = measureTextWidthMm(fonts.regular, line, subSize);
        const lx = movedX(
          alignedX(aligns.subtitle ?? design.alignment, safeLeft, safeRight, lw),
          lw,
          dx.subtitleMm
        );
        const d = textLineToPathData(
          fonts.regular,
          line,
          lx,
          sy + subSize * 0.85,
          subSize
        );
        if (d) primitives.push({ kind: "path", moveKey: "subtitleMm", fill: design.subtitleColor, d });
        sy += lh;
      }
    }
  }

  // Footer corner elements: brand text + optional plaque number
  if (hasFooter) {
    const footerBaselineY =
      trimY + heightMm - Math.max(3, padBottom * 0.52) + (offsets.brandMm || 0);
    const metaFs = clamp(widthMm * 0.026, 1.85, 3.0) * brandScale;
    const iconS = metaFs * 1.15;

    const plaqueLabel =
      design.showPlaqueNumber && options.plaqueNumber
        ? `#${options.plaqueNumber.replace(/^#/, "")}`
        : "";

    if (design.brandPosition !== "hidden" && design.brandText.trim()) {
      const brandStr = design.brandText.trim();
      const brandW = measureTextWidthMm(fonts.mono, brandStr, metaFs);
      const totalBrandW = iconS + 1.3 + brandW;

      const brandX = isCircle
        ? (safeLeft + safeRight - totalBrandW) / 2
        : design.brandPosition === "bottom-left"
          ? safeLeft
          : safeRight - totalBrandW;

      primitives.push(
        ...buildBrandCornerMarkPaths(
          brandX,
          footerBaselineY - iconS * 0.85,
          iconS,
          design.subtitleColor,
          design.accentColor
        )
      );
      const brandD = textLineToPathData(
        fonts.mono,
        brandStr,
        brandX + iconS + 1.3,
        footerBaselineY,
        metaFs
      );
      if (brandD) {
        primitives.push({
          kind: "path",
          fill: design.subtitleColor,
          d: brandD,
        });
      }
    }

    if (plaqueLabel) {
      const numW = measureTextWidthMm(fonts.mono, plaqueLabel, metaFs);
      const numX =
        design.brandPosition === "bottom-left" ? safeRight - numW : safeLeft;
      const numD = textLineToPathData(
        fonts.mono,
        plaqueLabel,
        numX,
        footerBaselineY,
        metaFs
      );
      if (numD) {
        primitives.push({
          kind: "path",
          fill: design.subtitleColor,
          d: numD,
        });
      }
    }
  }

  primitives.push(...qrLayer);

  // CutContour line (exact trim box with rounded corners)
  const shouldCut = options.includeCutContour ?? design.showCutContour;
  if (shouldCut) {
    primitives.push({
      kind: "path",
      id: "CutContour",
      d: roundedRectPath(trimX, trimY, widthMm, heightMm, cornerRadiusMm),
      stroke: "#FF00FF",
      strokeWidthMm: 0.2,
    });
  }

  // Registration crop marks in bleed margin
  const shouldCrop = options.includeCropMarks ?? design.showCropMarks;
  if (shouldCrop && bleedMm > 0) {
    primitives.push(
      ...buildCropMarkPaths(trimX, trimY, widthMm, heightMm, bleedMm, "#000000")
    );
  }

  return {
    pageWidthMm,
    pageHeightMm,
    trimXMm: trimX,
    trimYMm: trimY,
    trimWidthMm: widthMm,
    trimHeightMm: heightMm,
    cornerRadiusMm,
    bleedMm,
    primitives,
    guides: {
      centerXMm: trimX + widthMm / 2,
      centerYMm: trimY + heightMm / 2,
      safeLeftMm: safeLeft,
      safeRightMm: safeRight,
      safeTopMm: safeTop,
      safeBottomMm: safeBottom,
    },
  };
}
