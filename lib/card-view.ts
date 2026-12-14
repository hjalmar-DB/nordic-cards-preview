import type { CartInput } from "@/components/cart";
import type { StockStatus } from "@/lib/stock";

export type CardView = {
  id: string;
  slug: string;
  title: string;
  titleIs?: string;
  condition?: string;
  conditionIs?: string;
  gameName: string;
  categoryLabel: string;
  priceISK: number;
  stock: StockStatus;
  stockCount: number;
  purchaseMax: number;
  image: string;
  alt: string;
};

export type CardSource = {
  id: string;
  slug: string;
  title: string;
  titleIs?: string;
  condition?: string;
  conditionIs?: string;
  gameName: string;
  categoryLabel: string;
  priceISK: number;
  stock: StockStatus;
  stockCount: number;
  purchaseMax: number;
  images: { url: string; alt: string }[];
};

export function toCardView(product: CardSource): CardView {
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    titleIs: product.titleIs,
    condition: product.condition,
    conditionIs: product.conditionIs,
    gameName: product.gameName,
    categoryLabel: product.categoryLabel,
    priceISK: product.priceISK,
    stock: product.stock,
    stockCount: product.stockCount,
    purchaseMax: product.purchaseMax,
    image: product.images[0]?.url ?? "",
    alt: product.images[0]?.alt ?? product.title,
  };
}

export function toCartItem(card: CardView): CartInput {
  return {
    id: card.id,
    slug: card.slug,
    title: card.title,
    priceISK: card.priceISK,
    image: card.image,
    alt: card.alt,
    max: card.purchaseMax,
    stock: card.stock,
  };
}
