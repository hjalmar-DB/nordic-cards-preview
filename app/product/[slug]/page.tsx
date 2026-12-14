import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Gallery, LocalText, QtyAdd, StickyBuy, StockBadge } from "@/components/catalog-ui";
import { T } from "@/components/i18n";
import { ProductGrid } from "@/components/product-card";
import { toCardView, toCartItem } from "@/lib/card-view";
import { getProduct, getProducts, relatedProducts } from "@/lib/catalog";
import { formatKr } from "@/lib/format";

export function generateStaticParams() {
  return getProducts().map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.title,
    description: product.description.slice(0, 180),
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 180),
      images: product.images.map((image) => ({ url: image.url, alt: image.alt })),
    },
  };
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="wrap page"><div className="skeleton" /></div>}>
      <ProductBody params={params} />
    </Suspense>
  );
}

async function ProductBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const related = relatedProducts(product);
  const item = toCartItem(toCardView(product));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.images.map((image) => image.url),
    sku: product.sku,
    description: product.description.slice(0, 800),
    brand: { "@type": "Brand", name: product.gameName },
    offers: {
      "@type": "Offer",
      priceCurrency: "ISK",
      price: product.priceISK,
      availability:
        product.stock === "out_of_stock"
          ? "https://schema.org/OutOfStock"
          : product.stock === "preorder"
            ? "https://schema.org/PreOrder"
            : "https://schema.org/InStock",
      url: `/product/${product.slug}`,
    },
  };

  return (
    <div className="wrap page product-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/shop"><T k="shop" /></Link>
        {" / "}
        <Link href={`/category/${product.game}`}>{product.gameName}</Link>
        {" / "}
        <Link href={`/category/${product.game}/${product.categorySlug}`}>{product.categoryLabel}</Link>
      </nav>
      <div className="product-split">
        <Gallery images={product.images} title={product.title} />
        <div>
          <aside className="buy-box">
            <p className="eyebrow">{product.gameName} · {product.categoryLabel}</p>
            <h1 className="m-0 text-3xl md:text-5xl" style={{ textWrap: "balance" }}>
              <LocalText en={product.title} is={product.titleIs} />
            </h1>
            {product.condition ? (
              <p className="text-sm text-muted mt-2">
                <LocalText en={product.condition} is={product.conditionIs} />
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StockBadge status={product.stock} count={product.stockCount} />
              <span className="text-sm text-muted">{tSku(product.sku)}</span>
            </div>
            <p className="price mt-4 text-3xl">{formatKr(product.priceISK)}</p>
            <p className="text-sm text-muted"><T k="inclVat" /></p>
            <p className="text-sm text-muted"><T k="pickupNote" /></p>
            {product.maxPerCustomer ? (
              <p className="text-sm text-gold-2"><T k="maxNote" v={{ n: product.maxPerCustomer }} /></p>
            ) : null}
            <div className="mt-4 hidden md:block">
              <QtyAdd item={item} />
            </div>
          </aside>
          <h2 className="mt-8 text-2xl"><T k="description" /></h2>
          <LocalText en={product.description} is={product.descriptionIs} block />
        </div>
      </div>
      <StickyBuy item={item} price={formatKr(product.priceISK)} />
      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-3xl"><T k="related" /></h2>
          <ProductGrid products={related} />
        </section>
      ) : null}
    </div>
  );
}

function tSku(sku: string) {
  return `SKU ${sku}`;
}
