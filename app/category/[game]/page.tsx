import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NotifyForm } from "@/components/catalog-ui";
import { T } from "@/components/i18n";
import { GridSkeleton } from "@/components/product-card";
import { ShopResults } from "@/components/shop-results";
import { countForGame, subcategoriesFor } from "@/lib/catalog";
import { gameById } from "@/lib/games";

export function generateStaticParams() {
  return [
    "pokemon",
    "one-piece",
    "riftbound",
    "gundam",
    "yugioh",
    "flesh-and-blood",
    "dragon-ball",
    "digimon",
    "magic-the-gathering",
  ].map((game) => ({ game }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ game: string }>;
}): Promise<Metadata> {
  const { game: slug } = await params;
  const game = gameById(slug);
  if (!game) return { title: "Shop" };
  return {
    title: game.name,
    description: `${game.tagline} Shop ${game.name} at Nordic Cards & Games, Reykjavík.`,
  };
}

export default function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ game: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="wrap page"><GridSkeleton /></div>}>
      <CategoryBody params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryBody({
  params,
  searchParams,
}: {
  params: Promise<{ game: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { game: slug } = await params;
  const game = gameById(slug);
  if (!game) notFound();
  const count = countForGame(game.id);
  const subs = subcategoriesFor(game.id);

  return (
    <div className="wrap page">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/shop"><T k="shop" /></Link> / {game.name}
      </nav>
      <p className="eyebrow mt-4" style={{ color: game.accent }}>{game.name}</p>
      <h1 className="m-0 text-5xl">{game.tagline}</h1>
      {count === 0 ? (
        <div className="mt-6 max-w-xl">
          <p className="badge badge-preorder"><T k="comingSoon" /></p>
          <p className="lede"><T k="emptyWorld" /></p>
          <NotifyForm game={game.id} gameName={game.name} />
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="btn btn-gold" href={`/category/${game.id}`}><T k="categoryAll" /></Link>
            {subs.map((sub) => (
              <Link key={sub.slug} className="btn btn-ghost" href={`/category/${game.id}/${sub.slug}`}>
                {sub.label}
              </Link>
            ))}
          </div>
          <div className="mt-6">
            <ShopResults
              searchParams={searchParams}
              action={`/category/${game.id}`}
              preset={{ game: game.id }}
            />
          </div>
        </>
      )}
    </div>
  );
}
