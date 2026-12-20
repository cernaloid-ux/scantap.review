export type PlaqueThemePreset = "light" | "dark" | "blueprint";

export type PlaqueLayoutPreset = "classic" | "compact" | "branded";

export type PlaqueAlignment = "left" | "center" | "right";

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

export interface PlaqueElementOffsetsY {
  logoMm: number;
  badgeMm: number;
  headlineMm: number;
  qrMm: number;
  subtitleMm: number;
  brandMm: number;
}

export interface PlaqueElementAlignments {
  logo?: PlaqueAlignment;
  badge?: PlaqueAlignment;
  headline?: PlaqueAlignment;
  qr?: PlaqueAlignment;
  subtitle?: PlaqueAlignment;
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
  qrQuietZoneBg: boolean;
  qrQuietZoneColor: string;
  accentColor: string;
  nfcColor: string;
  showBlueprintBorder: boolean;

  // Content
  headline: string;
  subtitle: string;
  brandText: string;
  brandPosition: BrandCornerPosition;

  // Toggles
  showGoogleIcon: boolean;
  showTripAdvisorIcon?: boolean;
  showStars: boolean;
  showNfcIcon: boolean;
  showPlaqueNumber: boolean;

  // Client Logo
  logo: PlaqueLogoAsset | null;
  logoSizeMm: number;

  // Sizing & Typography
  qrSizeMm: number;
  fontScale: number;
  badgeScale: number;
  headlineScale: number;
  subtitleScale: number;
  brandScale: number;

  // Layout & Spacing
  layoutPreset: PlaqueLayoutPreset;
  alignment: PlaqueAlignment;
  elementAlignments: PlaqueElementAlignments;
  elementOffsetsY: PlaqueElementOffsetsY;
  elementOffsetsX?: Partial<PlaqueElementOffsetsY>;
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
  { id: "60x60-square", label: "60 × 60 мм (квадрат 3D)", widthMm: 60, heightMm: 60, cornerRadiusMm: 5 },
  { id: "60x60-round", label: "Ø 60 мм (круг 3D)", widthMm: 60, heightMm: 60, cornerRadiusMm: 30 },
  { id: "100x150", label: "100 × 150 мм", widthMm: 100, heightMm: 150, cornerRadiusMm: 5 },
  { id: "120x170", label: "120 × 170 мм", widthMm: 120, heightMm: 170, cornerRadiusMm: 6 },
  { id: "100x100", label: "100 × 100 мм", widthMm: 100, heightMm: 100, cornerRadiusMm: 5 },
  { id: "85x55", label: "85 × 55 мм (карта)", widthMm: 85, heightMm: 55, cornerRadiusMm: 3 },
];

export const PLAQUE_THEME_PRESETS: Record<
  PlaqueThemePreset,
  Pick<
    PlaqueDesignConfig,
    | "backgroundColor"
    | "textColor"
    | "subtitleColor"
    | "qrColor"
    | "qrQuietZoneBg"
    | "qrQuietZoneColor"
    | "accentColor"
    | "nfcColor"
    | "showBlueprintBorder"
  >
> = {
  light: {
    backgroundColor: "#FFFFFF",
    textColor: "#000000",
    subtitleColor: "#4D4D4D",
    qrColor: "#000000",
    qrQuietZoneBg: false,
    qrQuietZoneColor: "#FFFFFF",
    accentColor: "#F59E0B",
    nfcColor: "#000000",
    showBlueprintBorder: false,
  },
  dark: {
    backgroundColor: "#0A0A0A",
    textColor: "#FFFFFF",
    subtitleColor: "#ABABAB",
    qrColor: "#000000",
    qrQuietZoneBg: true,
    qrQuietZoneColor: "#FFFFFF",
    accentColor: "#FBBF24",
    nfcColor: "#FFFFFF",
    showBlueprintBorder: false,
  },
  blueprint: {
    backgroundColor: "#1C1C1C",
    textColor: "#FFFFFF",
    subtitleColor: "#808080",
    qrColor: "#FFFFFF",
    qrQuietZoneBg: false,
    qrQuietZoneColor: "#FFFFFF",
    accentColor: "#7089BA",
    nfcColor: "#7089BA",
    showBlueprintBorder: true,
  },
};

export const DEFAULT_ELEMENT_OFFSETS_Y: PlaqueElementOffsetsY = {
  logoMm: 0,
  badgeMm: 0,
  headlineMm: 0,
  qrMm: 0,
  subtitleMm: 0,
  brandMm: 0,
};

export const DEFAULT_PLAQUE_DESIGN: PlaqueDesignConfig = {
  widthMm: 60,
  heightMm: 60,
  cornerRadiusMm: 5,
  bleedMm: 2,
  showCutContour: true,
  showCropMarks: true,

  themePreset: "light",
  ...PLAQUE_THEME_PRESETS.light,

  headline: "Review us on Google",
  subtitle: "Tap NFC or scan QR",
  brandText: "scantap.review",
  brandPosition: "bottom-right",

  showGoogleIcon: true,
  showTripAdvisorIcon: false,
  showStars: true,
  showNfcIcon: true,
  showPlaqueNumber: true,

  logo: null,
  logoSizeMm: 12,

  qrSizeMm: 24,
  fontScale: 1,
  badgeScale: 1,
  headlineScale: 1,
  subtitleScale: 1,
  brandScale: 1,

  layoutPreset: "classic",
  alignment: "center",
  elementAlignments: {},
  elementOffsetsY: { ...DEFAULT_ELEMENT_OFFSETS_Y },
  paddingTopMm: 4,
  paddingBottomMm: 4,
  blockGapMm: 2,
};

export interface PlaqueTemplatePreset {
  id: string;
  name: string;
  subtitle: string;
  patch: Partial<PlaqueDesignConfig>;
}

export const PLAQUE_TEMPLATES: PlaqueTemplatePreset[] = [
  {
    id: "google-classic-light",
    name: "Google Classic Light",
    subtitle: "Белый матовый фон, G + 5 золотых звёзд, QR + NFC рядом",
    patch: {
      themePreset: "light",
      ...PLAQUE_THEME_PRESETS.light,
      headline: "Review us on Google",
      subtitle: "Tap NFC or scan QR",
      showGoogleIcon: true,
      showTripAdvisorIcon: false,
      showStars: true,
      showNfcIcon: true,
      layoutPreset: "classic",
      alignment: "center",
      brandPosition: "bottom-right",
      qrSizeMm: 24,
    },
  },
  {
    id: "google-stealth-dark",
    name: "Google Stealth Dark",
    subtitle: "Чёрный фон + белая Quiet Zone подложка под QR для уверенного скана",
    patch: {
      themePreset: "dark",
      ...PLAQUE_THEME_PRESETS.dark,
      headline: "Review us on Google",
      subtitle: "Tap NFC or scan QR",
      showGoogleIcon: true,
      showTripAdvisorIcon: false,
      showStars: true,
      showNfcIcon: true,
      layoutPreset: "classic",
      alignment: "center",
      brandPosition: "bottom-right",
      qrSizeMm: 24,
    },
  },
  {
    id: "tripadvisor-black",
    name: "TripAdvisor Black 6×6",
    subtitle: "Чёрный 3D-стикер 6×6 см, изумрудная сова + 5 кружков рейтинга",
    patch: {
      themePreset: "dark",
      ...PLAQUE_THEME_PRESETS.dark,
      accentColor: "#00AA6C",
      nfcColor: "#FFFFFF",
      headline: "TripAdvisor",
      subtitle: "Tap NFC or scan QR",
      showGoogleIcon: false,
      showTripAdvisorIcon: true,
      showStars: true,
      showNfcIcon: true,
      layoutPreset: "classic",
      alignment: "center",
      brandPosition: "bottom-right",
      qrSizeMm: 24,
    },
  },
  {
    id: "tripadvisor-white-round",
    name: "TripAdvisor White Ø60",
    subtitle: "Белый глянцевый стикер для отелей и ресторанов",
    patch: {
      themePreset: "light",
      ...PLAQUE_THEME_PRESETS.light,
      accentColor: "#00AA6C",
      nfcColor: "#000000",
      headline: "TripAdvisor",
      subtitle: "Tap NFC or scan QR",
      showGoogleIcon: false,
      showTripAdvisorIcon: true,
      showStars: true,
      showNfcIcon: true,
      layoutPreset: "classic",
      alignment: "center",
      brandPosition: "bottom-right",
      qrSizeMm: 24,
    },
  },
  {
    id: "client-brand-logo",
    name: "Client Brand + Logo",
    subtitle: "Акцент на логотип заведения сверху + аккуратный блок отзывов ниже",
    patch: {
      themePreset: "light",
      ...PLAQUE_THEME_PRESETS.light,
      headline: "Rate your visit",
      subtitle: "Tap NFC or scan QR",
      showGoogleIcon: true,
      showTripAdvisorIcon: false,
      showStars: true,
      showNfcIcon: true,
      layoutPreset: "branded",
      alignment: "center",
      logoSizeMm: 14,
      qrSizeMm: 22,
      brandPosition: "bottom-right",
    },
  },
  {
    id: "index-blueprint",
    name: "Blueprint 6×6 Edition",
    subtitle: "Графитовый фон #141414, пунктирная рамка и акцент #6798FF",
    patch: {
      themePreset: "blueprint",
      ...PLAQUE_THEME_PRESETS.blueprint,
      backgroundColor: "#141414",
      accentColor: "#6798FF",
      nfcColor: "#6798FF",
      headline: "Review us on Google",
      subtitle: "Tap NFC or scan QR",
      showGoogleIcon: false,
      showTripAdvisorIcon: false,
      showStars: true,
      showNfcIcon: true,
      layoutPreset: "classic",
      alignment: "center",
      brandPosition: "bottom-right",
      qrSizeMm: 24,
    },
  },
  {
    id: "minimal-universal",
    name: "Minimal Universal",
    subtitle: "Без иконки платформы — для меню, Instagram, Wi-Fi и логотипа",
    patch: {
      themePreset: "light",
      ...PLAQUE_THEME_PRESETS.light,
      headline: "Scan or Tap",
      subtitle: "Open digital links",
      showGoogleIcon: false,
      showTripAdvisorIcon: false,
      showStars: false,
      showNfcIcon: true,
      layoutPreset: "compact",
      alignment: "center",
      brandPosition: "bottom-right",
      qrSizeMm: 26,
    },
  },
];

export function mergePlaqueDesign(
  partial?: Partial<PlaqueDesignConfig> | null
): PlaqueDesignConfig {
  if (!partial) {
    return {
      ...DEFAULT_PLAQUE_DESIGN,
      elementAlignments: {},
      elementOffsetsY: { ...DEFAULT_ELEMENT_OFFSETS_Y },
    };
  }
  return {
    ...DEFAULT_PLAQUE_DESIGN,
    ...partial,
    logo: partial.logo ?? null,
    elementAlignments: {
      ...(partial.elementAlignments ?? {}),
    },
    elementOffsetsY: {
      ...DEFAULT_ELEMENT_OFFSETS_Y,
      ...(partial.elementOffsetsY ?? {}),
    },
  };
}
