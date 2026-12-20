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
  headline: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  rotate: string;
  demo: string;
  steps: string;
  place: string;
  placeBody: string;
  tap: string;
  tapBody: string;
  link: string;
  linkBody: string;
  casesEyebrow: string;
  casesTitle: string;
  casesCta: string;
  tierEyebrow: string;
  tierTitle: string;
  tierSub: string;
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
  loading: string;
  decrease: string;
  increase: string;
  standard: string;
  custom: string;
  close: string;
  menu: string;
  inBasket: string;
  failed: string;
  retry: string;
  call: string;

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
