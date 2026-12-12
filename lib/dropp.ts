export const SHOP_PICKUP_ISK = 0;
export const DROPP_ISK = 1250;
export const INSURED_UP_TO_ISK = 80000;
export const VAT_RATE = 0.24;

export type DroppPoint = {
  id: string;
  name: string;
  area: string;
  /** Position on the capital-area map, 0–100. Omitted outside Reykjavík. */
  x?: number;
  y?: number;
};

/**
 * Curated Dropp partner counters for checkout.
 * Replace this list with the Dropp locations API when the merchant keys are connected.
 * Street-level names are the public partner stores; coordinates are schematic for the map.
 */
export const DROPP_POINTS: DroppPoint[] = [
  { id: "skeifan", name: "Krónan Skeifan", area: "108 Reykjavík", x: 64, y: 46 },
  { id: "kringlan", name: "Hagkaup Kringlan", area: "103 Reykjavík", x: 52, y: 40 },
  { id: "grensas", name: "Bónus Grensás", area: "108 Reykjavík", x: 74, y: 48 },
  { id: "grandi", name: "Nettó Grandi", area: "101 Reykjavík", x: 30, y: 38 },
  { id: "spongin", name: "Bónus Spöngin", area: "112 Reykjavík", x: 84, y: 26 },
  { id: "lindir", name: "Krónan Lindir", area: "201 Kópavogur", x: 58, y: 68 },
  { id: "smaralind", name: "Hagkaup Smáralind", area: "201 Kópavogur", x: 46, y: 78 },
  { id: "akureyri", name: "Krónan Glerártorg", area: "600 Akureyri" },
  { id: "selfoss", name: "Bónus Selfoss", area: "800 Selfoss" },
  { id: "keflavik", name: "Krónan Keflavík", area: "230 Reykjanesbær" },
];

export function droppPoint(id: string): DroppPoint | undefined {
  return DROPP_POINTS.find((point) => point.id === id);
}

export const SHOP = {
  name: "Nordic Cards & Games",
  legalName: "Nordiccardsngames ehf",
  street: "Ármúli 29",
  postal: "108",
  city: "Reykjavík",
  country: "Iceland",
  vat: "VSK 148883",
  email: "nordiccardsngames@gmail.com",
  phone: "+354 765 0289",
  phoneHref: "tel:+3547650289",
  hours: "Mon–Fri, 12:00–18:00",
  hoursNote: "Reykjavík time (GMT)",
  facebook: "https://www.facebook.com/groups/1062771914720690",
  map: "https://www.openstreetmap.org/?mlat=64.1286&mlon=-21.891#map=17/64.1286/-21.891",
  coords: "64°08′ N, 21°52′ W",
} as const;
