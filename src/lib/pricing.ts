export interface PriceTier {
  minQty: number;
  maxQty: number | null;
  priceMdl: number;
}

export const PRICE_TIERS_MDL: PriceTier[] = [
  { minQty: 1, maxQty: 2, priceMdl: 300 },
  { minQty: 3, maxQty: 4, priceMdl: 280 },
  { minQty: 5, maxQty: 9, priceMdl: 270 },
  { minQty: 10, maxQty: 49, priceMdl: 250 },
  { minQty: 50, maxQty: null, priceMdl: 200 },
];

export const BASE_UNIT_PRICE_MDL = 300;
export const DELIVERY_FEE_MDL = 0;

export function getTierPriceMdl(totalQuantity: number): number {
  const qty = Math.max(1, Math.floor(totalQuantity));
  if (qty >= 50) return 200;
  if (qty >= 10) return 250;
  if (qty >= 5) return 270;
  if (qty >= 3) return 280;
  return 300;
}

export interface NextTierProgress {
  currentUnitPriceMdl: number;
  nextTierMinQty: number | null;
  nextTierPriceMdl: number | null;
  missingQty: number;
  progressPercent: number;
}

export function getNextTierProgress(totalQuantity: number): NextTierProgress {
  const qty = Math.max(0, Math.floor(totalQuantity));
  const currentUnitPriceMdl = getTierPriceMdl(Math.max(1, qty));

  if (qty >= 50) {
    return {
      currentUnitPriceMdl: 200,
      nextTierMinQty: null,
      nextTierPriceMdl: null,
      missingQty: 0,
      progressPercent: 100,
    };
  }

  const nextTier =
    PRICE_TIERS_MDL.find((t) => qty < t.minQty && t.minQty > 1) ?? null;

  if (!nextTier) {
    return {
      currentUnitPriceMdl,
      nextTierMinQty: null,
      nextTierPriceMdl: null,
      missingQty: 0,
      progressPercent: 100,
    };
  }

  const prevMin =
    PRICE_TIERS_MDL.filter((t) => t.minQty <= qty).slice(-1)[0]?.minQty ?? 0;
  const span = Math.max(1, nextTier.minQty - prevMin);
  const progressPercent = Math.min(
    98,
    Math.max(8, Math.round(((qty - prevMin) / span) * 100))
  );

  return {
    currentUnitPriceMdl,
    nextTierMinQty: nextTier.minQty,
    nextTierPriceMdl: nextTier.priceMdl,
    missingQty: Math.max(1, nextTier.minQty - qty),
    progressPercent,
  };
}

export interface PricableCartLine {
  quantity: number;
}

export function calculateCartSummary(items: PricableCartLine[]): {
  totalQuantity: number;
  unitPriceMdl: number;
  subtotalMdl: number;
  retailMdl: number;
  savingsMdl: number;
  deliveryMdl: number;
  totalMdl: number;
  nextTier: NextTierProgress;
} {
  const totalQuantity = items.reduce(
    (acc, item) => acc + Math.max(0, Math.floor(item.quantity)),
    0
  );
  const unitPriceMdl = getTierPriceMdl(Math.max(1, totalQuantity));
  const subtotalMdl = totalQuantity * unitPriceMdl;
  const retailMdl = totalQuantity * BASE_UNIT_PRICE_MDL;
  const savingsMdl = Math.max(0, retailMdl - subtotalMdl);

  return {
    totalQuantity,
    unitPriceMdl,
    subtotalMdl,
    retailMdl,
    savingsMdl,
    deliveryMdl: DELIVERY_FEE_MDL,
    totalMdl: subtotalMdl,
    nextTier: getNextTierProgress(totalQuantity),
  };
}
