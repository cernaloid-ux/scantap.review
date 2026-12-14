export interface ExtractedSvgShape {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface ParsedSvgLogo {
  viewBox: { x: number; y: number; width: number; height: number };
  aspectRatio: number;
  /** Sanitized inner markup for CorelDRAW-safe SVG embedding */
  innerMarkup: string;
  /** Flattened basic vector shapes for pure vector PDF export */
  shapes: ExtractedSvgShape[];
}

function getAttr(tag: string, name: string): string | undefined {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i");
  const m = re.exec(tag);
  return m ? (m[1] ?? m[2]) : undefined;
}

function parseStyleProps(styleStr: string | undefined): Record<string, string> {
  if (!styleStr) return {};
  const map: Record<string, string> = {};
  for (const part of styleStr.split(";")) {
    const idx = part.indexOf(":");
    if (idx > 0) {
      const k = part.slice(0, idx).trim().toLowerCase();
      const v = part.slice(idx + 1).trim();
      if (k && v) map[k] = v;
    }
  }
  return map;
}

function resolveColor(val: string | undefined): string | undefined {
  if (!val) return undefined;
  const trimmed = val.trim();
  if (!trimmed || trimmed === "none" || trimmed === "transparent") return "none";
  if (/^#[0-9a-f]{3,8}$/i.test(trimmed)) return trimmed;
  const rgbMatch = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i.exec(trimmed);
  if (rgbMatch) {
    const toHex = (n: string) =>
      Math.min(255, Math.max(0, Number(n)))
        .toString(16)
        .padStart(2, "0");
    return `#${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`;
  }
  const named: Record<string, string> = {
    black: "#000000",
    white: "#FFFFFF",
    red: "#FF0000",
    blue: "#0000FF",
    green: "#008000",
    gray: "#808080",
    grey: "#808080",
    currentcolor: "#000000",
  };
  return named[trimmed.toLowerCase()];
}

function rectToPath(
  x: number,
  y: number,
  w: number,
  h: number,
  rx = 0,
  ry = 0
): string {
  const rX = Math.min(rx || ry, w / 2);
  const rY = Math.min(ry || rx, h / 2);
  if (rX <= 0 || rY <= 0) {
    return `M${x} ${y}h${w}v${h}h${-w}Z`;
  }
  return [
    `M${x + rX} ${y}`,
    `h${w - 2 * rX}`,
    `a${rX} ${rY} 0 0 1 ${rX} ${rY}`,
    `v${h - 2 * rY}`,
    `a${rX} ${rY} 0 0 1 ${-rX} ${rY}`,
    `h${-(w - 2 * rX)}`,
    `a${rX} ${rY} 0 0 1 ${-rX} ${-rY}`,
    `v${-(h - 2 * rY)}`,
    `a${rX} ${rY} 0 0 1 ${rX} ${-rY}Z`,
  ].join("");
}

function circleToPath(cx: number, cy: number, r: number): string {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
}

function ellipseToPath(cx: number, cy: number, rx: number, ry: number): string {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
}

function pointsToPath(pointsStr: string, close: boolean): string {
  const nums = pointsStr
    .trim()
    .split(/[\s,]+/)
    .map(Number)
    .filter((n) => Number.isFinite(n));
  if (nums.length < 4) return "";
  const parts: string[] = [`M${nums[0]} ${nums[1]}`];
  for (let i = 2; i + 1 < nums.length; i += 2) {
    parts.push(`L${nums[i]} ${nums[i + 1]}`);
  }
  if (close) parts.push("Z");
  return parts.join("");
}

export function parseAndSanitizeSvgLogo(rawSvg: string): ParsedSvgLogo {
  // Strip unsafe tags and event handlers
  const cleaned = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*')/gi, "");

  const svgOpenMatch = /<svg\b([^>]*)>/i.exec(cleaned);
  const svgAttrs = svgOpenMatch?.[1] ?? "";

  let vbX = 0;
  let vbY = 0;
  let vbW = 100;
  let vbH = 100;

  const viewBoxAttr = getAttr(svgAttrs, "viewBox");
  if (viewBoxAttr) {
    const parts = viewBoxAttr
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (parts.length === 4 && parts.every(Number.isFinite) && parts[2] > 0 && parts[3] > 0) {
      [vbX, vbY, vbW, vbH] = parts;
    }
  } else {
    const wAttr = Number.parseFloat(getAttr(svgAttrs, "width") ?? "");
    const hAttr = Number.parseFloat(getAttr(svgAttrs, "height") ?? "");
    if (Number.isFinite(wAttr) && wAttr > 0 && Number.isFinite(hAttr) && hAttr > 0) {
      vbW = wAttr;
      vbH = hAttr;
    }
  }

  const innerStart = svgOpenMatch ? svgOpenMatch.index + svgOpenMatch[0].length : 0;
  const innerEnd = cleaned.toLowerCase().lastIndexOf("</svg>");
  const innerMarkup = (innerEnd > innerStart ? cleaned.slice(innerStart, innerEnd) : cleaned).trim();

  // Extract shapes for pure vector PDF export
  const shapes: ExtractedSvgShape[] = [];
  const rootFill = resolveColor(getAttr(svgAttrs, "fill"));
  const rootStroke = resolveColor(getAttr(svgAttrs, "stroke"));

  const tagRegex = /<(path|rect|circle|ellipse|polygon|polyline|line)\b([^>]*)\/?>/gi;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(innerMarkup)) !== null) {
    const tagName = match[1].toLowerCase();
    const attrs = match[2];
    const styleProps = parseStyleProps(getAttr(attrs, "style"));

    const rawFill = getAttr(attrs, "fill") ?? styleProps.fill;
    const rawStroke = getAttr(attrs, "stroke") ?? styleProps.stroke;
    const rawStrokeWidth =
      getAttr(attrs, "stroke-width") ?? styleProps["stroke-width"];

    const fill =
      rawFill !== undefined
        ? resolveColor(rawFill)
        : rootFill ?? (rawStroke ? "none" : "#000000");
    const stroke =
      rawStroke !== undefined ? resolveColor(rawStroke) : rootStroke;
    const strokeWidth = rawStrokeWidth
      ? Number.parseFloat(rawStrokeWidth) || 1
      : stroke && stroke !== "none"
        ? 1
        : undefined;

    let d = "";
    if (tagName === "path") {
      d = getAttr(attrs, "d") ?? "";
    } else if (tagName === "rect") {
      const x = Number.parseFloat(getAttr(attrs, "x") ?? "0") || 0;
      const y = Number.parseFloat(getAttr(attrs, "y") ?? "0") || 0;
      const w = Number.parseFloat(getAttr(attrs, "width") ?? "0") || 0;
      const h = Number.parseFloat(getAttr(attrs, "height") ?? "0") || 0;
      const rx = Number.parseFloat(getAttr(attrs, "rx") ?? "0") || 0;
      const ry = Number.parseFloat(getAttr(attrs, "ry") ?? "0") || 0;
      if (w > 0 && h > 0) d = rectToPath(x, y, w, h, rx, ry);
    } else if (tagName === "circle") {
      const cx = Number.parseFloat(getAttr(attrs, "cx") ?? "0") || 0;
      const cy = Number.parseFloat(getAttr(attrs, "cy") ?? "0") || 0;
      const r = Number.parseFloat(getAttr(attrs, "r") ?? "0") || 0;
      if (r > 0) d = circleToPath(cx, cy, r);
    } else if (tagName === "ellipse") {
      const cx = Number.parseFloat(getAttr(attrs, "cx") ?? "0") || 0;
      const cy = Number.parseFloat(getAttr(attrs, "cy") ?? "0") || 0;
      const rx = Number.parseFloat(getAttr(attrs, "rx") ?? "0") || 0;
      const ry = Number.parseFloat(getAttr(attrs, "ry") ?? "0") || 0;
      if (rx > 0 && ry > 0) d = ellipseToPath(cx, cy, rx, ry);
    } else if (tagName === "polygon") {
      d = pointsToPath(getAttr(attrs, "points") ?? "", true);
    } else if (tagName === "polyline") {
      d = pointsToPath(getAttr(attrs, "points") ?? "", false);
    } else if (tagName === "line") {
      const x1 = Number.parseFloat(getAttr(attrs, "x1") ?? "0") || 0;
      const y1 = Number.parseFloat(getAttr(attrs, "y1") ?? "0") || 0;
      const x2 = Number.parseFloat(getAttr(attrs, "x2") ?? "0") || 0;
      const y2 = Number.parseFloat(getAttr(attrs, "y2") ?? "0") || 0;
      d = `M${x1} ${y1}L${x2} ${y2}`;
    }

    if (d) {
      shapes.push({
        d,
        fill: fill === "none" ? undefined : fill,
        stroke: stroke === "none" ? undefined : stroke,
        strokeWidth,
      });
    }
  }

  return {
    viewBox: { x: vbX, y: vbY, width: vbW, height: vbH },
    aspectRatio: vbW / vbH,
    innerMarkup,
    shapes,
  };
}
