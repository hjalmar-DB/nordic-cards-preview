import type { Metadata } from "next";
import { Suspense } from "react";
import { T } from "@/components/i18n";
import { GridSkeleton } from "@/components/product-card";
import { ShopResults } from "@/components/shop-results";

export const metadata: Metadata = {
  title: "Shop",
  description: "Sealed Pokémon, One Piece, Yu-Gi-Oh!, Riftbound, Gundam, Dragon Ball and Flesh and Blood. Prices in ISK.",
};

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="wrap page">
      <p className="eyebrow">
        <T k="shopKicker" />
      </p>
      <h1 className="m-0 text-5xl md:text-6xl">
        <T k="shopTitle" />
      </h1>
      <p className="lede">
        <T k="shopLede" />
      </p>
      <div className="mt-6">
        <Suspense fallback={<GridSkeleton />}>
          <ShopResults searchParams={searchParams} action="/shop" />
        </Suspense>
      </div>
    </div>
  );
}
