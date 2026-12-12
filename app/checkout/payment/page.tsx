import type { Metadata } from "next";
import { PaymentForm } from "@/components/purchase";

export const metadata: Metadata = { title: "Payment", description: "Demo card payment. Teya plugs in here later." };

export default function PaymentPage() {
  return <PaymentForm />;
}
