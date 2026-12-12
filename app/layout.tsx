import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Shell } from "@/components/chrome";
import { SHOP } from "@/lib/dropp";
import { siteUrl } from "@/lib/format";
import "./globals.css";

const sans = localFont({
  src: [
    { path: "../node_modules/geist/dist/fonts/geist-sans/Geist-Regular.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/geist/dist/fonts/geist-sans/Geist-Medium.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/geist/dist/fonts/geist-sans/Geist-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-geist-sans",
  display: "swap",
});

const mono = localFont({
  src: [
    { path: "../node_modules/geist/dist/fonts/geist-mono/GeistMono-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-geist-mono",
  display: "swap",
  adjustFontFallback: false,
});

const url = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: {
    default: "Nordic Cards & Games",
    template: "%s · Nordic Cards & Games",
  },
  description:
    "Premium trading cards in Reykjavík. Sealed product, graded slabs and weekend tournaments from Ármúli 29. Prices in ISK, Dropp pickup, VSK included.",
  applicationName: "Nordic Cards & Games",
  authors: [{ name: SHOP.legalName }],
  openGraph: {
    title: "Nordic Cards & Games",
    description: "Pokémon, One Piece, Lorcana and more. In store in Reykjavík or delivered to your door.",
    locale: "en_IS",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#09080c",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SportingGoodsStore",
  name: SHOP.name,
  legalName: SHOP.legalName,
  url,
  telephone: "+3547650289",
  email: SHOP.email,
  currenciesAccepted: "ISK",
  paymentAccepted: "Credit Card",
  address: {
    "@type": "PostalAddress",
    streetAddress: SHOP.street,
    addressLocality: SHOP.city,
    postalCode: SHOP.postal,
    addressCountry: "IS",
  },
  openingHours: "Mo-Fr 12:00-18:00",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full`}>
      <body className="min-h-full">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
