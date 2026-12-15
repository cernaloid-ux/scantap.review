import { MEDIA, type MediaAsset } from "./media";

export type SkuPlatform = "google" | "tripadvisor" | "custom";
export type SkuShape = "square" | "round";
export type SkuColor = "black" | "white" | "custom";

export interface CatalogProduct {
  id: string;
  platform: SkuPlatform;
  shape: SkuShape;
  color: SkuColor;
  bundleQty?: number;
  media: MediaAsset;
  containMedia?: boolean;
  dimensionsLabel: string;
  title: {
    ru: string;
    ro: string;
    en: string;
  };
  subtitle: {
    ru: string;
    ro: string;
    en: string;
  };
  badge: {
    ru: string;
    ro: string;
    en: string;
  };
}

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: "google-black-square",
    platform: "google",
    shape: "square",
    color: "black",
    media: MEDIA.productGoogleBlackSquare,
    dimensionsLabel: "60 × 60 мм · R5",
    title: {
      ru: "Google Отзывы 3D · Чёрный квадрат",
      ro: "Recenzii Google 3D · Pătrat negru",
      en: "Google Reviews 3D · Black Square",
    },
    subtitle: {
      ru: "Чёрная глянцевая база, объёмная 3D-линза из смолы, NTAG213 + контрастный QR.",
      ro: "Bază neagră lucioasă, lentilă 3D din rășină epoxidică, cip NTAG213 + QR cu contrast ridicat.",
      en: "Matte black core sealed under clear 3D epoxy resin dome, NTAG213 + high-contrast QR.",
    },
    badge: {
      ru: "ХИТ ПРОДАЖ",
      ro: "CEL MAI VÂNDUT",
      en: "BESTSELLER",
    },
  },
  {
    id: "google-white-square",
    platform: "google",
    shape: "square",
    color: "white",
    media: MEDIA.productGoogleWhiteSquare,
    dimensionsLabel: "60 × 60 мм · R5",
    title: {
      ru: "Google Отзывы 3D · Белый квадрат",
      ro: "Recenzii Google 3D · Pătrat alb",
      en: "Google Reviews 3D · White Square",
    },
    subtitle: {
      ru: "Чистая белая основа для светлых стоек кофеен, клиник, салонов и ресепшенов.",
      ro: "Finisaj alb pur pentru cafenele, clinici medicale, saloane și recepții luminoase.",
      en: "Crisp white finish designed for bright coffee bars, dental clinics, and reception counters.",
    },
    badge: {
      ru: "КЛАССИКА",
      ro: "CLASIC",
      en: "CLASSIC",
    },
  },
  {
    id: "google-white-round",
    platform: "google",
    shape: "round",
    color: "white",
    media: MEDIA.sceneBeautySalon,
    dimensionsLabel: "Ø 60 мм · Круг",
    title: {
      ru: "Google Отзывы 3D · Белый круг Ø6 см",
      ro: "Recenzii Google 3D · Cerc alb Ø6 cm",
      en: "Google Reviews 3D · White Round Ø6 cm",
    },
    subtitle: {
      ru: "Круглая полимерная форма Ø60 мм с 5 золотыми звёздами и мгновенным NFC.",
      ro: "Formă rotundă din rășină Ø60 mm cu 5 stele aurii și chip NFC instantaneu.",
      en: "Circular Ø60 mm 3D domed sticker with metallic stars and instant zero-app NFC.",
    },
    badge: {
      ru: "КРУГ Ø6 СМ",
      ro: "CERC Ø6 CM",
      en: "ROUND Ø6 CM",
    },
  },
  {
    id: "tripadvisor-black-square",
    platform: "tripadvisor",
    shape: "square",
    color: "black",
    media: MEDIA.productTripadvisorBlackSquare,
    dimensionsLabel: "60 × 60 мм · R5",
    title: {
      ru: "TripAdvisor 3D · Чёрный квадрат",
      ro: "TripAdvisor 3D · Pătrat negru",
      en: "TripAdvisor 3D · Black Square",
    },
    subtitle: {
      ru: "Официальный изумрудный акцент TripAdvisor для ресторанов, винотек и бутик-отелей.",
      ro: "Design negru cu simbolul TripAdvisor pentru restaurante, crame și hoteluri boutique.",
      en: "Midnight black plaque with TripAdvisor owl badge engineered for hospitality venues.",
    },
    badge: {
      ru: "HORECA",
      ro: "HORECA",
      en: "HOSPITALITY",
    },
  },
  {
    id: "tripadvisor-white-square",
    platform: "tripadvisor",
    shape: "square",
    color: "white",
    media: MEDIA.productTripadvisorWhiteSquare,
    dimensionsLabel: "60 × 60 мм · R5",
    title: {
      ru: "TripAdvisor 3D · Белый квадрат",
      ro: "TripAdvisor 3D · Pătrat alb",
      en: "TripAdvisor 3D · White Square",
    },
    subtitle: {
      ru: "Белый 3D-стикер TripAdvisor 6×6 см на барные стойки, летние террасы и номера.",
      ro: "Autocolant alb 3D TripAdvisor 6×6 cm pentru terase, baruri și camere de hotel.",
      en: "Clean white 3D TripAdvisor sticker for sunlit terraces, hotel desks, and brunch tables.",
    },
    badge: {
      ru: "ТУРИЗМ",
      ro: "TURISM",
      en: "TRAVELERS",
    },
  },
  {
    id: "tripadvisor-black-round",
    platform: "tripadvisor",
    shape: "round",
    color: "black",
    media: MEDIA.productTripadvisorBlackRound,
    dimensionsLabel: "Ø 60 мм · Круг",
    title: {
      ru: "TripAdvisor 3D · Чёрный круг Ø6 см",
      ro: "TripAdvisor 3D · Cerc negru Ø6 cm",
      en: "TripAdvisor 3D · Black Round Ø6 cm",
    },
    subtitle: {
      ru: "Элегантный круглый диск Ø60 мм из эпоксидной смолы со встроенным NTAG213.",
      ro: "Disc rotund Ø60 mm turnat în rășină epoxidică 3D cu cip NFC integrat.",
      en: "Sleek Ø60 mm circular resin puck crafted for stone bars and walnut tabletops.",
    },
    badge: {
      ru: "КРУГ Ø6 СМ",
      ro: "CERC Ø6 CM",
      en: "ROUND Ø6 CM",
    },
  },
  {
    id: "combo-google-tripadvisor",
    platform: "google",
    shape: "square",
    color: "black",
    bundleQty: 4,
    media: MEDIA.productComboGrid,
    dimensionsLabel: "60 × 60 мм · 4 шт.",
    title: {
      ru: "Микс-сет Google + TripAdvisor (4 шт.)",
      ro: "Set Mix Google + TripAdvisor (4 buc.)",
      en: "Google + TripAdvisor Mix Set (4 pcs)",
    },
    subtitle: {
      ru: "Набор из 4 стикеров (2 Google + 2 TripAdvisor): 300 лей/шт. × 4 = 1200 лей (в корзине срабатывает опт от 3 шт.).",
      ro: "Set de 4 autocolante (2 Google + 2 TripAdvisor): 300 lei/buc. × 4 = 1200 lei (reducerea de volum se aplică în coș).",
      en: "4-sticker pack (2 Google + 2 TripAdvisor): 300 MDL/pc × 4 = 1200 MDL (bulk discount unlocks automatically in cart).",
    },
    badge: {
      ru: "СЕТ 4 ШТ",
      ro: "SET 4 BUC",
      en: "4-PACK SET",
    },
  },
  {
    id: "custom-brand-sticker",
    platform: "custom",
    shape: "square",
    color: "custom",
    media: MEDIA.productCustomLogoExample,
    dimensionsLabel: "60 × 60 мм · Кастом",
    title: {
      ru: "Фирменный 3D-стикер с вашим логотипом",
      ro: "Autocolant 3D personalizat cu logo-ul dvs.",
      en: "Custom 3D Resin Sticker with Your Logo",
    },
    subtitle: {
      ru: "Индивидуальный цвет фона, ваш логотип, динамическая ссылка и логотип scantap.review в углу.",
      ro: "Culoare personalizată, logo-ul afacerii dvs., link dinamic și semnătură scantap.review.",
      en: "Bespoke background color, brand logo placement, and dynamic target routing.",
    },
    badge: {
      ru: "ПОД БРЕНД",
      ro: "PERSONALIZAT",
      en: "CUSTOM BRAND",
    },
  },
];
