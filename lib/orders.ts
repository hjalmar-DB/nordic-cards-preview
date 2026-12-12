export type OrderLine = {
  id: string;
  slug: string;
  title: string;
  qty: number;
  priceISK: number;
  image: string;
  alt: string;
};

export type Order = {
  id: string;
  createdAt: string;
  email: string;
  name: string;
  phone: string;
  note: string;
  fulfillment: "pickup" | "dropp";
  droppPointId: string | null;
  droppPointName: string | null;
  lines: OrderLine[];
  subtotalISK: number;
  shippingISK: number;
  totalISK: number;
  payment: {
    provider: "mock" | "teya";
    brand: string;
    last4: string;
    status: "authorized-demo";
  };
};

export type CheckoutDraft = {
  name: string;
  email: string;
  phone: string;
  note: string;
  fulfillment: "pickup" | "dropp";
  droppPointId: string | null;
};

export function newOrderId(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "NC-";
  for (let i = 0; i < 6; i += 1) {
    id += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return id;
}
