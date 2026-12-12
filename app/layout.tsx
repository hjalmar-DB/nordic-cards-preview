import type { Metadata, Viewport } from "next";
import { Manrope, Syne } from "next/font/google";
import { Shell } from "@/components/chrome";
import { SHOP } from "@/lib/dropp";
import { siteUrl } from "@/lib/format";
import "./globals.css";

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const display = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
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
    description: "Sealed drops, singles and graded slabs, packed in Reykjavík.",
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
    <html lang="en" className={`${sans.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
