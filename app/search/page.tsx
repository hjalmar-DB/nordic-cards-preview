import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { T } from "@/components/i18n";
import { GridSkeleton, ProductGrid } from "@/components/product-card";
import { searchProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Search", description: "Search the Nordic Cards & Games catalog." };

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="wrap page"><GridSkeleton /></div>}>
      <SearchBody searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchBody({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const value = raw.q;
  const q = (Array.isArray(value) ? value[0] : value) ?? "";
  const results = q.trim().length >= 2 ? searchProducts(q, 48) : [];
  return (
    <div className="wrap page">
      <h1 className="text-5xl"><T k="searchTitle" /></h1>
      <form className="mt-4 flex gap-2" action="/search" method="get">
        <label className="field flex-1">
          <span className="sr-only"><T k="search" /></span>
          <input name="q" defaultValue={q} placeholder="Cards, sets, slabs…" />
        </label>
        <button className="btn btn-gold" type="submit"><T k="searchButton" /></button>
      </form>
      {q.trim().length < 2 ? (
        <p><T k="searchEmpty" /></p>
      ) : results.length === 0 ? (
        <p><T k="searchNone" /> <Link href="/shop"><T k="browse" /></Link></p>
      ) : (
        <div className="mt-6">
          <p><T k="results" v={{ n: results.length }} /></p>
          <ProductGrid products={results} />
        </div>
      )}
    </div>
  );
}
