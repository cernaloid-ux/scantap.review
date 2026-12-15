import type { Metadata } from "next";
import { Geist_Mono, Inter, JetBrains_Mono } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/cart-context";
import { I18nProvider } from "@/i18n/provider";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
} from "@/i18n/types";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "900"],
  display: "swap",
});

const raveoInter = Inter({
  variable: "--font-raveo-variable",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "scantap.review — 3D NFC-стикеры 6×6 см для отзывов в Google и TripAdvisor",
    template: "%s · scantap.review",
  },
  description:
    "Компактные 3D-стикеры 60×60 мм из эпоксидной смолы с NFC NTAG213 и QR-кодом. Увеличьте число 5★ отзывов на Google Картах и TripAdvisor. Бесплатная доставка по Кишинёву, по Молдове — Nova Posta.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://scantap.review"
  ),
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const cookieStore = await cookies();
  const rawLang = cookieStore.get("st_lang")?.value?.toLowerCase() as
    | Locale
    | undefined;
  const initialLocale =
    rawLang && SUPPORTED_LOCALES.includes(rawLang) ? rawLang : DEFAULT_LOCALE;

  return (
    <html
      lang={initialLocale}
      className={`${inter.variable} ${raveoInter.variable} ${jetbrainsMono.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#0a0a0a] text-white flex flex-col selection:bg-[#6798ff]/30 selection:text-white">
        <I18nProvider initialLocale={initialLocale}>
          <CartProvider>{children}</CartProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
