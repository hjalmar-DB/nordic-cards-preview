export type StockStatus = "in_stock" | "low_stock" | "preorder" | "out_of_stock";

/**
 * The live catalog mixes Instock / In stocks / Ingame / One available / Low stock.
 * One status, decided from the label and the count.
 */
export function normalizeStock(
  label: string,
  count: number,
  preorder: boolean,
): StockStatus {
  if (preorder) return "preorder";
  if (count <= 0) return "out_of_stock";
  const compact = label.toLowerCase().replace(/[^a-z]/g, "");
  if (
    compact.includes("low") ||
    compact.includes("oneavailable") ||
    count === 1
  ) {
    return "low_stock";
  }
  return "in_stock";
}

export function stockKey(status: StockStatus): StockStatus {
  return status;
}
