import { cookies } from "next/headers";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from "@/i18n/types";
export async function currentLocale() {
  const lang = (await cookies()).get("st_lang")?.value.toLowerCase() as
    Locale | undefined;
  return lang && SUPPORTED_LOCALES.includes(lang) ? lang : DEFAULT_LOCALE;
}
