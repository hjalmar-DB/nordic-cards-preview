import { ShopBrowser, type ShopCard } from "@/components/shop-browser";
import { parseShopQuery, getProducts, worlds, type Product, type ShopQuery } from "@/lib/catalog";

function toShopCard(product: Product): ShopCard {
  const groups = [product.categorySlug];
  if (product.game === "riftbound" && (product.category === "Starter Decks" || product.category === "Vault Boxes")) {
    groups.push("starter-decks-and-vault-boxes");
  }
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    game: product.game,
    gameName: product.gameName,
    categorySlug: product.categorySlug,
    categoryLabel: product.categoryLabel,
    groups,
    kind: product.kind,
    priceISK: product.priceISK,
    stock: product.stock,
    stockCount: product.stockCount,
    purchaseMax: product.purchaseMax,
    image: product.images[0]?.url ?? "",
    alt: product.images[0]?.alt ?? product.title,
    hay: `${product.title} ${product.titleIs} ${product.rawTitle} ${product.setName} ${product.sku} ${product.gameName} ${product.categoryLabel} ${product.description}`.toLowerCase(),
  };
}

export async function ShopResults({
  searchParams,
  preset,
  action,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  preset?: { game?: string; category?: string };
  action: string;
}) {
  const raw = await searchParams;
  const query: ShopQuery = parseShopQuery(raw);
  if (preset?.game) query.game = preset.game;
  if (!query.category && preset?.category) query.category = preset.category;
  const source = preset?.game ? getProducts().filter((product) => product.game === preset.game) : getProducts();
  const cards = source.map(toShopCard);
  const gameOptions = worlds()
    .filter((game) => !game.comingSoon)
    .map((game) => ({ value: game.id, label: game.name }));

  return (
    <ShopBrowser
      cards={cards}
      games={gameOptions}
      action={action}
      initial={query}
      lockGame={Boolean(preset?.game)}
    />
  );
}
