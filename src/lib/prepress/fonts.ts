import { parse, type Font } from "opentype.js";

export interface PrepressFontSet {
  regular: Font;
  medium: Font;
  bold: Font;
  black: Font;
  mono: Font;
}

const FONT_FILES = {
  regular: "Inter-Regular.ttf",
  medium: "Inter-Medium.ttf",
  bold: "Inter-Bold.ttf",
  black: "Inter-Black.ttf",
  mono: "JetBrainsMono-Medium.ttf",
} as const;

let browserFontPromise: Promise<PrepressFontSet> | null = null;
let nodeFontCache: PrepressFontSet | null = null;

function arrayBufferToFont(buf: ArrayBuffer): Font {
  return parse(buf);
}

/**
 * Loads bundled static TTF fonts into opentype.js Font instances.
 * Safe to call in both Browser (fetch from /fonts) and Node.js (fs.readFileSync).
 */
export async function loadPrepressFonts(): Promise<PrepressFontSet> {
  if (typeof window === "undefined") {
    if (nodeFontCache) return nodeFontCache;
    const fs = await import("node:fs");
    const path = await import("node:path");
    const fontsDir = path.join(process.cwd(), "public", "fonts");

    const loadNode = (fileName: string): Font => {
      const data = fs.readFileSync(path.join(fontsDir, fileName));
      const ab = data.buffer.slice(
        data.byteOffset,
        data.byteOffset + data.byteLength
      );
      return arrayBufferToFont(ab);
    };

    nodeFontCache = {
      regular: loadNode(FONT_FILES.regular),
      medium: loadNode(FONT_FILES.medium),
      bold: loadNode(FONT_FILES.bold),
      black: loadNode(FONT_FILES.black),
      mono: loadNode(FONT_FILES.mono),
    };
    return nodeFontCache;
  }

  if (!browserFontPromise) {
    browserFontPromise = (async () => {
      const entries = await Promise.all(
        (Object.entries(FONT_FILES) as [keyof PrepressFontSet, string][]).map(
          async ([key, fileName]) => {
            const res = await fetch(`/fonts/${fileName}`);
            if (!res.ok) {
              throw new Error(`Failed to load font /fonts/${fileName}`);
            }
            const buf = await res.arrayBuffer();
            return [key, arrayBufferToFont(buf)] as const;
          }
        )
      );
      return Object.fromEntries(entries) as unknown as PrepressFontSet;
    })().catch((error) => {
      browserFontPromise = null;
      throw error;
    });
  }

  return browserFontPromise;
}

export function measureTextWidthMm(
  font: Font,
  text: string,
  fontSizeMm: number
): number {
  if (!text) return 0;
  return font.getAdvanceWidth(text, fontSizeMm);
}

/**
 * Wraps arbitrary Latin/Cyrillic text into lines fitting within maxWidthMm
 * using exact opentype.js glyph advance metrics.
 */
export function wrapTextLines(
  font: Font,
  rawText: string,
  fontSizeMm: number,
  maxWidthMm: number
): string[] {
  const paragraphs = rawText.replace(/\r\n/g, "\n").split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    const words = trimmed.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (
        currentLine &&
        measureTextWidthMm(font, candidate, fontSizeMm) > maxWidthMm
      ) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = candidate;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

/**
 * Converts a single line of text into an SVG vector path data string (outlines).
 */
export function textLineToPathData(
  font: Font,
  text: string,
  xMm: number,
  baselineYMm: number,
  fontSizeMm: number
): string {
  if (!text) return "";
  const path = font.getPath(text, xMm, baselineYMm, fontSizeMm);
  return path.toPathData(3);
}
