import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { T } from "@/components/i18n";
import { GridSkeleton } from "@/components/product-card";
import { ShopResults } from "@/components/shop-results";
import { subcategoryBySlug, subcategoriesFor } from "@/lib/catalog";
import { GAMES, gameById } from "@/lib/games";

export function generateStaticParams() {
  return GAMES.flatMap((game) =>
    subcategoriesFor(game.id).map((sub) => ({ game: game.id, subcategory: sub.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ game: string; subcategory: string }>;
}): Promise<Metadata> {
  const { game: gameSlug, subcategory } = await params;
  const game = gameById(gameSlug);
  const sub = game ? subcategoryBySlug(game.id, subcategory) : undefined;
  if (!game || !sub) return { title: "Shop" };
  return { title: `${game.name} ${sub.label}`, description: `${sub.label} for ${game.name} in Reykjavík.` };
}

export default function SubcategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ game: string; subcategory: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="wrap page"><GridSkeleton /></div>}>
      <SubBody params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function SubBody({
  params,
  searchParams,
}: {
  params: Promise<{ game: string; subcategory: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { game: gameSlug, subcategory } = await params;
  const game = gameById(gameSlug);
  const sub = game ? subcategoryBySlug(game.id, subcategory) : undefined;
  if (!game || !sub) notFound();
  return (
    <div className="wrap page">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/shop"><T k="shop" /></Link> / <Link href={`/category/${game.id}`}>{game.name}</Link> / {sub.label}
      </nav>
      <h1 className="mt-4 text-5xl">{game.name}</h1>
      <p className="lede">{sub.label}</p>
      <ShopResults
        searchParams={searchParams}
        action={`/category/${game.id}`}
        preset={{ game: game.id, category: sub.slug }}
      />
    </div>
  );
}
