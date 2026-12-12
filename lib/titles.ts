/**
 * Quiet the catalog's messy titles without throwing away set codes collectors search for.
 * Visual overflow is handled with line clamping; this only removes real noise.
 */
export function cleanTitle(raw: string): string {
  let title = raw.replace(/\s+/g, " ").trim();
  title = title.replace(/\s*[-–—]?\s*pre[\s-]?sale\s*$/i, "").trim();
  title = title.replace(/\s+\(/g, " (").replace(/\(\s+/g, "(");
  title = title.replace(/"\s*([^"]+?)\s*"/g, " “$1” ");
  title = title.replace(/\s+/g, " ").trim();

  const duplicated = title.match(/^(.+?)\s+-\s+\1\b\s*(.*)$/i);
  if (duplicated) {
    const rest = duplicated[2]?.trim();
    title = rest ? `${duplicated[1]} ${rest}` : duplicated[1];
    title = title.replace(/\s+/g, " ").trim();
  }

  const parts = title
    .split(/\s+-\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (
    parts.length === 3 &&
    parts[0].toLowerCase() === parts[2].toLowerCase()
  ) {
    title = `${parts[0]} — ${parts[1]}`;
  } else if (parts.length > 1) {
    title = parts.join(" — ");
  }

  title = title.replace(/\bPokemon\b/g, "Pokémon");
  return title.replace(/\s+/g, " ").trim();
}
