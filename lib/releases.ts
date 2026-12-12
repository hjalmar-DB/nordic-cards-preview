import type { GameId } from "@/lib/games";

export type ReleasePhase = "upcoming" | "out_now";

export type Release = {
  id: string;
  game: GameId;
  name: string;
  /** Calendar date, YYYY-MM-DD. Status is computed from this, never hardcoded. */
  date: string;
  /** Title fragment used to link a real product when one exists. */
  match?: string;
  href: string;
};

/**
 * Dates taken from the live ticker and from product `releaseAt` values.
 * Anything on or before today is "Out now". Only a future date is "Next release".
 * The previous site stamped already-released sets as "Next release".
 */
export const RELEASES: Release[] = [
  {
    id: "op-st37",
    game: "one-piece",
    name: "ST-37 Desert Princess",
    date: "2026-12-18",
    match: "Desert Princess",
    href: "/category/one-piece/decks",
  },
  {
    id: "op-st38",
    game: "one-piece",
    name: "ST-38 Baroque Works",
    date: "2026-12-18",
    match: "Baroque Works",
    href: "/category/one-piece/decks",
  },
  {
    id: "pkm-delta",
    game: "pokemon",
    name: "Delta Reign",
    date: "2026-11-06",
    href: "/category/pokemon",
  },
  {
    id: "rift-radiance",
    game: "riftbound",
    name: "Radiance",
    date: "2026-10-23",
    href: "/category/riftbound",
  },
  {
    id: "pkm-30th",
    game: "pokemon",
    name: "30th Celebration",
    date: "2026-09-16",
    href: "/category/pokemon",
  },
  {
    id: "op-warriors",
    game: "one-piece",
    name: "The World's Strongest Warriors",
    date: "2026-08-28",
    href: "/category/one-piece",
  },
  {
    id: "pkm-pitch",
    game: "pokemon",
    name: "Pitch Black",
    date: "2026-07-17",
    href: "/category/pokemon",
  },
];

export function releasePhase(isoDate: string, now: Date): ReleasePhase {
  const releaseUtc = Date.parse(`${isoDate.slice(0, 10)}T00:00:00Z`);
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  return releaseUtc > todayUtc ? "upcoming" : "out_now";
}

export function orderedReleases(now: Date): Array<Release & { phase: ReleasePhase }> {
  const stamped = RELEASES.map((release) => ({
    ...release,
    phase: releasePhase(release.date, now),
  }));
  const upcoming = stamped
    .filter((release) => release.phase === "upcoming")
    .sort((a, b) => a.date.localeCompare(b.date));
  const out = stamped
    .filter((release) => release.phase === "out_now")
    .sort((a, b) => b.date.localeCompare(a.date));
  return [...upcoming, ...out];
}
