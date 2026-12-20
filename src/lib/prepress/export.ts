import JSZip from "jszip";
import { degrees, LineCapStyle, PDFDocument, rgb, type PDFImage, type PDFPage } from "pdf-lib";
import type { PlaqueDesignConfig } from "@/types/plaque";
import type { PrepressFontSet } from "./fonts";
import {
  computePlaqueLayout,
  type PlaqueComputedLayout,
} from "./layout";

/** Exact conversion factor: 1 pt = 0.35277778 mm => 1 mm = 72 / 25.4 pt */
export const MM_TO_PT = 72 / 25.4;

export type SheetPreset = "A4" | "A3" | "SRA3";

export const SHEET_DIMENSIONS_MM: Record<
  SheetPreset,
  { widthMm: number; heightMm: number; label: string }
> = {
  A4: { widthMm: 210, heightMm: 297, label: "A4 (210 × 297 мм)" },
  A3: { widthMm: 297, heightMm: 420, label: "A3 (297 × 420 мм)" },
  SRA3: { widthMm: 320, heightMm: 450, label: "SRA3 (320 × 450 мм)" },
};

function fmt(n: number): string {
  return Number(n.toFixed(4)).toString();
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function hexToPdfRgb(hex: string) {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  return rgb(
    Number.isFinite(r) ? r : 0,
    Number.isFinite(g) ? g : 0,
    Number.isFinite(b) ? b : 0
  );
}

/**
 * Generates CorelDRAW X4/X5 compatible SVG 1.1 markup:
 * - Physical mm width/height + matching viewBox
 * - 100% text converted to <path> outlines (ZERO <text> nodes)
 * - No <style>, CSS variables, gradients, or alpha masks
 */
export function buildPlaqueSvgString(
  design: PlaqueDesignConfig,
  fonts: PrepressFontSet,
  options: {
    url: string;
    plaqueNumber?: string | null;
    includeGuides?: boolean;
  }
): string {
  const layout = computePlaqueLayout(design, fonts, options);
  const bodyParts: string[] = [];

  for (const item of layout.primitives) {
    if (item.kind === "path") {
      const attrs: string[] = [];
      if (item.id) attrs.push(`id="${escapeXmlAttr(item.id)}"`);
      attrs.push(`d="${item.d}"`);
      attrs.push(`fill="${item.fill ? escapeXmlAttr(item.fill) : "none"}"`);
      if (item.stroke) {
        attrs.push(`stroke="${escapeXmlAttr(item.stroke)}"`);
        attrs.push(
          `stroke-width="${fmt(item.strokeWidthMm ?? 0.2)}"`
        );
        attrs.push(`stroke-linecap="round"`);
        attrs.push(`stroke-linejoin="round"`);
      }
      bodyParts.push(`  <path ${attrs.join(" ")}/>`);
    } else if (item.kind === "qr") {
      bodyParts.push(
        `  <path id="QRCode" d="${item.svgPathD}" fill="${escapeXmlAttr(item.fill)}"/>`
      );
    } else if (item.kind === "png-logo") {
      bodyParts.push(
        `  <image x="${fmt(item.xMm)}" y="${fmt(item.yMm)}" width="${fmt(item.widthMm)}" height="${fmt(item.heightMm)}" href="${escapeXmlAttr(item.dataUrl)}" xlink:href="${escapeXmlAttr(item.dataUrl)}" preserveAspectRatio="xMidYMid meet"/>`
      );
    } else if (item.kind === "svg-logo") {
      const vb = item.parsed.viewBox;
      const uniformScale = Math.min(
        item.widthMm / vb.width,
        item.heightMm / vb.height
      );
      const tx =
        item.xMm +
        (item.widthMm - vb.width * uniformScale) / 2 -
        vb.x * uniformScale;
      const ty =
        item.yMm +
        (item.heightMm - vb.height * uniformScale) / 2 -
        vb.y * uniformScale;
      bodyParts.push(
        `  <g id="ClientLogo" transform="translate(${fmt(tx)}, ${fmt(ty)}) scale(${fmt(uniformScale)})">${item.parsed.innerMarkup}</g>`
      );
    }
  }

  if (options.includeGuides) {
    const g = layout.guides;
    bodyParts.push(
      `  <g id="PreviewGuides">`,
      `    <line x1="${fmt(g.centerXMm)}" y1="0" x2="${fmt(g.centerXMm)}" y2="${fmt(layout.pageHeightMm)}" stroke="#7089BA" stroke-width="0.25" stroke-dasharray="1.5 1.5"/>`,
      `    <line x1="0" y1="${fmt(g.centerYMm)}" x2="${fmt(layout.pageWidthMm)}" y2="${fmt(g.centerYMm)}" stroke="#7089BA" stroke-width="0.25" stroke-dasharray="1.5 1.5"/>`,
      `    <rect x="${fmt(g.safeLeftMm)}" y="${fmt(g.safeTopMm)}" width="${fmt(g.safeRightMm - g.safeLeftMm)}" height="${fmt(g.safeBottomMm - g.safeTopMm)}" fill="none" stroke="#7089BA" stroke-width="0.2" stroke-dasharray="1 1.5"/>`,
      `  </g>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" width="${fmt(layout.pageWidthMm)}mm" height="${fmt(layout.pageHeightMm)}mm" viewBox="0 0 ${fmt(layout.pageWidthMm)} ${fmt(layout.pageHeightMm)}">
${bodyParts.join("\n")}
</svg>`;
}

function decodeDataUrlBytes(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(",");
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  if (typeof Buffer !== "undefined") {
    return Uint8Array.from(Buffer.from(base64, "base64"));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function drawLayoutOntoPdfPage(params: {
  pdfDoc: PDFDocument;
  page: PDFPage;
  layout: PlaqueComputedLayout;
  cellXMm: number;
  cellYMm: number;
  sheetHeightMm: number;
  rotated90Cw?: boolean;
  pngCache: Map<string, PDFImage>;
}) {
  const {
    pdfDoc,
    page,
    layout,
    cellXMm,
    cellYMm,
    sheetHeightMm,
    rotated90Cw = false,
    pngCache,
  } = params;

  const anchorXPt = rotated90Cw
    ? (cellXMm + layout.pageHeightMm) * MM_TO_PT
    : cellXMm * MM_TO_PT;
  const anchorYPt = (sheetHeightMm - cellYMm) * MM_TO_PT;
  const rotOpt = rotated90Cw ? { rotate: degrees(-90) } : {};

  for (const item of layout.primitives) {
    if (item.kind === "path") {
      page.drawSvgPath(item.d, {
        x: anchorXPt,
        y: anchorYPt,
        scale: MM_TO_PT,
        ...rotOpt,
        ...(item.fill ? { color: hexToPdfRgb(item.fill) } : {}),
        ...(item.stroke
          ? {
              borderColor: hexToPdfRgb(item.stroke),
              // drawSvgPath scales the stroke too. A second conversion merges the NFC waves.
              borderWidth: item.strokeWidthMm ?? 0.2,
              borderLineCap: LineCapStyle.Round,
            }
          : {}),
      });
    } else if (item.kind === "qr") {
      const fillColor = hexToPdfRgb(item.fill);
      for (const run of item.runs) {
        if (!rotated90Cw) {
          page.drawRectangle({
            x: (cellXMm + run.x) * MM_TO_PT,
            y: (sheetHeightMm - (cellYMm + run.y + run.h)) * MM_TO_PT,
            width: run.w * MM_TO_PT,
            height: run.h * MM_TO_PT,
            color: fillColor,
          });
        } else {
          page.drawRectangle({
            x: (cellXMm + layout.pageHeightMm - run.y - run.h) * MM_TO_PT,
            y: (sheetHeightMm - (cellYMm + run.x + run.w)) * MM_TO_PT,
            width: run.h * MM_TO_PT,
            height: run.w * MM_TO_PT,
            color: fillColor,
          });
        }
      }
    } else if (item.kind === "png-logo") {
      let embedded = pngCache.get(item.dataUrl);
      if (!embedded) {
        const bytes = decodeDataUrlBytes(item.dataUrl);
        embedded = await pdfDoc.embedPng(bytes);
        pngCache.set(item.dataUrl, embedded);
      }
      if (!rotated90Cw) {
        page.drawImage(embedded, {
          x: (cellXMm + item.xMm) * MM_TO_PT,
          y: (sheetHeightMm - (cellYMm + item.yMm + item.heightMm)) * MM_TO_PT,
          width: item.widthMm * MM_TO_PT,
          height: item.heightMm * MM_TO_PT,
        });
      } else {
        page.drawImage(embedded, {
          x:
            (cellXMm + layout.pageHeightMm - item.yMm - item.heightMm) *
            MM_TO_PT,
          y: (sheetHeightMm - (cellYMm + item.xMm)) * MM_TO_PT,
          width: item.widthMm * MM_TO_PT,
          height: item.heightMm * MM_TO_PT,
          rotate: degrees(-90),
        });
      }
    } else if (item.kind === "svg-logo") {
      const vb = item.parsed.viewBox;
      const scaleX = item.widthMm / vb.width;
      const scaleY = item.heightMm / vb.height;
      const uniformScale = Math.min(scaleX, scaleY);
      const offsetX =
        item.xMm + (item.widthMm - vb.width * uniformScale) / 2 - vb.x * uniformScale;
      const offsetY =
        item.yMm + (item.heightMm - vb.height * uniformScale) / 2 - vb.y * uniformScale;

      for (const shape of item.parsed.shapes) {
        const pathXPt = rotated90Cw
          ? (cellXMm + layout.pageHeightMm - offsetY) * MM_TO_PT
          : (cellXMm + offsetX) * MM_TO_PT;
        const pathYPt = rotated90Cw
          ? (sheetHeightMm - (cellYMm + offsetX)) * MM_TO_PT
          : (sheetHeightMm - (cellYMm + offsetY)) * MM_TO_PT;

        page.drawSvgPath(shape.d, {
          x: pathXPt,
          y: pathYPt,
          scale: uniformScale * MM_TO_PT,
          ...rotOpt,
          ...(shape.fill ? { color: hexToPdfRgb(shape.fill) } : {}),
          ...(shape.stroke
            ? {
                borderColor: hexToPdfRgb(shape.stroke),
                borderWidth: shape.strokeWidth ?? 1,
                borderLineCap: LineCapStyle.Round,
              }
            : {}),
        });
      }
    }
  }
}

/**
 * Saves pdf-lib document without object streams and patches the PDF header to
 * %PDF-1.4 for older workflows. Import should be verified in the target application.
 */
async function finalizePdf14Bytes(pdfDoc: PDFDocument): Promise<Uint8Array> {
  pdfDoc.setProducer("scantap.review Prepress Engine");
  pdfDoc.setCreator("scantap.review (PDF 1.4)");
  const bytes = await pdfDoc.save({ useObjectStreams: false });
  const copy = new Uint8Array(bytes);
  // "%PDF-1.7" -> "%PDF-1.4" (index 7 is '7' -> '4' = ASCII 0x34)
  if (
    copy[0] === 0x25 &&
    copy[1] === 0x50 &&
    copy[2] === 0x44 &&
    copy[3] === 0x46 &&
    copy[4] === 0x2d &&
    copy[5] === 0x31 &&
    copy[6] === 0x2e
  ) {
    copy[7] = 0x34;
  }
  return copy;
}

export async function buildPlaquePdfBytes(
  design: PlaqueDesignConfig,
  fonts: PrepressFontSet,
  options: {
    url: string;
    plaqueNumber?: string | null;
  }
): Promise<Uint8Array> {
  const layout = computePlaqueLayout(design, fonts, options);
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([
    layout.pageWidthMm * MM_TO_PT,
    layout.pageHeightMm * MM_TO_PT,
  ]);
  const pngCache = new Map<string, PDFImage>();

  await drawLayoutOntoPdfPage({
    pdfDoc,
    page,
    layout,
    cellXMm: 0,
    cellYMm: 0,
    sheetHeightMm: layout.pageHeightMm,
    pngCache,
  });

  return finalizePdf14Bytes(pdfDoc);
}

export interface ImpositionItem {
  url: string;
  plaqueNumber?: string | null;
}

export function computeImpositionGrid(
  plaquePageWidthMm: number,
  plaquePageHeightMm: number,
  sheetPreset: SheetPreset,
  sheetMarginMm = 5,
  cellGapMm = 2
) {
  const sheet = SHEET_DIMENSIONS_MM[sheetPreset];
  const usableW = sheet.widthMm - sheetMarginMm * 2;
  const usableH = sheet.heightMm - sheetMarginMm * 2;

  const fitCols = (w: number) =>
    Math.max(0, Math.floor((usableW + cellGapMm) / (w + cellGapMm)));
  const fitRows = (h: number) =>
    Math.max(0, Math.floor((usableH + cellGapMm) / (h + cellGapMm)));

  const normalCols = fitCols(plaquePageWidthMm);
  const normalRows = fitRows(plaquePageHeightMm);
  const normalTotal = normalCols * normalRows;

  const rotCols = fitCols(plaquePageHeightMm);
  const rotRows = fitRows(plaquePageWidthMm);
  const rotTotal = rotCols * rotRows;

  const rotated90Cw = rotTotal > normalTotal;
  const cols = rotated90Cw ? rotCols : normalCols;
  const rows = rotated90Cw ? rotRows : normalRows;
  const cellWidthMm = rotated90Cw ? plaquePageHeightMm : plaquePageWidthMm;
  const cellHeightMm = rotated90Cw ? plaquePageWidthMm : plaquePageHeightMm;

  return {
    sheetWidthMm: sheet.widthMm,
    sheetHeightMm: sheet.heightMm,
    cols,
    rows,
    perSheet: cols * rows,
    rotated90Cw,
    cellWidthMm,
    cellHeightMm,
    cellGapMm,
  };
}

/**
 * Generates a multi-page print-sheet imposition PDF (A4 / A3 / SRA3) with
 * automatic rotation optimization and centered grid layout.
 */
export async function buildImpositionPdfBytes(
  design: PlaqueDesignConfig,
  fonts: PrepressFontSet,
  items: ImpositionItem[],
  sheetPreset: SheetPreset,
  cellGapMm = 2
): Promise<Uint8Array> {
  if (!items.length) throw new Error("Выберите таблички для печати.");
  const sampleLayout = computePlaqueLayout(design, fonts, items[0]);

  const grid = computeImpositionGrid(
    sampleLayout.pageWidthMm,
    sampleLayout.pageHeightMm,
    sheetPreset,
    5,
    cellGapMm
  );

  if (!grid.perSheet) throw new Error("Макет с вылетами не помещается на лист.");

  const gridWidthMm =
    grid.cols * grid.cellWidthMm + Math.max(0, grid.cols - 1) * grid.cellGapMm;
  const gridHeightMm =
    grid.rows * grid.cellHeightMm + Math.max(0, grid.rows - 1) * grid.cellGapMm;
  const startXMm = Math.max(0, (grid.sheetWidthMm - gridWidthMm) / 2);
  const startYMm = Math.max(0, (grid.sheetHeightMm - gridHeightMm) / 2);

  const pdfDoc = await PDFDocument.create();
  const pngCache = new Map<string, PDFImage>();

  for (let i = 0; i < items.length; i += grid.perSheet) {
    const page = pdfDoc.addPage([
      grid.sheetWidthMm * MM_TO_PT,
      grid.sheetHeightMm * MM_TO_PT,
    ]);
    const chunk = items.slice(i, i + grid.perSheet);

    for (let slot = 0; slot < chunk.length; slot += 1) {
      const col = slot % grid.cols;
      const row = Math.floor(slot / grid.cols);
      const cellXMm = startXMm + col * (grid.cellWidthMm + grid.cellGapMm);
      const cellYMm = startYMm + row * (grid.cellHeightMm + grid.cellGapMm);
      const layout = computePlaqueLayout(design, fonts, chunk[slot]);

      await drawLayoutOntoPdfPage({
        pdfDoc,
        page,
        layout,
        cellXMm,
        cellYMm,
        sheetHeightMm: grid.sheetHeightMm,
        rotated90Cw: grid.rotated90Cw,
        pngCache,
      });
    }
  }

  return finalizePdf14Bytes(pdfDoc);
}

export async function buildBatchZipBlob(
  design: PlaqueDesignConfig,
  fonts: PrepressFontSet,
  items: { url: string; plaqueNumber: string }[],
  format: "pdf" | "svg",
  filePrefix: string,
  onProgress?: (done: number, total: number) => void
): Promise<Blob> {
  const zip = new JSZip();
  const safePrefix = filePrefix.replace(/[^a-z0-9-_]/gi, "-") || "plaque";

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const fileName = `${safePrefix}-${item.plaqueNumber}.${format}`;
    if (format === "svg") {
      const svg = buildPlaqueSvgString(design, fonts, {
        url: item.url,
        plaqueNumber: item.plaqueNumber,
      });
      zip.file(fileName, svg);
    } else {
      const pdfBytes = await buildPlaquePdfBytes(design, fonts, {
        url: item.url,
        plaqueNumber: item.plaqueNumber,
      });
      zip.file(fileName, pdfBytes);
    }
    onProgress?.(i + 1, items.length);
  }

  return zip.generateAsync({ type: "blob" });
}

/**
 * Renders the exact vector SVG plaque at 300 DPI PNG in the browser for quick
 * client approval in WhatsApp / Telegram.
 */
export async function renderPlaquePngBlob(
  design: PlaqueDesignConfig,
  fonts: PrepressFontSet,
  options: { url: string; plaqueNumber?: string | null; dpi?: number }
): Promise<Blob> {
  const dpi = options.dpi ?? 300;
  const layout = computePlaqueLayout(design, fonts, options);
  const svgString = buildPlaqueSvgString(design, fonts, {
    url: options.url,
    plaqueNumber: options.plaqueNumber,
  });

  const pxWidth = Math.max(100, Math.round((layout.pageWidthMm / 25.4) * dpi));
  const pxHeight = Math.max(100, Math.round((layout.pageHeightMm / 25.4) * dpi));

  const svgBlob = new Blob([svgString], {
    type: "image/svg+xml;charset=utf-8",
  });
  const blobUrl = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.decoding = "sync";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to rasterize SVG plaque."));
      img.src = blobUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = pxWidth;
    canvas.height = pxHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable.");
    ctx.drawImage(img, 0, 0, pxWidth, pxHeight);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error("PNG encoding failed.")),
        "image/png"
      );
    });
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}
