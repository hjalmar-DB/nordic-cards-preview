export type GameId =
  | "pokemon"
  | "one-piece"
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
    accent: "#f5d76e",
    accentSoft: "#1c2438",
    sourceName: "Pokémon",
  },
  {
    id: "one-piece",
    name: "One Piece",
    tagline: "Set sail for greatness.",
    accent: "#ff5a6a",
    accentSoft: "#241018",
    sourceName: "One Piece",
  },
  {
    id: "yugioh",
    name: "Yu-Gi-Oh!",
    tagline: "Duel. Strategize. Conquer.",
    accent: "#c9a6ff",
    accentSoft: "#1a1430",
    sourceName: "Yu-Gi-Oh!",
  },
  {
    id: "riftbound",
    name: "Riftbound",
    tagline: "Cross the rift, claim the realm.",
    accent: "#7dffa8",
    accentSoft: "#102018",
    sourceName: "Riftbound",
  },
  {
    id: "gundam",
    name: "Gundam",
    tagline: "Build. Deploy. Command.",
    accent: "#8ec5ff",
    accentSoft: "#101828",
    sourceName: "Gundam",
  },
  {
    id: "dragon-ball",
    name: "Dragon Ball",
    tagline: "Power up your collection.",
    accent: "#ffb15a",
    accentSoft: "#24180e",
    sourceName: "Dragon Ball",
  },
  {
    id: "flesh-and-blood",
    name: "Flesh and Blood",
    tagline: "Bring the battle to the table.",
    accent: "#ff8b7a",
    accentSoft: "#241210",
    sourceName: "Flesh and Blood",
  },
  {
    id: "digimon",
    name: "Digimon",
    tagline: "Digivolve your collection.",
    accent: "#7ee7ff",
    accentSoft: "#0e1c24",
    sourceName: null,
  },
  {
    id: "magic-the-gathering",
    name: "Magic: The Gathering",
    tagline: "Gather your power.",
    accent: "#d2b4ff",
    accentSoft: "#1a1428",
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
};

export function categorySlug(category: string): string {
  return CATEGORY_SLUGS[category] ?? category.toLowerCase().replace(/\s+/g, "-");
}
