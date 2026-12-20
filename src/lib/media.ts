export interface MediaAsset {
  src: string;
  width: number;
  height: number;
}

export const MEDIA = {
  // A. Full-bleed atmospheric venue scenes (1500x844)
  sceneRestaurantTap: {
    src: "/images/optimized/scene-restaurant-tap.webp",
    width: 1500,
    height: 844,
  },
  sceneRestaurantTripadvisor: {
    src: "/images/optimized/scene-restaurant-tripadvisor.webp",
    width: 1500,
    height: 844,
  },
  sceneCoffeeCounter: {
    src: "/images/optimized/scene-coffee-counter.webp",
    width: 1500,
    height: 844,
  },
  sceneBarbershopMirror: {
    src: "/images/optimized/scene-barbershop-mirror.webp",
    width: 1500,
    height: 844,
  },
  sceneHotelReception: {
    src: "/images/optimized/scene-hotel-reception.webp",
    width: 1500,
    height: 844,
  },
  sceneBeautySalon: {
    src: "/images/optimized/scene-beauty-salon.webp",
    width: 1500,
    height: 844,
  },
  sceneDentalClinic: {
    src: "/images/optimized/scene-dental-clinic.webp",
    width: 1500,
    height: 844,
  },
  sceneAutoDetailing: {
    src: "/images/optimized/scene-auto-detailing.webp",
    width: 1500,
    height: 844,
  },
  sceneBarCocktail: {
    src: "/images/optimized/scene-bar-cocktail.webp",
    width: 1500,
    height: 844,
  },
  sceneRetailCheckout: {
    src: "/images/optimized/scene-retail-checkout.webp",
    width: 1500,
    height: 844,
  },
  macro3mMounting: {
    src: "/images/optimized/macro-3m-mounting.webp",
    width: 1500,
    height: 844,
  },

  // B. Studio product & macro hardware shots (1000x563)
  productGoogleBlackSquare: {
    src: "/images/optimized/product-google-black-square.webp",
    width: 1000,
    height: 563,
  },
  productGoogleWhiteSquare: {
    src: "/images/optimized/product-google-white-square.webp",
    width: 1000,
    height: 563,
  },
  productTripadvisorBlackSquare: {
    src: "/images/optimized/product-tripadvisor-black-square.webp",
    width: 1000,
    height: 563,
  },
  productTripadvisorWhiteSquare: {
    src: "/images/optimized/product-tripadvisor-white-square.webp",
    width: 1000,
    height: 563,
  },
  productTripadvisorBlackRound: {
    src: "/images/optimized/product-tripadvisor-black-round.webp",
    width: 1000,
    height: 563,
  },
  productTripadvisorWhiteRound: {
    src: "/images/optimized/product-tripadvisor-white-round.webp",
    width: 1000,
    height: 563,
  },
  productTripadvisorRoundAlt: {
    src: "/images/optimized/product-tripadvisor-round-alt.webp",
    width: 1000,
    height: 563,
  },
  productComboGrid: {
    src: "/images/optimized/product-combo-grid.webp",
    width: 1000,
    height: 563,
  },
  productCustomLogoExample: {
    src: "/images/optimized/product-custom-logo-example.webp",
    width: 1000,
    height: 563,
  },
  personHoldingGoogle6x6: {
    src: "/images/optimized/person-holding-google-6x6.webp",
    width: 1000,
    height: 563,
  },
  macroResinWaterproof: {
    src: "/images/optimized/macro-resin-waterproof.webp",
    width: 1000,
    height: 563,
  },
  macroResinGlareEdge: {
    src: "/images/optimized/macro-resin-glare-edge.webp",
    width: 1000,
    height: 563,
  },
  macroQrSharpness: {
    src: "/images/optimized/macro-qr-sharpness.webp",
    width: 1000,
    height: 563,
  },

  // C. Trimmed inline 3D renders on pure black
  inlineStickerGoogleSquare: {
    src: "/images/optimized/inline-sticker-google-square.webp",
    width: 360,
    height: 296,
  },
  inlineStickerTripadvisorSquare: {
    src: "/images/optimized/inline-sticker-tripadvisor-square.webp",
    width: 360,
    height: 284,
  },
  inlineStickerGoogleRound: {
    src: "/images/optimized/inline-sticker-google-round.webp",
    width: 360,
    height: 366,
  },
  inlineEpoxyLayers: {
    src: "/images/optimized/inline-epoxy-layers.webp",
    width: 640,
    height: 590,
  },
  inlinePhoneNfcTap: {
    src: "/images/optimized/inline-phone-nfc-tap.webp",
    width: 420,
    height: 285,
  },
  inlineFiveStars: {
    src: "/images/optimized/inline-five-stars.webp",
    width: 360,
    height: 119,
  },
} as const satisfies Record<string, MediaAsset>;

export type MediaKey = keyof typeof MEDIA;
