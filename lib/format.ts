/** Icelandic króna, grouped the way the shop already prints prices: `1.250 kr.` */
export function formatKr(amount: number): string {
  const formatted = new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `${formatted} kr.`;
}

export function formatVatPortion(amountIncl: number, rate = 0.24): number {
  return Math.round(amountIncl - amountIncl / (1 + rate));
}

export function formatDate(isoDate: string, locale: "en" | "is" = "en"): string {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  return new Intl.DateTimeFormat(locale === "is" ? "is-IS" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}
