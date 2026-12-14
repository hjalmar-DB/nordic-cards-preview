"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AddButton, StockBadge } from "@/components/catalog-ui";
import { toCardView, toCartItem, type CardSource, type CardView } from "@/lib/card-view";
import { useI18n } from "@/components/i18n";
import { formatKr } from "@/lib/format";
import { accentForName } from "@/lib/games";

export type { CardView };
export { toCardView, toCartItem };

export function ProductCard({ card, priority = false }: { card: CardView; priority?: boolean }) {
  const { locale } = useI18n();
  const reduce = useRef(false);
  const title = locale === "is" && card.titleIs ? card.titleIs : card.title;
  const condition = locale === "is" && card.conditionIs ? card.conditionIs : card.condition;

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const accent = accentForName(card.gameName);
  return (
    <article className="product-card" style={{ ["--accent" as string]: accent }}>
      <div className="stage">
        <Link href={`/product/${card.slug}`} className="stage-hit">
          <span
            className="stage-lift"
            onPointerMove={(event) => {
              if (reduce.current || event.pointerType !== "mouse") return;
              const el = event.currentTarget;
              const rect = el.getBoundingClientRect();
              const px = (event.clientX - rect.left) / rect.width;
              const py = (event.clientY - rect.top) / rect.height;
              el.style.setProperty("--mx", `${px * 100}%`);
              el.style.setProperty("--my", `${py * 100}%`);
            }}
          >
            {card.image ? (
              <Image src={card.image} alt={card.alt} fill sizes="(max-width: 800px) 46vw, 22vw" priority={priority} className={priority ? undefined : "fade-photo"} />
            ) : null}
            <span className="foil-sheen" aria-hidden="true" />
          </span>
        </Link>
        <span className="stage-badge">
          <StockBadge status={card.stock} count={card.stockCount} />
        </span>
        <span className="quick-add">
          <AddButton item={toCartItem(card)} compact />
        </span>
      </div>
      <div className="card-body">
        <p className="game-pill">{card.gameName}</p>
        <h2 className="card-title line-clamp-2">
          <Link href={`/product/${card.slug}`} title={title}>
            {title}
          </Link>
        </h2>
        <p className="m-0 text-xs text-muted">
          {card.categoryLabel}
          {condition ? ` · ${condition}` : ""}
        </p>
        <div className="flex items-center justify-between gap-2">
          <p className="price m-0">{formatKr(card.priceISK)}</p>
          <AddButton item={toCartItem(card)} compact />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: CardSource[]; priorityCount?: number }) {
  return (
    <div className="grid-products">
      {products.map((product, index) => (
        <ProductCard key={product.id} card={toCardView(product)} priority={index < priorityCount} />
      ))}
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div className="grid-products" aria-busy="true">
      <span className="sr-only">Loading products</span>
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="skeleton" />
      ))}
    </div>
  );
}
