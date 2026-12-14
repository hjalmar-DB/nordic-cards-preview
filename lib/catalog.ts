import snapshot from "@/data/products.snapshot.json";
import {
  CATEGORY_LABELS,
  categorySlug,
  gameById,
  gameFromSource,
  GAMES,
  type Game,
  type GameId,
} from "@/lib/games";
import { orderedReleases, type ReleasePhase } from "@/lib/releases";
import { filterListings, type ListingQuery } from "@/lib/shop-filter";
import { normalizeStock, type StockStatus } from "@/lib/stock";
import { cleanTitle } from "@/lib/titles";

type RawProduct = {
  id: string;
  slug: string;
  title: string;
  game: string;
  category: string;
  sku: string;
  price: string;
  priceISK: number;
  stock: string;
  stockCount: number;
  description: string;
  realImageUrl: string;
  imageUrls: string[];
  preorder: boolean;
  saleStartsAt: string | null;
  releaseAt: string | null;
  maxPerCustomer: number | null;
  available: boolean;
  titleIs?: string;
  descriptionIs?: string;
  set?: string;
  condition?: string;
};

export type ProductImage = {
  url: string;
  alt: string;
};

export type ProductKind = "sealed" | "graded" | "single";

export type Product = {
  id: string;
  slug: string;
  title: string;
  titleIs: string;
  rawTitle: string;
  game: GameId;
  gameName: string;
  category: string;
  categorySlug: string;
  categoryLabel: string;
  sku: string;
  priceISK: number;
  stock: StockStatus;
  stockCount: number;
  description: string;
  descriptionIs: string;
  setName: string;
  condition: string;
  conditionIs: string;
  images: ProductImage[];
  preorder: boolean;
  releaseAt: string | null;
  maxPerCustomer: number | null;
  kind: ProductKind;
  purchaseMax: number;
};

export type ShopQuery = ListingQuery;

const HERO_FAN = [
  "151-mini-tin-display-case",
  "romance-dawn-booster-box-white-bottom",
  "umbreon-ex-161-131",
  "jamal-murray-bowman-chrome-university-auto-28-50",
  "shai-gilgeous-alexander-topps-chrome-national-12-25",
];

const FRESH_SINGLES = [
  "umbreon-ex-161-131",
  "jamal-murray-bowman-chrome-university-auto-28-50",
  "shai-gilgeous-alexander-topps-chrome-national-12-25",
  "monkey-d-luffy-eb04-061",
  "m-rayquaza-ex-105-108",
  "nami-eb03-053",
  "mew-ex-rc24-rc25",
  "lamelo-ball-optic-rated-rookie-153",
];

const SEALED_RAIL = [
  "151-mini-tin-display-case",
  "romance-dawn-booster-box-white-bottom",
  "prismatic-evolutions-super-premium-collection",
  "surging-sparks-etb",
  "destined-rivals-booster-box",
  "paldean-fates-pokemon-center-etb",
  "30th-celebration-etb",
  "mega-charizard-x-ex-ultra-premium-collection",
];

const CONDITION_IS: Record<string, string> = {
  "Raw in toploader": "Ómetið í toploader",
  "Factory sealed": "Verksmiðjuinnsiglað",
};

const COMING_COVERS: Partial<Record<GameId, ProductImage>> = {
  digimon: {
    url: "/art/digimon-timeless-bonds.webp",
    alt: "Digimon Card Game Timeless Bonds booster pack, official product photo.",
  },
  "magic-the-gathering": {
    url: "/art/magic-aetherdrift.png",
    alt: "Magic: The Gathering Aetherdrift Play Booster display.",
  },
};

export type Subcategory = {
  slug: string;
  label: string;
  categories: string[];
};

const NEW_SET =
  /30th celebration|delta reign|mega evolution|spiritforged|radiance|black bolt|white flare|pitch black|stellar crown|destined rivals|surging sparks|prismatic evolutions/i;

function altFor(title: string, gameName: string, category: string, index: number, total: number): string {
  const view = total > 1 ? ` Photo ${index + 1} of ${total}.` : "";
  return `${title}. ${gameName} ${category}, product photo from TCG101.${view}`;
}

function normalize(raw: RawProduct): Product {
  const game = gameFromSource(raw.game);
  const title = cleanTitle(raw.title);
  const slug = categorySlug(raw.category);
  const urls = raw.imageUrls?.length ? raw.imageUrls : [raw.realImageUrl];
  const stock = normalizeStock(raw.stock, raw.stockCount, Boolean(raw.preorder));
  const cap = raw.maxPerCustomer && raw.maxPerCustomer > 0 ? raw.maxPerCustomer : raw.stockCount;
  const purchaseMax = Math.max(1, Math.min(raw.stockCount || 1, cap || raw.stockCount || 1));
  const condition = raw.condition?.trim() ?? "";
  const kind: ProductKind =
    raw.category === "PSA Graded" ? "graded" : raw.category === "Singles" ? "single" : "sealed";
  return {
    id: raw.id,
    slug: raw.slug,
    title,
    titleIs: (raw.titleIs || title).trim(),
    rawTitle: raw.title,
    game: game.id,
    gameName: game.name,
    category: raw.category,
    categorySlug: slug,
    categoryLabel: CATEGORY_LABELS[slug] ?? raw.category,
    sku: raw.sku,
    priceISK: raw.priceISK,
    stock,
    stockCount: raw.stockCount,
    description: (raw.description || "").trim(),
    descriptionIs: (raw.descriptionIs || raw.description || "").trim(),
    setName: raw.set?.trim() ?? "",
    condition,
    conditionIs: CONDITION_IS[condition] ?? condition,
    images: urls.filter(Boolean).map((url, index) => ({
      url,
      alt: altFor(title, game.name, CATEGORY_LABELS[slug] ?? raw.category, index, urls.length),
    })),
    preorder: Boolean(raw.preorder),
    releaseAt: raw.releaseAt,
    maxPerCustomer: raw.maxPerCustomer,
    kind,
    purchaseMax: stock === "out_of_stock" ? 0 : purchaseMax,
  };
}

const products: Product[] = (snapshot.items as RawProduct[]).map(normalize);

const bySlug = new Map(products.map((product) => [product.slug, product]));
const byId = new Map(products.map((product) => [product.id, product]));

export function getProducts(): Product[] {
  return products;
}

export function getProduct(slug: string): Product | undefined {
  return bySlug.get(slug);
}

export function getProductById(id: string): Product | undefined {
  return byId.get(id);
}

export function countForGame(id: GameId): number {
  return products.filter((product) => product.game === id).length;
}

function groupsFor(product: Product): string[] {
  const groups = [product.categorySlug];
  if (
    product.game === "riftbound" &&
    (product.category === "Starter Decks" || product.category === "Vault Boxes")
  ) {
    groups.push("starter-decks-and-vault-boxes");
  }
  return groups;
}

export function worlds(): Array<Game & { count: number; comingSoon: boolean; cover: ProductImage | null }> {
  return GAMES.map((game) => {
    const count = countForGame(game.id);
    const pool = products.filter((product) => product.game === game.id && product.images[0]);
    const cover =
      pool.find((product) => /box|etb|display|collection/i.test(`${product.category} ${product.title}`)) ??
      pool[0];
    return {
      ...game,
      count,
      comingSoon: count === 0,
      cover: cover?.images[0] ?? COMING_COVERS[game.id] ?? null,
    };
  });
}

export function subcategoriesFor(gameId: GameId): Subcategory[] {
  const inGame = products.filter((product) => product.game === gameId);
  const categories = [...new Set(inGame.map((product) => product.category))];
  if (gameId === "riftbound") {
    const rest = categories.filter(
      (category) => category !== "Starter Decks" && category !== "Vault Boxes",
    );
    const subs: Subcategory[] = rest.map((category) => ({
      slug: categorySlug(category),
      label: CATEGORY_LABELS[categorySlug(category)] ?? category,
      categories: [category],
    }));
    if (categories.some((category) => category === "Starter Decks" || category === "Vault Boxes")) {
      subs.unshift({
        slug: "starter-decks-and-vault-boxes",
        label: CATEGORY_LABELS["starter-decks-and-vault-boxes"],
        categories: ["Starter Decks", "Vault Boxes"],
      });
    }
    return subs.sort((a, b) => a.label.localeCompare(b.label));
  }
  return categories
    .map((category) => ({
      slug: categorySlug(category),
      label: CATEGORY_LABELS[categorySlug(category)] ?? category,
      categories: [category],
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function subcategoryBySlug(gameId: GameId, slug: string): Subcategory | undefined {
  return subcategoriesFor(gameId).find((sub) => sub.slug === slug);
}

function haystack(product: Product): string {
  return `${product.title} ${product.titleIs} ${product.rawTitle} ${product.setName} ${product.condition} ${product.sku} ${product.gameName} ${product.categoryLabel} ${product.description} ${product.descriptionIs}`.toLowerCase();
}

export function searchProducts(query: string, limit = 24): Product[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  const hits = products.filter((product) => terms.every((term) => haystack(product).includes(term)));
  return hits.slice(0, limit);
}

function stockRank(status: StockStatus): number {
  switch (status) {
    case "in_stock":
      return 0;
    case "low_stock":
      return 1;
    case "preorder":
      return 2;
    default:
      return 3;
  }
}

export function filterProducts(query: ShopQuery): Product[] {
  const wrapped = products.map((product) => ({
    product,
    game: product.game,
    categorySlug: product.categorySlug,
    groups: groupsFor(product),
    kind: product.kind,
    stock: product.stock,
    priceISK: product.priceISK,
    title: product.title,
    hay: haystack(product),
  }));
  return filterListings(wrapped, query).map((item) => item.product);
}

export function relatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = products.filter(
    (item) => item.slug !== product.slug && item.game === product.game && item.category === product.category,
  );
  const sameGame = products.filter(
    (item) => item.slug !== product.slug && item.game === product.game && item.category !== product.category,
  );
  return [...sameCategory, ...sameGame].slice(0, limit);
}

export function newDrops(limit = 8): Product[] {
  return products
    .filter((product) => product.kind === "sealed" && product.stock !== "preorder" && NEW_SET.test(product.rawTitle))
    .sort((a, b) => stockRank(a.stock) - stockRank(b.stock) || b.priceISK - a.priceISK)
    .slice(0, limit);
}

export function preorders(): Product[] {
  return products.filter((product) => product.stock === "preorder");
}

export function slabCase(limit = 4): Product[] {
  return products
    .filter((product) => product.kind === "graded")
    .sort((a, b) => b.priceISK - a.priceISK)
    .slice(0, limit);
}

export function featuredDrop(): Product {
  const upcoming = products
    .filter((product) => product.stock === "preorder" && product.releaseAt)
    .sort((a, b) => (a.releaseAt ?? "").localeCompare(b.releaseAt ?? ""));
  return upcoming[0] ?? heroProduct();
}

export function heroProduct(): Product {
  return getProduct("umbreon-ex-161-131") ?? products[0];
}

function pickSlugs(slugs: string[], fallback: (product: Product) => boolean, limit: number): Product[] {
  const picked = slugs
    .map((slug) => getProduct(slug))
    .filter((product): product is Product => Boolean(product));
  if (picked.length >= limit) return picked.slice(0, limit);
  const seen = new Set(picked.map((product) => product.slug));
  const rest = products.filter((product) => fallback(product) && !seen.has(product.slug));
  return [...picked, ...rest].slice(0, limit);
}

export function freshSingles(limit = 8): Product[] {
  return pickSlugs(FRESH_SINGLES, (product) => product.kind === "single", limit);
}

export function sealedShelf(limit = 8): Product[] {
  return pickSlugs(SEALED_RAIL, (product) => product.kind === "sealed", limit);
}

export function heroFan(): Product[] {
  const picked = HERO_FAN.map((slug) => getProduct(slug)).filter((product): product is Product => Boolean(product));
  return picked.length > 0 ? picked : [heroProduct()];
}

function productForRelease(release: { game: GameId; name: string; match?: string }): Product | undefined {
  if (release.match) {
    const matched = products.find((product) => product.rawTitle.includes(release.match!));
    if (matched) return matched;
  }
  const words = release.name.toLowerCase().split(/\s+/).filter((word) => word.length > 3);
  const named = products.find(
    (product) => product.game === release.game && words.some((word) => product.rawTitle.toLowerCase().includes(word)),
  );
  return named ?? products.find((product) => product.game === release.game);
}

export function calendar(now: Date): Array<{
  id: string;
  game: GameId;
  gameName: string;
  name: string;
  date: string;
  href: string;
  phase: ReleasePhase;
  image: string;
  alt: string;
}> {
  return orderedReleases(now).map((release) => {
    const match = productForRelease(release);
    const game = gameById(release.game);
    const image = match?.images[0];
    return {
      id: release.id,
      game: release.game,
      gameName: game?.name ?? release.game,
      name: release.name,
      date: release.date,
      href: match ? `/product/${match.slug}` : release.href,
      phase: release.phase,
      image: image?.url ?? "",
      alt: image?.alt ?? release.name,
    };
  });
}

export function parseShopQuery(
  raw: Record<string, string | string[] | undefined>,
): ShopQuery {
  const one = (key: string) => {
    const value = raw[key];
    return Array.isArray(value) ? value[0] : value;
  };
  return {
    game: one("game"),
    category: one("category"),
    kind: one("kind"),
    stock: one("stock"),
    sort: one("sort"),
    q: one("q"),
    price: one("price"),
  };
}
