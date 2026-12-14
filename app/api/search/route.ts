import { searchProducts } from "@/lib/catalog";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";
  const results = searchProducts(query, 8).map((product) => ({
    slug: product.slug,
    title: product.title,
    titleIs: product.titleIs,
    gameName: product.gameName,
    priceISK: product.priceISK,
    image: product.images[0]?.url ?? "",
    alt: product.images[0]?.alt ?? product.title,
    stock: product.stock,
  }));
  return Response.json({ results });
}
