type Query = Record<string, string | string[] | undefined>;
const networks = [
  "google.com",
  "google.md",
  "google.ro",
  "g.page",
  "maps.app.goo.gl",
  "tripadvisor.com",
  "tripadvisor.co.uk",
  "facebook.com",
  "instagram.com",
  "tiktok.com",
  "scantap.review",
  "wa.me",
  "t.me",
];
// Never persist a free-form URL, raw header or arbitrary campaign value.
export function network(value: string | null) {
  if (!value) return null;
  try {
    const host = new URL(value).hostname.toLowerCase();
    return (
      networks.find((n) => host === n || host.endsWith("." + n)) ??
      "Другой сайт"
    );
  } catch {
    return null;
  }
}
function allow(v: Query[string], list: string[]) {
  return typeof v === "string" && list.includes(v.toLowerCase())
    ? v.toLowerCase()
    : null;
}
export function signals(h: Pick<Headers, "get">, q: Query, extended: boolean) {
  const ua = (h.get("user-agent") || "").slice(0, 512);
  const kind =
    h.get("next-router-prefetch") !== null ||
    /prefetch|prerender/i.test(
      [h.get("purpose"), h.get("sec-purpose"), h.get("x-purpose")].join(" "),
    )
      ? "prefetch"
      : /facebookexternalhit|facebot|twitterbot|telegrambot|whatsapp|slackbot|discordbot|linkedinbot|skypeuripreview|preview/i.test(
            ua,
          )
        ? "preview"
        : /bot\b|crawler|spider|curl\/|wget\/|headless|lighthouse|python-requests|go-http-client/i.test(
              ua,
            )
          ? "bot"
          : "request";
  const source = allow(q.source, ["qr", "nfc"]);
  if (!extended || kind !== "request") return { kind, source };
  const version = ua.match(
    /(Android |CPU (?:iPhone )?OS |Windows NT |Mac OS X )([0-9]{1,2})(?:[._]([0-9]{1,2}))?/i,
  );
  const os = version
    ? (version[1].startsWith("CPU") ? "iOS " : version[1]) +
      version[2] +
      (version[3] ? "." + version[3] : "")
    : /Linux/.test(ua)
      ? "Linux"
      : null;
  const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua)
    ? "Планшет"
    : /iPhone|Mobile|Windows Phone/i.test(ua)
      ? "Смартфон"
      : /Windows NT|Macintosh|X11|CrOS/i.test(ua)
        ? "ПК"
        : null;
  const browser = [
    [/Edg(?:A|iOS)?\//, "Edge"],
    [/OPR\//, "Opera"],
    [/SamsungBrowser\//, "Samsung Internet"],
    [/Firefox\/|FxiOS\//, "Firefox"],
    [/Chrome\/|CriOS\//, "Chrome"],
    [/Safari\//, "Safari"],
  ] as const;
  const language =
    h
      .get("accept-language")
      ?.match(/^([a-z]{2})(?:[-,;]|$)/i)?.[1]
      .toLowerCase() ?? null;
  const country = h.get("x-vercel-ip-country");
  const campaign =
    Object.entries({
      utm_source: [
        "google",
        "facebook",
        "instagram",
        "tripadvisor",
        "print",
        "qr",
        "nfc",
      ],
      utm_medium: ["social", "organic", "print", "qr", "nfc", "offline", "cpc"],
      utm_campaign: ["reviews", "menu", "table", "counter", "receipt"],
    })
      .flatMap(([key, list]) => {
        const v = allow(q[key], list);
        return v ? [key + "=" + v] : [];
      })
      .join(" · ") || null;
  // Optional coarse fields require separate documented approval. Never request high-entropy hints.
  const geo =
    process.env.SCANTAP_GEO === "regional" &&
    country &&
    /^[A-Z]{2}$/.test(country);
  const region = geo ? h.get("x-vercel-ip-country-region") : null;
  let city: string | null = null;
  if (geo)
    try {
      const name = decodeURIComponent(h.get("x-vercel-ip-city") || "");
      if (/^[\p{L} .’-]{2,60}$/u.test(name)) city = name;
    } catch {}
  const model =
    process.env.SCANTAP_MODELS === "approved"
      ? h.get("sec-ch-ua-model")?.replace(/^"|"$/g, "")
      : null;
  const reported =
    model &&
    /^(?:SM-[A-Z]\d{3}[A-Z]{0,2}|Pixel [2-9]\d?(?:a| Pro)?|iPhone|iPad)$/i.test(
      model,
    )
      ? model
      : null;
  const maker =
    process.env.SCANTAP_MODELS === "approved"
      ? (ua.match(
          /\b(Samsung|Huawei|Xiaomi|Motorola|Nokia|OnePlus|Oppo)\b/i,
        )?.[1] ?? null)
      : null;
  return {
    kind,
    source,
    os,
    device,
    city,
    region: region && /^[A-Z0-9]{1,3}$/.test(region) ? region : null,
    model: reported,
    manufacturer: maker,
    browser: browser.find(([re]) => re.test(ua))?.[1] ?? null,
    language,
    country: country && /^[A-Z]{2}$/.test(country) ? country : null,
    referrer: network(h.get("referer")),
    campaign,
  };
}
