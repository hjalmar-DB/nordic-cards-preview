import Image from "next/image";
import Link from "next/link";
import { AddButton, StockBadge } from "@/components/catalog-ui";
import type { CartInput } from "@/components/cart";
import { formatKr } from "@/lib/format";
import type { Product } from "@/lib/catalog";

export function toCartItem(product: Product): CartInput {
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    priceISK: product.priceISK,
    image: product.images[0]?.url ?? "",
    alt: product.images[0]?.alt ?? product.title,
    max: product.purchaseMax,
    stock: product.stock,
  };
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const image = product.images[0];
  return (
    <article className="product-card">
      <Link href={`/product/${product.slug}`} className="stage block relative">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="(max-width: 800px) 46vw, 22vw"
            priority={priority}
          />
        ) : null}
        <span className="foil-sheen" aria-hidden="true" />
      </Link>
      <div className="card-body">
        <div className="flex items-center justify-between gap-2">
          <p className="m-0 text-xs text-gold-2">{product.gameName}</p>
          <StockBadge status={product.stock} count={product.stockCount} />
        </div>
        <h2 className="card-title line-clamp-2">
          <Link href={`/product/${product.slug}`} title={product.title}>
            {product.title}
          </Link>
        </h2>
        <p className="m-0 text-xs text-muted">{product.categoryLabel}</p>
        <div className="flex items-center justify-between gap-2">
          <p className="price m-0">{formatKr(product.priceISK)}</p>
          <AddButton item={toCartItem(product)} compact />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: Product[]; priorityCount?: number }) {
  return (
    <div className="grid-products">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} priority={index < priorityCount} />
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
