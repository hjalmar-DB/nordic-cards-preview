import type { Metadata } from "next";
import { CartReview } from "@/components/purchase";

export const metadata: Metadata = { title: "Cart", description: "Review your Nordic Cards & Games cart." };

export default function CartPage() {
  return <CartReview />;
}
