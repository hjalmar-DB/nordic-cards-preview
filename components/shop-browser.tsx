"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useT } from "@/components/i18n";
import { ProductCard } from "@/components/product-card";
import type { CardView } from "@/lib/card-view";
import { filterListings, type ListingItem, type ListingQuery } from "@/lib/shop-filter";
import type { StockStatus } from "@/lib/stock";

export type ShopCard = CardView &
  ListingItem & {
    stock: StockStatus;
    kind: "sealed" | "graded" | "single";
  };

export function ShopBrowser({
  cards,
  games,
  action,
  initial,
  lockGame = false,
}: {
  cards: ShopCard[];
  games: { value: string; label: string }[];
  action: string;
  initial: ListingQuery;
  lockGame?: boolean;
}) {
  const t = useT();
  const [query, setQuery] = useState<ListingQuery>(initial);
  const effective = useMemo(
    () => ({ ...query, game: lockGame ? initial.game : query.game }),
    [query, lockGame, initial.game],
  );
  const products = useMemo(() => filterListings(cards, effective), [cards, effective]);

  const categories = useMemo(() => {
    const pool =
      effective.game && effective.game !== "all" ? cards.filter((card) => card.game === effective.game) : cards;
    const map = new Map<string, string>();
    for (const card of pool) {
      map.set(card.categorySlug, card.categoryLabel);
      if (card.groups.includes("starter-decks-and-vault-boxes")) {
        map.set("starter-decks-and-vault-boxes", t("starterVaults"));
      }
    }
    return [...map.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [cards, effective.game, t]);

  function commit(next: ListingQuery) {
    const merged = { ...next, game: lockGame ? initial.game : next.game };
    setQuery(merged);
    const params = new URLSearchParams();
    const entries: [string, string | undefined][] = [
      ["game", lockGame ? undefined : merged.game],
      ["category", merged.category],
      ["kind", merged.kind],
      ["stock", merged.stock],
      ["price", merged.price],
      ["sort", merged.sort && merged.sort !== "featured" ? merged.sort : undefined],
      ["q", merged.q],
    ];
    for (const [key, value] of entries) {
      if (!value || value === "all") continue;
      params.set(key, value);
    }
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `${action}?${qs}` : action);
  }

  function clear() {
    commit({ game: lockGame ? initial.game : "all" });
  }

  return (
    <>
      <div className="filter-dock" role="search">
        <label className="dock-field dock-search">
          <span className="sr-only">{t("search")}</span>
          <input
            value={query.q ?? ""}
            placeholder={t("searchPlaceholder")}
            aria-label={t("search")}
            onChange={(event) => commit({ ...effective, q: event.target.value })}
          />
        </label>
        <div className="filter-row">
        {lockGame ? null : (
          <label className="dock-field">
            <span className="sr-only">{t("games")}</span>
            <select
              aria-label={t("games")}
              value={effective.game ?? "all"}
              onChange={(event) => commit({ ...effective, game: event.target.value, category: "all" })}
            >
              <option value="all">{t("allGames")}</option>
              {games.map((game) => (
                <option key={game.value} value={game.value}>
                  {game.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="dock-field">
          <span className="sr-only">{t("filters")}</span>
          <select
            aria-label={t("allCategories")}
            value={effective.category ?? "all"}
            onChange={(event) => commit({ ...effective, category: event.target.value })}
          >
            <option value="all">{t("allCategories")}</option>
            {categories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label className="dock-field">
          <span className="sr-only">{t("kindAll")}</span>
          <select
            aria-label={t("kindAll")}
            value={effective.kind ?? "all"}
            onChange={(event) => commit({ ...effective, kind: event.target.value })}
          >
            <option value="all">{t("kindAll")}</option>
            <option value="sealed">{t("kindSealed")}</option>
            <option value="single">{t("kindSingle")}</option>
            <option value="graded">{t("kindGraded")}</option>
          </select>
        </label>
        <label className="dock-field">
          <span className="sr-only">{t("allStock")}</span>
          <select
            aria-label={t("allStock")}
            value={effective.stock ?? "all"}
            onChange={(event) => commit({ ...effective, stock: event.target.value })}
          >
            <option value="all">{t("allStock")}</option>
            <option value="available">{t("availableNow")}</option>
            <option value="in_stock">{t("in_stock")}</option>
            <option value="low_stock">{t("low_stock")}</option>
            <option value="preorder">{t("preorder")}</option>
          </select>
        </label>
        <label className="dock-field">
          <span className="sr-only">{t("priceLabel")}</span>
          <select
            aria-label={t("priceLabel")}
            value={effective.price ?? "all"}
            onChange={(event) => commit({ ...effective, price: event.target.value })}
          >
            <option value="all">{t("priceAny")}</option>
            <option value="under-5000">{t("priceLow")}</option>
            <option value="5000-15000">{t("priceMid")}</option>
            <option value="over-15000">{t("priceHigh")}</option>
          </select>
        </label>
        <label className="dock-field">
          <span className="sr-only">{t("sortFeatured")}</span>
          <select
            aria-label={t("sortFeatured")}
            value={effective.sort ?? "featured"}
            onChange={(event) => commit({ ...effective, sort: event.target.value })}
          >
            <option value="featured">{t("sortFeatured")}</option>
            <option value="price-asc">{t("sortPriceAsc")}</option>
            <option value="price-desc">{t("sortPriceDesc")}</option>
            <option value="name">{t("sortName")}</option>
          </select>
        </label>
        </div>
      </div>
      <p className="results-line">
        <span>
          {t("results", { n: products.length })}
          {" · "}
          {t("singlesNote")}
        </span>
        <button type="button" className="text-link" onClick={clear}>
          {t("clearFilters")}
        </button>
      </p>
      {products.length === 0 ? (
        <div className="empty-case">
          <p>{t("emptyShop")}</p>
          <Link href={action} className="btn btn-ghost" onClick={clear}>
            {t("clearFilters")}
          </Link>
        </div>
      ) : (
        <div className="grid-products">
          {products.map((card, index) => (
            <ProductCard key={card.id} card={card} priority={index < 2} />
          ))}
        </div>
      )}
    </>
  );
}
