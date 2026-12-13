import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Shell } from "@/components/chrome";
import { SHOP } from "@/lib/dropp";
import { siteUrl } from "@/lib/format";
import "./globals.css";

const sans = localFont({
  src: [
    { path: "../node_modules/geist/dist/fonts/geist-sans/Geist-Regular.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/geist/dist/fonts/geist-sans/Geist-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-geist-sans",
  display: "swap",
  adjustFontFallback: "Arial",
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
    default: "TCG101",
    template: "%s · TCG101",
  },
  description:
    "Pokémon, One Piece, Lorcana and more. In store in Reykjavík or delivered to your door.",
  applicationName: "TCG101",
  authors: [{ name: SHOP.legalName }],
  icons: {
    icon: [
      { url: "/brand/favicon/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/favicon/favicon.ico" },
    ],
    apple: "/brand/favicon/apple-touch-icon.png",
  },
  manifest: "/brand/favicon/site.webmanifest",
  openGraph: {
    title: "TCG101",
    description: "Pokémon, One Piece, Lorcana and more. In store in Reykjavík or delivered to your door.",
    images: [{ url: "/brand/favicon/og-image.png", alt: "TCG101" }],
    locale: "en_IS",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F6F7FB",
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
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
