import QRCode from "qrcode";

export interface QrRectRun {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface VectorQrMatrix {
  moduleCount: number;
  runs: QrRectRun[];
  /** Compound SVG path string in coordinate space [0..sizeMm] */
  toSvgPathData: (originXMm: number, originYMm: number, sizeMm: number) => string;
  /** Scaled runs in millimeter coordinates */
  toMmRuns: (originXMm: number, originYMm: number, sizeMm: number) => QrRectRun[];
}

function fmt(n: number): string {
  return Number(n.toFixed(4)).toString();
}

/**
 * Generates an error-corrected QR code and merges adjacent horizontal dark modules
 * into contiguous runs so CorelDRAW X4/X5 sees crisp, minimal vector curves.
 */
export function createVectorQr(url: string): VectorQrMatrix {
  const qr = QRCode.create(url || "https://scantap.review", {
    errorCorrectionLevel: "M",
  });

  const moduleCount = qr.modules.size;
  const runs: QrRectRun[] = [];

  for (let row = 0; row < moduleCount; row += 1) {
    let col = 0;
    while (col < moduleCount) {
      const dark = qr.modules.get(row, col) === 1;
      if (!dark) {
        col += 1;
        continue;
      }
      let endCol = col + 1;
      while (endCol < moduleCount && qr.modules.get(row, endCol) === 1) {
        endCol += 1;
      }
      runs.push({
        x: col,
        y: row,
        w: endCol - col,
        h: 1,
      });
      col = endCol;
    }
  }

  return {
    moduleCount,
    runs,
    toSvgPathData(originXMm: number, originYMm: number, sizeMm: number): string {
      const cell = sizeMm / moduleCount;
      // Add tiny vertical overlap (0.004 mm) to prevent hairline anti-aliasing seams between rows
      const overlap = Math.min(0.004, cell * 0.02);
      const parts: string[] = [];
      for (const run of runs) {
        const x = originXMm + run.x * cell;
        const y = originYMm + run.y * cell;
        const w = run.w * cell;
        const h = run.h * cell + overlap;
        parts.push(
          `M${fmt(x)} ${fmt(y)}h${fmt(w)}v${fmt(h)}h${fmt(-w)}Z`
        );
      }
      return parts.join("");
    },
    toMmRuns(originXMm: number, originYMm: number, sizeMm: number): QrRectRun[] {
      const cell = sizeMm / moduleCount;
      const overlap = Math.min(0.004, cell * 0.02);
      return runs.map((run) => ({
        x: originXMm + run.x * cell,
        y: originYMm + run.y * cell,
        w: run.w * cell,
        h: run.h * cell + overlap,
      }));
    },
  };
}

export function buildStandaloneQrSvg(
  url: string,
  colorHex = "#000000",
  sizeMm = 50,
  quietZoneModules = 2
): string {
  const qr = createVectorQr(url);
  const totalModules = qr.moduleCount + quietZoneModules * 2;
  const cell = sizeMm / totalModules;
  const innerSize = qr.moduleCount * cell;
  const offset = quietZoneModules * cell;
  const d = qr.toSvgPathData(offset, offset, innerSize);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="${sizeMm}mm" height="${sizeMm}mm" viewBox="0 0 ${sizeMm} ${sizeMm}">
  <rect x="0" y="0" width="${sizeMm}" height="${sizeMm}" fill="#FFFFFF"/>
  <path d="${d}" fill="${colorHex}"/>
</svg>`;
}

export async function buildStandaloneQrPngDataUrl(
  url: string,
  darkHex = "#000000",
  lightHex = "#FFFFFF",
  widthPx = 1200
): Promise<string> {
  return QRCode.toDataURL(url || "https://scantap.review", {
    width: widthPx,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: darkHex,
      light: lightHex,
    },
  });
}
