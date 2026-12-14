export const RESERVED_SLUGS = new Set([
  "admin",
  "login",
  "logout",
  "dashboard",
  "wp-admin",
  "wp-login",
  "wp-login.php",
  "administrator",
  "panel",
  "cms",
  "signin",
  "signup",
  "auth",
  "api",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "fonts",
  "assets",
  "public",
  "static",
  "health",
  "status",
  "editor",
  "plaques",
  "venues",
  "security",
  "leads",
  "order",
  "preview",
  "print",
  "nfc",
  "qr",
  "unavailable",
  "not-found",
  "404",
  "500",
  "catalog",
  "google-reviews",
  "tripadvisor",
  "how-it-works",
  "pricing",
  "industries",
  "cases",
  "blog",
  "faq",
  "contacts",
  "cart",
]);

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CODE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const CYRILLIC_MAP: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
  і: "i",
  ї: "yi",
  є: "ye",
  ґ: "g",
};

export function slugify(input: string): string {
  const lower = input.trim().toLowerCase();
  let transliterated = "";
  for (const ch of lower) {
    if (ch in CYRILLIC_MAP) {
      transliterated += CYRILLIC_MAP[ch];
    } else {
      transliterated += ch;
    }
  }
  return transliterated
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['"`’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function validateSlug(
  slug: string
): { ok: true; value: string } | { ok: false; error: string } {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) {
    return { ok: false, error: "Slug не может быть пустым." };
  }
  if (normalized.length > 64) {
    return { ok: false, error: "Slug не должен превышать 64 символа." };
  }
  if (!SLUG_REGEX.test(normalized)) {
    return {
      ok: false,
      error:
        "Slug может содержать только строчные латинские буквы, цифры и дефис (без пробелов).",
    };
  }
  const secretAdminSlug = process.env.ADMIN_SECRET_PATH?.trim().toLowerCase();
  if (RESERVED_SLUGS.has(normalized) || (secretAdminSlug && normalized === secretAdminSlug)) {
    return { ok: false, error: `Путь "${normalized}" зарезервирован системой.` };
  }
  return { ok: true, value: normalized };
}

export function validatePlaqueCode(
  code: string
): { ok: true; value: string } | { ok: false; error: string } {
  const normalized = code.trim().toLowerCase();
  if (!normalized) {
    return { ok: false, error: "Код таблички не может быть пустым." };
  }
  if (normalized.length > 32) {
    return { ok: false, error: "Код таблички не должен превышать 32 символа." };
  }
  if (!CODE_REGEX.test(normalized)) {
    return {
      ok: false,
      error: "Код таблички может содержать только латинские буквы, цифры и дефис.",
    };
  }
  return { ok: true, value: normalized };
}

export function validateTargetUrl(
  url: string
): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = url.trim();
  if (!trimmed) {
    return { ok: false, error: "Укажите целевую ссылку." };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        ok: false,
        error: "Ссылка должна начинаться с http:// или https://",
      };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return {
      ok: false,
      error: "Некорректный URL. Убедитесь, что указан протокол https://...",
    };
  }
}

export function formatPlaqueCode(indexOneBased: number): string {
  return String(indexOneBased).padStart(2, "0");
}

export function getPublicBaseUrl(originOverride?: string): string {
  if (originOverride) return originOverride.replace(/\/+$/, "");
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");
  return "https://scantap.review";
}
