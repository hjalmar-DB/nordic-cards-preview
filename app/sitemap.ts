import type { MetadataRoute } from "next";
import { getProducts, subcategoriesFor } from "@/lib/catalog";
import { GAMES } from "@/lib/games";
import { LEGAL } from "@/lib/legal";
import { siteUrl } from "@/lib/format";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const staticPaths = [
    "",
    "/shop",
    "/events",
    "/sell-your-cards",
    "/about",
    "/contact",
    "/cart",
    "/checkout",
    "/account",
    "/track-order",
    "/search",
  ];
  const games = GAMES.flatMap((game) => [
    `/category/${game.id}`,
    ...subcategoriesFor(game.id).map((sub) => `/category/${game.id}/${sub.slug}`),
  ]);
  const products = getProducts().map((product) => `/product/${product.slug}`);
  const legal = LEGAL.map((doc) => `/legal/${doc.slug}`);
  return [...staticPaths, ...games, ...products, ...legal].map((path) => ({
    url: `${base}${path}`,
  }));
}
