export type ListingQuery = {
  game?: string;
  category?: string;
  kind?: string;
  stock?: string;
  sort?: string;
  q?: string;
  price?: string;
};

export type ListingItem = {
  game: string;
  categorySlug: string;
  groups: string[];
  kind: string;
  stock: string;
  priceISK: number;
  title: string;
  hay: string;
};

function stockRank(status: string): number {
  if (status === "in_stock") return 0;
  if (status === "low_stock") return 1;
  if (status === "preorder") return 2;
  return 3;
}

export function priceMatches(priceISK: number, band?: string): boolean {
  if (!band || band === "all") return true;
  if (band === "under-5000") return priceISK < 5000;
  if (band === "5000-15000") return priceISK >= 5000 && priceISK <= 15000;
  if (band === "over-15000") return priceISK > 15000;
  return true;
}

export function stockMatches(stock: string, filter?: string): boolean {
  if (!filter || filter === "all") return true;
  if (filter === "available") return stock === "in_stock" || stock === "low_stock";
  return stock === filter;
}

export function filterListings<T extends ListingItem>(items: T[], query: ListingQuery): T[] {
  let list = items.slice();
  if (query.game && query.game !== "all") {
    list = list.filter((item) => item.game === query.game);
  }
  if (query.category && query.category !== "all") {
    list = list.filter(
      (item) => item.categorySlug === query.category || item.groups.includes(query.category!),
    );
  }
  if (query.kind === "sealed" || query.kind === "graded" || query.kind === "single") {
    list = list.filter((item) => item.kind === query.kind);
  }
  if (query.stock) {
    list = list.filter((item) => stockMatches(item.stock, query.stock));
  }
  if (query.price) {
    list = list.filter((item) => priceMatches(item.priceISK, query.price));
  }
  if (query.q) {
    const terms = query.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    list = list.filter((item) => terms.every((term) => item.hay.includes(term)));
  }
  const sort = query.sort ?? "featured";
  const sorted = list.slice();
  if (sort === "price-asc") sorted.sort((a, b) => a.priceISK - b.priceISK || a.title.localeCompare(b.title));
  else if (sort === "price-desc") sorted.sort((a, b) => b.priceISK - a.priceISK || a.title.localeCompare(b.title));
  else if (sort === "name") sorted.sort((a, b) => a.title.localeCompare(b.title));
  else {
    sorted.sort((a, b) => stockRank(a.stock) - stockRank(b.stock) || a.title.localeCompare(b.title));
  }
  return sorted;
}
