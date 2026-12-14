import type { Metadata } from "next";
import { Geist_Mono, Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const raveoInter = Inter({
  variable: "--font-raveo-variable",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "scantap.review — Smart NFC & QR Review Plaques",
    template: "%s · scantap.review",
  },
  description:
    "Smart NFC & QR plaques with dynamic redirects and CorelDRAW print-ready vector prepress for restaurants and venues.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://scantap.review"
  ),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ru"
      className={`${raveoInter.variable} ${geistMono.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-void text-paper flex flex-col selection:bg-periwinkle/30 selection:text-paper">
        {children}
      </body>
    </html>
  );
}
