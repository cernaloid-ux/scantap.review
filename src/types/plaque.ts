export type PlaqueThemePreset = "light" | "dark" | "blueprint";

export type PlaqueLayoutPreset = "classic" | "compact" | "branded";

export type PlaqueAlignment = "center" | "left";

export type BrandCornerPosition = "bottom-right" | "bottom-left" | "hidden";

export type LogoFormat = "svg" | "png";

export interface PlaqueLogoAsset {
  format: LogoFormat;
  /** Data URL for PNG (`data:image/png;base64,...`) or raw SVG markup for SVG */
  data: string;
  /** Intrinsic aspect ratio (width / height) */
  aspectRatio: number;
  /** Original filename for display */
  fileName?: string;
}

export interface PlaqueDesignConfig {
  // Physical dimensions in millimeters
  widthMm: number;
  heightMm: number;
  cornerRadiusMm: number;
  bleedMm: number;
  showCutContour: boolean;
  showCropMarks: boolean;

  // Theme & Colors
  themePreset: PlaqueThemePreset;
  backgroundColor: string;
  textColor: string;
  subtitleColor: string;
  qrColor: string;
  accentColor: string;
  nfcColor: string;

  // Content
  headline: string;
  subtitle: string;
  brandText: string;
  brandPosition: BrandCornerPosition;

  // Toggles
  showGoogleIcon: boolean;
  showStars: boolean;
  showNfcIcon: boolean;
  showPlaqueNumber: boolean;

  // Client Logo
  logo: PlaqueLogoAsset | null;
  logoSizeMm: number;

  // Sizing & Typography
  qrSizeMm: number;
  fontScale: number;

  // Layout & Spacing
  layoutPreset: PlaqueLayoutPreset;
  alignment: PlaqueAlignment;
  paddingTopMm: number;
  paddingBottomMm: number;
  blockGapMm: number;
}

export interface PlaqueFormatPreset {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
  cornerRadiusMm: number;
}

export const PLAQUE_FORMAT_PRESETS: PlaqueFormatPreset[] = [
  { id: "100x150", label: "100 × 150 мм", widthMm: 100, heightMm: 150, cornerRadiusMm: 5 },
  { id: "120x170", label: "120 × 170 мм", widthMm: 120, heightMm: 170, cornerRadiusMm: 6 },
  { id: "100x100", label: "100 × 100 мм", widthMm: 100, heightMm: 100, cornerRadiusMm: 5 },
  { id: "85x55", label: "85 × 55 мм (карта)", widthMm: 85, heightMm: 55, cornerRadiusMm: 3 },
];

export const PLAQUE_THEME_PRESETS: Record<
  PlaqueThemePreset,
  Pick<
    PlaqueDesignConfig,
    "backgroundColor" | "textColor" | "subtitleColor" | "qrColor" | "accentColor" | "nfcColor"
  >
> = {
  light: {
    backgroundColor: "#FFFFFF",
    textColor: "#000000",
    subtitleColor: "#4D4D4D",
    qrColor: "#000000",
    accentColor: "#F59E0B",
    nfcColor: "#000000",
  },
  dark: {
    backgroundColor: "#0A0A0A",
    textColor: "#FFFFFF",
    subtitleColor: "#ABABAB",
    qrColor: "#FFFFFF",
    accentColor: "#FBBF24",
    nfcColor: "#FFFFFF",
  },
  blueprint: {
    backgroundColor: "#1C1C1C",
    textColor: "#FFFFFF",
    subtitleColor: "#808080",
    qrColor: "#FFFFFF",
    accentColor: "#7089BA",
    nfcColor: "#7089BA",
  },
};

export const DEFAULT_PLAQUE_DESIGN: PlaqueDesignConfig = {
  widthMm: 100,
  heightMm: 150,
  cornerRadiusMm: 5,
  bleedMm: 2,
  showCutContour: true,
  showCropMarks: true,

  themePreset: "light",
  ...PLAQUE_THEME_PRESETS.light,

  headline: "Review us on Google",
  subtitle: "Tap your phone or scan QR code",
  brandText: "scantap.review",
  brandPosition: "bottom-right",

  showGoogleIcon: true,
  showStars: true,
  showNfcIcon: true,
  showPlaqueNumber: true,

  logo: null,
  logoSizeMm: 18,

  qrSizeMm: 46,
  fontScale: 1,

  layoutPreset: "classic",
  alignment: "center",
  paddingTopMm: 10,
  paddingBottomMm: 10,
  blockGapMm: 5,
};

export function mergePlaqueDesign(
  partial?: Partial<PlaqueDesignConfig> | null
): PlaqueDesignConfig {
  if (!partial) return { ...DEFAULT_PLAQUE_DESIGN };
  return {
    ...DEFAULT_PLAQUE_DESIGN,
    ...partial,
    logo: partial.logo ?? null,
  };
}
