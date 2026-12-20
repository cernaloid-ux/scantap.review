import type { Metadata } from "next";
import { currentLocale } from "@/i18n/server";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/cart-context";
import { I18nProvider } from "@/i18n/provider";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await currentLocale();
  return {
    title: {
      default: "ScanTap Reviews · NFC + QR",
      template: "%s · ScanTap Reviews",
    },
    description: {
      ru: "Таблички 60 × 60 мм с NFC и QR для отзывов в Google Картах и TripAdvisor.",
      ro: "Plăcuțe de 60 × 60 mm cu NFC și QR pentru recenzii pe Google Maps și TripAdvisor.",
      en: "60 × 60 mm NFC and QR plaques for Google Maps and TripAdvisor reviews.",
    }[locale],
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "https://scantap.review",
    ),
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const initialLocale = await currentLocale();
  return (
    <html lang={initialLocale} className="h-full antialiased">
      <body className="min-h-full bg-[#0a0a0a] text-white flex flex-col selection:bg-[#6798ff]/30 selection:text-white">
        <I18nProvider initialLocale={initialLocale}>
          <CartProvider>{children}</CartProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
