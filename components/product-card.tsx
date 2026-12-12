"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AddButton, StockBadge } from "@/components/catalog-ui";
import { toCardView, toCartItem, type CardSource, type CardView } from "@/lib/card-view";
import { formatKr } from "@/lib/format";

export type { CardView };
export { toCardView, toCartItem };

export function ProductCard({ card, priority = false }: { card: CardView; priority?: boolean }) {
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  return (
    <article className="product-card">
      <Link
        href={`/product/${card.slug}`}
        className="stage tilt-card block relative"
        onPointerMove={(event) => {
          if (reduce.current || event.pointerType !== "mouse") return;
          const el = event.currentTarget;
          const rect = el.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width;
          const py = (event.clientY - rect.top) / rect.height;
          el.style.setProperty("--ry", `${(px - 0.5) * 6}deg`);
          el.style.setProperty("--rx", `${(0.5 - py) * 5}deg`);
          el.style.setProperty("--mx", `${px * 100}%`);
          el.style.setProperty("--my", `${py * 100}%`);
        }}
        onPointerLeave={(event) => {
          const el = event.currentTarget;
          el.style.removeProperty("--rx");
          el.style.removeProperty("--ry");
          el.style.removeProperty("--mx");
          el.style.removeProperty("--my");
        }}
      >
        {card.image ? (
          <Image src={card.image} alt={card.alt} fill sizes="(max-width: 800px) 46vw, 22vw" priority={priority} className="fade-photo" />
        ) : null}
        <span className="foil-sheen" aria-hidden="true" />
        <span className="holo-glare" aria-hidden="true" />
        <span className="stage-badge">
          <StockBadge status={card.stock} count={card.stockCount} />
        </span>
      </Link>
      <div className="card-body">
        <p className="m-0 text-xs tracking-wide text-gold-2">{card.gameName}</p>
        <h2 className="card-title line-clamp-2">
          <Link href={`/product/${card.slug}`} title={card.title}>
            {card.title}
          </Link>
        </h2>
        <p className="m-0 text-xs text-muted">{card.categoryLabel}</p>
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
