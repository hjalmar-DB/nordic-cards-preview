import type { Metadata } from "next";
import { CartReview } from "@/components/purchase";

export const metadata: Metadata = { title: "Checkout", description: "Checkout, step 1 of 4. Cart review." };

export default function CheckoutPage() {
  return <CartReview />;
}
