import type { Metadata } from "next";
import { DetailsForm } from "@/components/purchase";

export const metadata: Metadata = { title: "Details", description: "Checkout details. Shop pickup or Dropp." };

export default function DetailsPage() {
  return <DetailsForm />;
}
