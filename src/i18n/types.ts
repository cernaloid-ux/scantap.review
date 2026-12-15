export type Locale = "ru" | "ro" | "en";

export const DEFAULT_LOCALE: Locale = "ru";
export const SUPPORTED_LOCALES: Locale[] = ["ru", "ro", "en"];

export interface NavDictionary {
  promo: string;
  promoMobile: string;
  promoCta: string;
  catalog: string;
  platforms: string;
  googleReviews: string;
  tripadvisor: string;
  howItWorks: string;
  pricing: string;
  industries: string;
  cases: string;
  blog: string;
  faq: string;
  contacts: string;
  cart: string;
  orderNow: string;
}

export interface CommonDictionary {
  mdlUnit: string;
  perPiece: string;
  freeDeliveryMd: string;
  freeDeliveryShort: string;
  addToCart: string;
  addedToCart: string;
  openCart: string;
  goToCatalog: string;
  configureSticker: string;
  callUs: string;
  writeWhatsapp: string;
  writeTelegram: string;
  addressLabel: string;
  addressValue: string;
  phoneLabel: string;
  phoneValue: string;
  sizeSpec: string;
  materialSpec: string;
  chipSpec: string;
  square6x6: string;
  round6x6: string;
  blackColor: string;
  whiteColor: string;
  customColor: string;
  fromPrice: string;
}

export interface HomeDictionary {
  eyebrow: string;
  headlinePart1: string;
  headlinePart2: string;
  headlinePart3: string;
  headlinePart4: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  previewTabs: {
    google: string;
    tripadvisor: string;
    analytics: string;
  };
  simulateTapBtn: string;
  simulatedBannerTitle: string;
  simulatedBannerSub: string;
  simulatedRedirect: string;
  trustLabel: string;
  trustRating: string;
  funnelEyebrow: string;
  funnelTitle: string;
  funnelFeatures: {
    id: string;
    title: string;
    description: string;
    tag: string;
  }[];
  orbitalEyebrow: string;
  orbitalTitlePart1: string;
  orbitalTitlePart2: string;
  orbitalSub: string;
  orbitalTags: string[];
  sphereEyebrow: string;
  sphereTitle: string;
  sphereSteps: {
    num: string;
    title: string;
    description: string;
    metricLabel: string;
    metricValue: string;
  }[];
  casesEyebrow: string;
  casesTitle: string;
  casesCta: string;
  bentoEyebrow: string;
  bentoQuote: string;
  bentoAuthor: string;
  bentoRole: string;
  bentoMetrics: {
    value: string;
    label: string;
    caption: string;
  }[];
  tierEyebrow: string;
  tierTitle: string;
  tierSub: string;
  tierCta: string;
}

export interface CatalogDictionary {
  eyebrow: string;
  title: string;
  subtitle: string;
  configTitle: string;
  configSub: string;
  platformLabel: string;
  shapeLabel: string;
  colorLabel: string;
  quantityLabel: string;
  pricePerPieceLabel: string;
  totalLabel: string;
  deliveryLabel: string;
  addConfiguredBtn: string;
  skuSectionTitle: string;
  filterAll: string;
  filterGoogle: string;
  filterTripadvisor: string;
  filterCustom: string;
}

export interface CartDictionary {
  drawerTitle: string;
  emptyTitle: string;
  emptySub: string;
  browseCatalog: string;
  qtyTotal: string;
  unitPrice: string;
  wholesaleSavings: string;
  delivery: string;
  freeLabel: string;
  total: string;
  checkoutBtn: string;
  progressMax: string;
  progressRemaining: string; // expects {count}, {price}
  pageEyebrow: string;
  pageTitle: string;
  pageSub: string;
  formTitle: string;
  firstNameLabel: string;
  lastNameLabel: string;
  phoneLabel: string;
  venueNameLabel: string;
  cityLabel: string;
  addressLabel: string;
  commentLabel: string;
  submitOrderBtn: string;
  submittingBtn: string;
  successTitle: string;
  successOrderNo: string;
  successSub: string;
  backHomeBtn: string;
  removeItem: string;
}

export interface FooterDictionary {
  tagline: string;
  colPlatform: string;
  colIndustries: string;
  colResources: string;
  colCompany: string;
  colOrder: string;
  colOrderCopy: string;
  colOrderBtn: string;
  copyright: string;
  madeForMd: string;
}

export interface Dictionary {
  locale: Locale;
  nav: NavDictionary;
  common: CommonDictionary;
  home: HomeDictionary;
  catalog: CatalogDictionary;
  cart: CartDictionary;
  footer: FooterDictionary;
}
