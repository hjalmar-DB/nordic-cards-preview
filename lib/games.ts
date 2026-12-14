export type GameId =
  | "pokemon"
  | "one-piece"
  | "basketball"
  | "riftbound"
  | "gundam"
  | "yugioh"
  | "flesh-and-blood"
  | "dragon-ball"
  | "digimon"
  | "magic-the-gathering";

export type Game = {
  id: GameId;
  name: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  /** API `game` field. Empty when the world is not in the catalog yet. */
  sourceName: string | null;
};

export const GAMES: Game[] = [
  {
    id: "pokemon",
    name: "Pokémon",
    tagline: "Gotta collect ’em all.",
    accent: "#FFB81C",
    accentSoft: "#FFF6DE",
    sourceName: "Pokémon",
  },
  {
    id: "one-piece",
    name: "One Piece",
    tagline: "Set sail for greatness.",
    accent: "#EE3D3D",
    accentSoft: "#FDECEC",
    sourceName: "One Piece",
  },
  {
    id: "basketball",
    name: "Basketball",
    tagline: "From the court to the case.",
    accent: "#F05A28",
    accentSoft: "#FFF1E8",
    sourceName: "Basketball",
  },
  {
    id: "yugioh",
    name: "Yu-Gi-Oh!",
    tagline: "Duel. Strategize. Conquer.",
    accent: "#2B6BFF",
    accentSoft: "#E8EFFF",
    sourceName: "Yu-Gi-Oh!",
  },
  {
    id: "riftbound",
    name: "Riftbound",
    tagline: "Cross the rift, claim the realm.",
    accent: "#22B35E",
    accentSoft: "#E7F7EE",
    sourceName: "Riftbound",
  },
  {
    id: "gundam",
    name: "Gundam",
    tagline: "Build. Deploy. Command.",
    accent: "#2B6BFF",
    accentSoft: "#E8EFFF",
    sourceName: "Gundam",
  },
  {
    id: "dragon-ball",
    name: "Dragon Ball",
    tagline: "Power up your collection.",
    accent: "#FF7A1A",
    accentSoft: "#FFF1E6",
    sourceName: "Dragon Ball",
  },
  {
    id: "flesh-and-blood",
    name: "Flesh and Blood",
    tagline: "Bring the battle to the table.",
    accent: "#EE3D3D",
    accentSoft: "#FDECEC",
    sourceName: "Flesh and Blood",
  },
  {
    id: "digimon",
    name: "Digimon",
    tagline: "Digivolve your collection.",
    accent: "#FF7A1A",
    accentSoft: "#FFF1E6",
    sourceName: null,
  },
  {
    id: "magic-the-gathering",
    name: "Magic: The Gathering",
    tagline: "Gather your power.",
    accent: "#22B35E",
    accentSoft: "#E7F7EE",
    sourceName: null,
  },
];

const bySource = new Map(
  GAMES.filter((game) => game.sourceName).map((game) => [game.sourceName, game]),
);

export function gameFromSource(name: string): Game {
  const game = bySource.get(name);
  if (!game) {
    throw new Error(`Unknown game in catalog snapshot: ${name}`);
  }
  return game;
}

export function gameById(id: string): Game | undefined {
  return GAMES.find((game) => game.id === id);
}

export function accentForName(name: string): string {
  return GAMES.find((game) => game.name === name)?.accent ?? "#f4efe8";
}

export const CATEGORY_SLUGS: Record<string, string> = {
  "Booster Packs": "booster-packs",
  "PSA Graded": "graded-cards",
  Decks: "decks",
  "Booster Bundles": "booster-bundles",
  "Collection Boxes": "collection-boxes",
  Accessories: "accessories",
  ETBs: "etbs",
  Boxes: "boxes",
  Exclusives: "exclusives",
  "Booster Boxes": "booster-boxes",
  "Starter Decks": "starter-decks",
  "Vault Boxes": "vault-boxes",
  Singles: "singles",
  Displays: "displays",
  Tins: "tins",
  Blisters: "blisters",
};

export const CATEGORY_LABELS: Record<string, string> = {
  "booster-packs": "Booster packs",
  "graded-cards": "Graded cards",
  decks: "Decks",
  "booster-bundles": "Booster bundles",
  "collection-boxes": "Collection boxes",
  accessories: "Accessories",
  etbs: "Elite trainer boxes",
  boxes: "Boxes",
  exclusives: "Exclusives",
  "booster-boxes": "Booster boxes",
  "starter-decks": "Starter decks",
  "vault-boxes": "Vault boxes",
  "starter-decks-and-vault-boxes": "Starter decks & vaults",
  singles: "Singles",
  displays: "Displays",
  tins: "Tins",
  blisters: "Blisters",
};

export function categorySlug(category: string): string {
  return CATEGORY_SLUGS[category] ?? category.toLowerCase().replace(/\s+/g, "-");
}
