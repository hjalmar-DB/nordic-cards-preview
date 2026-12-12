"use server";

import { getProductById } from "@/lib/catalog";
import { DROPP_ISK, droppPoint, SHOP_PICKUP_ISK } from "@/lib/dropp";
import { newOrderId, type Order } from "@/lib/orders";
import { checkCard } from "@/lib/payments/card";
import { createTeyaPayment } from "@/lib/payments/teya";

export type PlaceOrderInput = {
  lines: { id: string; qty: number }[];
  name: string;
  email: string;
  phone: string;
  note: string;
  fulfillment: "pickup" | "dropp";
  droppPointId: string | null;
  card: { number: string; expiry: string; cvc: string; name: string };
};

export type PlaceOrderResult =
  | { ok: true; order: Order }
  | { ok: false; message: string };

function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  if (process.env.PAYMENT_PROVIDER === "teya") {
    try {
      await createTeyaPayment();
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : "Teya is unavailable.",
      };
    }
  }

  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  if (!name || !email || !phone) return { ok: false, message: "Name, email and phone are required." };
  if (!validEmail(email)) return { ok: false, message: "That email doesn’t look right." };
  if (phone.replace(/\D/g, "").length < 7) return { ok: false, message: "Enter a phone number we can reach." };
  if (!input.lines.length) return { ok: false, message: "The cart is empty." };

  let droppPointName: string | null = null;
  let shippingISK = SHOP_PICKUP_ISK;
  if (input.fulfillment === "dropp") {
    const point = input.droppPointId ? droppPoint(input.droppPointId) : undefined;
    if (!point) return { ok: false, message: "Choose a Dropp point to continue." };
    droppPointName = `${point.name}, ${point.area}`;
    shippingISK = DROPP_ISK;
  } else if (input.fulfillment !== "pickup") {
    return { ok: false, message: "Choose pickup or Dropp." };
  }

  const card = checkCard(input.card);
  if (!card.ok) return { ok: false, message: card.message };

  const lines = [];
  for (const line of input.lines) {
    const product = getProductById(line.id);
    if (!product) return { ok: false, message: "A product in the cart is no longer listed." };
    if (product.stock === "out_of_stock" || product.purchaseMax < 1) {
      return { ok: false, message: `${product.title} is sold out.` };
    }
    const qty = Math.min(product.purchaseMax, Math.max(1, Math.floor(line.qty) || 1));
    lines.push({
      id: product.id,
      slug: product.slug,
      title: product.title,
      qty,
      priceISK: product.priceISK,
      image: product.images[0]?.url ?? "",
      alt: product.images[0]?.alt ?? product.title,
    });
  }

  const subtotalISK = lines.reduce((sum, line) => sum + line.priceISK * line.qty, 0);
  const order: Order = {
    id: newOrderId(),
    createdAt: new Date().toISOString(),
    email,
    name,
    phone,
    note: input.note.trim(),
    fulfillment: input.fulfillment,
    droppPointId: input.fulfillment === "dropp" ? input.droppPointId : null,
    droppPointName,
    lines,
    subtotalISK,
    shippingISK,
    totalISK: subtotalISK + shippingISK,
    payment: {
      provider: "mock",
      brand: card.brand,
      last4: card.last4,
      status: "authorized-demo",
    },
  };

  return { ok: true, order };
}
