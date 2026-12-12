import Link from "next/link";
import { FilterBar } from "@/components/catalog-ui";
import { T } from "@/components/i18n";
import { ProductGrid } from "@/components/product-card";
import {
  filterProducts,
  getProducts,
  parseShopQuery,
  subcategoriesFor,
  worlds,
  type ShopQuery,
} from "@/lib/catalog";
import { gameById } from "@/lib/games";

function categoryOptions(game?: string) {
  const found = game ? gameById(game) : undefined;
  if (found) {
    return subcategoriesFor(found.id).map((sub) => ({ value: sub.slug, label: sub.label }));
  }
  const map = new Map<string, string>();
  for (const product of getProducts()) map.set(product.categorySlug, product.categoryLabel);
  return [...map.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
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
  const products = filterProducts(query);
  const gameOptions = worlds()
    .filter((game) => !game.comingSoon)
    .map((game) => ({ value: game.id, label: game.name }));

  return (
    <>
      <FilterBar
        key={JSON.stringify(query)}
        action={action}
        games={gameOptions}
        categories={categoryOptions(query.game)}
        lockGame={Boolean(preset?.game)}
        values={query}
      />
      <p className="text-muted">
        <T k="results" v={{ n: products.length }} />
        {" · "}
        <T k="singlesNote" />
      </p>
      {products.length === 0 ? (
        <div className="receipt">
          <p><T k="emptyShop" /></p>
          <Link href={action} className="btn btn-ghost"><T k="clearFilters" /></Link>
        </div>
      ) : (
        <ProductGrid products={products} priorityCount={2} />
      )}
    </>
  );
}
