import assert from "node:assert/strict";
import test from "node:test";
import { signals, network } from "../src/lib/analytics/signals";
import { growth, shift, type Report } from "../src/lib/analytics/report";
import { csv } from "../src/lib/analytics/export";

test("unknown source, no raw tracking fields, basic minimisation", () => {
  const h = new Headers({
    "x-forwarded-for": "192.0.2.1",
    referer: "https://maps.google.com/private?secret=xyz",
    "user-agent":
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1) AppleWebKit Mobile Safari/605.1",
    "accept-language": "ro-MD,ru",
  });
  assert.deepEqual(signals(h, { source: ["qr", "nfc"] }, false), {
    kind: "request",
    source: null,
  });
  const event = signals(
    h,
    { utm_source: "print", utm_campaign: "secret", token: "secret" },
    true,
  );
  assert.equal(event.source, null);
  assert.equal(event.referrer, "google.com");
  assert.equal(event.campaign, "utm_source=print");
  assert.equal(event.os, "iOS 17.1");
  assert.equal(event.model, null);
  assert.equal(event.language, "ro");
  assert.doesNotMatch(JSON.stringify(event), /secret|192\.0|private|Mozilla/);
  assert.equal(
    network("https://google.com.evil.test?token=secret"),
    "Другой сайт",
  );
});
test("prefetch, preview and crawlers", () => {
  for (const [header, value, expected] of [
    ["sec-purpose", "prefetch;prerender", "prefetch"],
    ["user-agent", "TelegramBot", "preview"],
    ["user-agent", "Googlebot/2.1", "bot"],
  ]) {
    const event = signals(
      new Headers({ [header]: value }),
      { source: "nfc" },
      true,
    );
    assert.deepEqual(event, { kind: expected, source: "nfc" });
  }
});
test("calendar periods and zero baseline", () => {
  assert.equal(shift("2024-03-01", -1), "2024-02-29");
  assert.equal(
    growth({ previous: 0, count: 20 } as Report),
    "Нет базы сравнения",
  );
  assert.equal(growth({ previous: 20, count: 25 } as Report), "25.0%");
});
test("aggregated CSV omits events and untrusted labels", () => {
  const groups = Object.fromEntries(
    ["device", "browser", "language", "country", "source", "os", "venue"].map(
      (k) => [k, [{ name: k === "venue" ? "private" : "=1", n: 3 }]],
    ),
  );
  const data = csv({
    from: "2026-01-01",
    to: "2026-01-02",
    count: 3,
    series: [],
    filter: "private",
    events: [{ label: "private" }],
    groups,
  } as unknown as Report);
  assert.doesNotMatch(data, /private/);
  assert.match(data, /'=1/);
});
