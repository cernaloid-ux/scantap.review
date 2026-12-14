import type { PlaqueDesignConfig } from "@/types/plaque";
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
  /** Optional alignment guides for editor UI (not included in print exports) */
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

/**
 * Tiny geometric corner brand icon for scantap.review
 */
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
    // Horizontal mark
    segments.push(
      `M${fmt(c.x + c.dx * offset)} ${fmt(c.y)}h${fmt(c.dx * len)}`
    );
    // Vertical mark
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
  }
): PlaqueComputedLayout {
  const widthMm = Math.max(40, Math.min(400, design.widthMm || 100));
  const heightMm = Math.max(40, Math.min(400, design.heightMm || 150));
  const bleedMm = Math.max(0, Math.min(10, design.bleedMm ?? 2));
  const cornerRadiusMm = Math.max(
    0,
    Math.min(Math.min(widthMm, heightMm) / 2, design.cornerRadiusMm ?? 5)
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

  // Safe inner dimensions
  const sideMargin = Math.max(6, Math.min(14, widthMm * 0.085));
  const safeLeft = trimX + sideMargin;
  const safeRight = trimX + widthMm - sideMargin;
  const safeWidth = safeRight - safeLeft;

  const hasFooter =
    design.brandPosition !== "hidden" ||
    Boolean(design.showPlaqueNumber && options.plaqueNumber);
  const footerHeight = hasFooter ? Math.max(4.8, Math.min(7, heightMm * 0.045)) : 0;

  const padTop = Math.max(4, Math.min(heightMm * 0.25, design.paddingTopMm));
  const padBottom = Math.max(4, Math.min(heightMm * 0.25, design.paddingBottomMm));

  const safeTop = trimY + padTop;
  const safeBottom = trimY + heightMm - padBottom - footerHeight;
  const availableHeight = Math.max(20, safeBottom - safeTop);

  const qrMatrix = createVectorQr(options.url);
  const parsedSvgLogo =
    design.logo?.format === "svg"
      ? parseAndSanitizeSvgLogo(design.logo.data)
      : null;

  const isLandscape = widthMm > heightMm * 1.15;

  if (isLandscape) {
    // LANDSCAPE / BUSINESS CARD LAYOUT (e.g. 85x55 mm)
    const rightColWidth = Math.min(safeWidth * 0.44, availableHeight * 0.94);
    const leftColWidth = Math.max(20, safeWidth - rightColWidth - 4);

    // Left stack: optional logo, Google+Stars, headline, subtitle
    const baseHeadSize = Math.max(3.6, Math.min(6.2, heightMm * 0.095)) * design.fontScale;
    const baseSubSize = Math.max(2.3, Math.min(3.5, heightMm * 0.052)) * design.fontScale;

    const logoH = design.logo
      ? Math.min(design.logoSizeMm * 0.55, availableHeight * 0.26, 12)
      : 0;
    const badgeH =
      design.showGoogleIcon || design.showStars
        ? Math.max(3.8, heightMm * 0.075)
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
    const gap = Math.max(1.8, Math.min(4, design.blockGapMm * 0.55));

    const blocksCount =
      (logoH > 0 ? 1 : 0) +
      (badgeH > 0 ? 1 : 0) +
      (headLines.length > 0 ? 1 : 0) +
      (subLines.length > 0 ? 1 : 0);
    const rawH =
      logoH + badgeH + headBlockH + subBlockH + Math.max(0, blocksCount - 1) * gap;
    const scaleDown = rawH > availableHeight ? availableHeight / rawH : 1;

    let cursorY = safeTop + Math.max(0, (availableHeight - rawH * scaleDown) / 2);
    const leftAlign = design.alignment === "left";
    const blockCenterX = safeLeft + leftColWidth / 2;

    if (design.logo && logoH > 0) {
      const h = logoH * scaleDown;
      const ratio = parsedSvgLogo?.aspectRatio ?? design.logo.aspectRatio ?? 1;
      const w = Math.min(leftColWidth, h * ratio);
      const finalH = w / ratio;
      const lx = leftAlign ? safeLeft : blockCenterX - w / 2;
      if (design.logo.format === "svg" && parsedSvgLogo) {
        primitives.push({
          kind: "svg-logo",
          parsed: parsedSvgLogo,
          xMm: lx,
          yMm: cursorY,
          widthMm: w,
          heightMm: finalH,
        });
      } else if (design.logo.format === "png") {
        primitives.push({
          kind: "png-logo",
          dataUrl: design.logo.data,
          xMm: lx,
          yMm: cursorY,
          widthMm: w,
          heightMm: finalH,
        });
      }
      cursorY += finalH + gap * scaleDown;
    }

    if (badgeH > 0) {
      const bh = badgeH * scaleDown;
      const gSize = design.showGoogleIcon ? bh : 0;
      const starR = bh * 0.36;
      const starsW = design.showStars ? 5 * (starR * 2.2) : 0;
      const totalW = gSize + (gSize > 0 && starsW > 0 ? 2 : 0) + starsW;
      let bx = leftAlign ? safeLeft : blockCenterX - totalW / 2;
      if (design.showGoogleIcon) {
        primitives.push(...buildGoogleGPaths(bx, cursorY, gSize));
        bx += gSize + 2;
      }
      if (design.showStars) {
        for (let i = 0; i < 5; i += 1) {
          primitives.push({
            kind: "path",
            fill: design.accentColor,
            d: starPath(
              bx + starR + i * starR * 2.2,
              cursorY + bh / 2,
              starR
            ),
          });
        }
      }
      cursorY += bh + gap * scaleDown;
    }

    if (headLines.length > 0) {
      const fs = baseHeadSize * scaleDown;
      const lh = fs * 1.18;
      for (const line of headLines) {
        const lw = measureTextWidthMm(fonts.black, line, fs);
        const lx = leftAlign ? safeLeft : blockCenterX - lw / 2;
        const d = textLineToPathData(fonts.black, line, lx, cursorY + fs * 0.85, fs);
        if (d) primitives.push({ kind: "path", fill: design.textColor, d });
        cursorY += lh;
      }
      cursorY += gap * scaleDown;
    }

    if (subLines.length > 0) {
      const fs = baseSubSize * scaleDown;
      const lh = fs * 1.3;
      for (const line of subLines) {
        const lw = measureTextWidthMm(fonts.regular, line, fs);
        const lx = leftAlign ? safeLeft : blockCenterX - lw / 2;
        const d = textLineToPathData(
          fonts.regular,
          line,
          lx,
          cursorY + fs * 0.85,
          fs
        );
        if (d) primitives.push({ kind: "path", fill: design.subtitleColor, d });
        cursorY += lh;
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
    const qrY = safeTop + (availableHeight - totalRightH) / 2;

    primitives.push({
      kind: "qr",
      runs: qrMatrix.toMmRuns(qrX, qrY, qrSize),
      svgPathD: qrMatrix.toSvgPathData(qrX, qrY, qrSize),
      fill: design.qrColor,
    });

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
    // PORTRAIT / SQUARE SMART REFLOW LAYOUT (e.g. 100x150, 120x170, 100x100)
    const centerX = trimX + widthMm / 2;
    const isLeft = design.alignment === "left";

    // Desired element sizes before smart reflow
    let logoTargetH = design.logo ? Math.max(6, Math.min(44, design.logoSizeMm)) : 0;
    let qrTargetSize = Math.max(
      20,
      Math.min(safeWidth * 0.86, design.qrSizeMm || 46)
    );
    let headSize =
      Math.max(4.8, Math.min(11, widthMm * 0.072)) * design.fontScale;
    let subSize =
      Math.max(2.9, Math.min(5.6, widthMm * 0.036)) * design.fontScale;
    let gap = Math.max(2, Math.min(12, design.blockGapMm));

    const badgeH =
      design.showGoogleIcon || design.showStars
        ? Math.max(5.5, Math.min(9.5, widthMm * 0.072))
        : 0;

    // Solve vertical reflow iteratively (up to 2 passes if content overflows)
    let headLines = wrapTextLines(fonts.black, design.headline, headSize, safeWidth);
    let subLines = wrapTextLines(fonts.regular, design.subtitle, subSize, safeWidth);

    const computeNfcH = (qrS: number) => {
      if (!design.showNfcIcon) return 0;
      if (design.layoutPreset === "compact") return Math.max(6.5, qrS * 0.17);
      return 0; // classic & branded place NFC beside QR or compact row
    };

    const computeQrRowHeight = (qrS: number) => {
      if (!design.showNfcIcon) return qrS;
      if (design.layoutPreset === "compact") {
        return qrS + computeNfcH(qrS) + Math.max(2.5, gap * 0.65);
      }
      // Classic: QR + NFC side-by-side if enough width, otherwise NFC stacked neatly underneath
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
      const total =
        blocks.reduce((a, b) => a + b, 0) + Math.max(0, blocks.length - 1) * gap;
      return total;
    };

    let totalH = sumBlocks();
    if (totalH > availableHeight) {
      // Smart Reflow pass 1: tighten gaps first, then proportionally scale QR/logo/text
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

    // Center the whole vertical stack nicely inside [safeTop, safeBottom]
    let cursorY = safeTop + Math.max(0, (availableHeight - totalH) / 2);

    // Block 1: Client Logo (if uploaded -> Smart Reflow puts it cleanly at top)
    if (design.logo && logoTargetH > 0) {
      const ratio = parsedSvgLogo?.aspectRatio ?? design.logo.aspectRatio ?? 1;
      let w = logoTargetH * ratio;
      let h = logoTargetH;
      const maxLogoW = safeWidth * 0.8;
      if (w > maxLogoW) {
        w = maxLogoW;
        h = w / ratio;
      }
      const lx = isLeft ? safeLeft : centerX - w / 2;
      if (design.logo.format === "svg" && parsedSvgLogo) {
        primitives.push({
          kind: "svg-logo",
          parsed: parsedSvgLogo,
          xMm: lx,
          yMm: cursorY,
          widthMm: w,
          heightMm: h,
        });
      } else if (design.logo.format === "png") {
        primitives.push({
          kind: "png-logo",
          dataUrl: design.logo.data,
          xMm: lx,
          yMm: cursorY,
          widthMm: w,
          heightMm: h,
        });
      }
      cursorY += h + gap;
    }

    // Block 2: Google G + 5 Stars
    if (badgeH > 0) {
      const gSize = design.showGoogleIcon ? badgeH : 0;
      const starR = badgeH * 0.36;
      const starStep = starR * 2.35;
      const starsW = design.showStars ? starR * 2 + 4 * starStep : 0;
      const innerGap = gSize > 0 && starsW > 0 ? Math.max(2.5, badgeH * 0.45) : 0;
      const totalBadgeW = gSize + innerGap + starsW;

      let bx = isLeft ? safeLeft : centerX - totalBadgeW / 2;
      if (design.showGoogleIcon) {
        primitives.push(...buildGoogleGPaths(bx, cursorY, gSize));
        bx += gSize + innerGap;
      }
      if (design.showStars) {
        for (let i = 0; i < 5; i += 1) {
          primitives.push({
            kind: "path",
            fill: design.accentColor,
            d: starPath(bx + starR + i * starStep, cursorY + badgeH / 2, starR),
          });
        }
      }
      cursorY += badgeH + gap;
    }

    // Block 3: Headline (converted to vector outlines)
    if (headLines.length > 0) {
      const lh = headSize * 1.18;
      for (const line of headLines) {
        const lw = measureTextWidthMm(fonts.black, line, headSize);
        const lx = isLeft ? safeLeft : centerX - lw / 2;
        const d = textLineToPathData(
          fonts.black,
          line,
          lx,
          cursorY + headSize * 0.84,
          headSize
        );
        if (d) primitives.push({ kind: "path", fill: design.textColor, d });
        cursorY += lh;
      }
      cursorY += gap;
    }

    // Block 4: QR + NFC contactless zone
    if (design.layoutPreset === "compact") {
      if (design.showNfcIcon) {
        const nfcH = Math.max(6.5, qrTargetSize * 0.17);
        const iconSize = Math.min(7.5, nfcH * 0.9);
        const labelFs = Math.min(3.8, iconSize * 0.56);
        const labelW = measureTextWidthMm(fonts.mono, "NFC", labelFs);
        const totalW = iconSize + 1.8 + labelW;
        const nx = isLeft ? safeLeft : centerX - totalW / 2;
        primitives.push(
          ...buildNfcSymbolPaths(
            nx + iconSize / 2,
            cursorY + nfcH / 2,
            iconSize,
            design.nfcColor
          )
        );
        const nfcD = textLineToPathData(
          fonts.mono,
          "NFC",
          nx + iconSize + 1.8,
          cursorY + nfcH / 2 + labelFs * 0.36,
          labelFs
        );
        if (nfcD) primitives.push({ kind: "path", fill: design.nfcColor, d: nfcD });
        cursorY += nfcH + Math.max(2.5, gap * 0.65);
      }
      const qrX = isLeft ? safeLeft : centerX - qrTargetSize / 2;
      primitives.push({
        kind: "qr",
        runs: qrMatrix.toMmRuns(qrX, cursorY, qrTargetSize),
        svgPathD: qrMatrix.toSvgPathData(qrX, cursorY, qrTargetSize),
        fill: design.qrColor,
      });
      cursorY += qrTargetSize + gap;
    } else {
      // Classic or Branded: side-by-side QR + NFC when width allows
      const nfcBlockW = design.showNfcIcon ? Math.max(14, qrTargetSize * 0.32) : 0;
      const sideBySide =
        design.showNfcIcon && qrTargetSize + nfcBlockW + 4 <= safeWidth;

      if (sideBySide) {
        const pairGap = Math.max(3.5, Math.min(7, widthMm * 0.05));
        const totalPairW = qrTargetSize + pairGap + nfcBlockW;
        const qrX = isLeft ? safeLeft : centerX - totalPairW / 2;

        primitives.push({
          kind: "qr",
          runs: qrMatrix.toMmRuns(qrX, cursorY, qrTargetSize),
          svgPathD: qrMatrix.toSvgPathData(qrX, cursorY, qrTargetSize),
          fill: design.qrColor,
        });

        const nfcCx = qrX + qrTargetSize + pairGap + nfcBlockW / 2;
        const nfcCy = cursorY + qrTargetSize / 2;
        const iconSize = Math.min(12, nfcBlockW * 0.72);
        const labelFs = Math.max(3.0, Math.min(4.2, iconSize * 0.38));
        const labelW = measureTextWidthMm(fonts.mono, "NFC", labelFs);

        // Draw subtle dashed blueprint frame around NFC tap pad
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
        const qrX = isLeft ? safeLeft : centerX - qrTargetSize / 2;
        primitives.push({
          kind: "qr",
          runs: qrMatrix.toMmRuns(qrX, cursorY, qrTargetSize),
          svgPathD: qrMatrix.toSvgPathData(qrX, cursorY, qrTargetSize),
          fill: design.qrColor,
        });
        cursorY += qrTargetSize + gap;

        if (design.showNfcIcon) {
          const iconSize = 5.8;
          const labelFs = 3.2;
          const labelW = measureTextWidthMm(fonts.mono, "NFC", labelFs);
          const totalW = iconSize + 1.8 + labelW;
          const nx = isLeft ? safeLeft : centerX - totalW / 2;
          primitives.push(
            ...buildNfcSymbolPaths(
              nx + iconSize / 2,
              cursorY + 3,
              iconSize,
              design.nfcColor
            )
          );
          const nfcTextD = textLineToPathData(
            fonts.mono,
            "NFC",
            nx + iconSize + 1.8,
            cursorY + 3 + labelFs * 0.36,
            labelFs
          );
          if (nfcTextD) {
            primitives.push({ kind: "path", fill: design.nfcColor, d: nfcTextD });
          }
          cursorY += 7 + gap * 0.5;
        }
      }
    }

    // Block 5: Subtitle / instruction (converted to vector outlines)
    if (subLines.length > 0) {
      const lh = subSize * 1.32;
      for (const line of subLines) {
        const lw = measureTextWidthMm(fonts.regular, line, subSize);
        const lx = isLeft ? safeLeft : centerX - lw / 2;
        const d = textLineToPathData(
          fonts.regular,
          line,
          lx,
          cursorY + subSize * 0.85,
          subSize
        );
        if (d) primitives.push({ kind: "path", fill: design.subtitleColor, d });
        cursorY += lh;
      }
    }
  }

  // Footer corner elements: brand text + optional plaque number
  if (hasFooter) {
    const footerBaselineY = trimY + heightMm - Math.max(4, padBottom * 0.55);
    const metaFs = Math.max(2.1, Math.min(3.1, widthMm * 0.028));
    const iconS = metaFs * 1.15;

    const plaqueLabel =
      design.showPlaqueNumber && options.plaqueNumber
        ? `#${options.plaqueNumber.replace(/^#/, "")}`
        : "";

    if (design.brandPosition !== "hidden" && design.brandText.trim()) {
      const brandStr = design.brandText.trim();
      const brandW = measureTextWidthMm(fonts.mono, brandStr, metaFs);
      const totalBrandW = iconS + 1.3 + brandW;

      const brandX =
        design.brandPosition === "bottom-left"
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

  // CutContour line (exact trim box with rounded corners)
  if (design.showCutContour) {
    primitives.push({
      kind: "path",
      id: "CutContour",
      d: roundedRectPath(trimX, trimY, widthMm, heightMm, cornerRadiusMm),
      stroke: "#FF00FF",
      strokeWidthMm: 0.2,
    });
  }

  // Registration crop marks in bleed margin
  if (design.showCropMarks && bleedMm > 0) {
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
