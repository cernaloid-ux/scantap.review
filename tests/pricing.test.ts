import assert from "node:assert/strict";
import test from "node:test";
import { calculateCartSummary } from "../src/lib/pricing";

import { mixParts } from "../src/lib/catalog";
import { formatOrderMessage } from "../src/lib/notifications/telegram";

test("standard and custom prices at both sides of each threshold", () => {
  for (const [quantity, price] of [
    [1, 300],
    [2, 300],
    [3, 280],
    [4, 280],
    [5, 270],
    [9, 270],
    [10, 250],
    [49, 250],
    [50, 200],
    [51, 200],
  ]) {
    for (const platform of ["google", "tripadvisor"]) {
      for (const color of ["black", "white"]) {
        const item = {
          quantity,
          platform,
          color,
          targetUrl: "https://example.org/",
        };
        assert.equal(calculateCartSummary([item]).totalMdl, price * quantity);
      }
    }
    for (const choice of [
      { platform: "custom", color: "black" },
      { skuId: "custom-brand-sticker", platform: "custom", color: "custom" },
    ]) {
      const summary = calculateCartSummary([{ ...choice, quantity }]);
      assert.equal(summary.unitPriceMdl, price + 100);
      assert.equal(summary.totalMdl, (price + 100) * quantity);
      assert.equal(summary.savingsMdl, (300 - price) * quantity);
    }
  }
});

test("catalog quote and mixed order use the same tier even if a line is already priced", () => {
  const standard = { quantity: 8, platform: "google" };
  const custom = { quantity: 2, platform: "custom", unitPriceMdl: 400 };
  const quote = calculateCartSummary([custom], standard.quantity);
  const mixed = calculateCartSummary([standard, custom]);
  assert.equal(quote.totalMdl, 700);
  assert.deepEqual(mixed.unitPrices, [250, 350]);
  assert.equal(mixed.totalMdl, 2700);
  assert.equal(mixed.savingsMdl, 500);
  assert.equal(calculateCartSummary([custom, standard]).totalMdl, 2700);
});

test("mix set keeps both platforms in the order notification and shares the cart tier", () => {
  const parts = mixParts(4);
  assert.deepEqual(
    parts.map((p) => [p.platform, p.quantity]),
    [
      ["google", 2],
      ["tripadvisor", 2],
    ],
  );
  assert.equal(calculateCartSummary(parts).totalMdl, 1120);
  const summary = calculateCartSummary([
    ...parts,
    { platform: "custom", quantity: 1 },
  ]);
  assert.equal(summary.totalMdl, 1450);
  const message = formatOrderMessage({
    orderId: "local",
    venueName: "test",
    firstName: "test",
    phone: "000000",
    city: "test",
    quantity: "4",
    items: parts.map((p) => ({ ...p, title: p.title.ru, unitPriceMdl: 280 })),
  });
  assert.match(message, /Google .*× 2 шт/);
  assert.match(message, /TripAdvisor .*× 2 шт/);
  assert.match(message, /Доставка: test/);
  assert.doesNotMatch(message, /бесплатно/i);
});
