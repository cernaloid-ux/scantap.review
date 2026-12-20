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

export const BASE_UNIT_PRICE_MDL = PRICE_TIERS_MDL[0].priceMdl;
export const CUSTOM_FEE_MDL = 100;
export const DELIVERY_FEE_MDL = 0;

interface ProductChoice {
  skuId?: string;
  platform?: string;
  color?: string;
}

export function isCustomized(item: ProductChoice): boolean {
  return (
    item.platform === "custom" ||
    item.color === "custom" ||
    item.skuId === "custom-brand-sticker" ||
    item.skuId?.startsWith("cfg-custom-") === true
  );
}

export function getTierPriceMdl(
  totalQuantity: number,
  item: ProductChoice = {},
): number {
  const qty = Math.max(1, Math.floor(totalQuantity) || 1);
  const tier = PRICE_TIERS_MDL.find(
    (t) => t.maxQty === null || qty <= t.maxQty,
  )!;
  return tier.priceMdl + (isCustomized(item) ? CUSTOM_FEE_MDL : 0);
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
    Math.max(8, Math.round(((qty - prevMin) / span) * 100)),
  );

  return {
    currentUnitPriceMdl,
    nextTierMinQty: nextTier.minQty,
    nextTierPriceMdl: nextTier.priceMdl,
    missingQty: Math.max(1, nextTier.minQty - qty),
    progressPercent,
  };
}

export interface PricableCartLine extends ProductChoice {
  quantity: number;
}

export function calculateCartSummary(
  items: PricableCartLine[],
  existingQuantity = 0,
) {
  const quantities = items.map((item) =>
    Math.max(0, Math.floor(item.quantity)),
  );
  const totalQuantity = quantities.reduce((sum, qty) => sum + qty, 0);
  // In the catalog quote only the added items at the resulting cart tier.
  const tierQuantity = existingQuantity + totalQuantity;
  const nextTier = getNextTierProgress(tierQuantity);
  const unitPrices = items.map((item) => getTierPriceMdl(tierQuantity, item));
  const subtotalMdl = unitPrices.reduce(
    (sum, price, i) => sum + price * quantities[i],
    0,
  );
  const retailMdl = items.reduce(
    (sum, item, i) => sum + getTierPriceMdl(1, item) * quantities[i],
    0,
  );

  const hasCustom = items.some(isCustomized);
  const hasStandard = items.some((item) => !isCustomized(item));
  function prices(quantity: number) {
    return [
      ...(hasStandard
        ? [{ kind: "standard" as const, price: getTierPriceMdl(quantity) }]
        : []),
      ...(hasCustom
        ? [
            {
              kind: "custom" as const,
              price: getTierPriceMdl(quantity, { platform: "custom" }),
            },
          ]
        : []),
    ];
  }

  return {
    totalQuantity,
    unitPrices,
    unitPriceMdl: unitPrices[0] ?? BASE_UNIT_PRICE_MDL,
    prices: prices(tierQuantity),
    nextPrices: prices(nextTier.nextTierMinQty ?? tierQuantity),
    subtotalMdl,
    retailMdl,
    savingsMdl: Math.max(0, retailMdl - subtotalMdl),
    deliveryMdl: DELIVERY_FEE_MDL,
    totalMdl: subtotalMdl + DELIVERY_FEE_MDL,
    nextTier,
  };
}

export function formatUnitPrices(
  prices: ReturnType<typeof calculateCartSummary>["prices"],
  labels: { standard: string; custom: string },
) {
  return prices
    .map(({ kind, price }) => labels[kind] + " " + price)
    .join(" · ");
}
