import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { requestLocale } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n";
import { LocaleProvider } from "@/providers/locale-provider";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await requestLocale();
  const brand = translate(locale, "Galactic Command");
  return {
    title: { default: "AlienDefense3D | " + brand, template: "%s | " + brand },
    description: translate(locale, "Galactic Command administration for AlienDefense3D."),
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await requestLocale();
  return (
    <html lang={locale} className={GeistSans.variable + " " + GeistMono.variable}>
      <body>
        <LocaleProvider initial={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
