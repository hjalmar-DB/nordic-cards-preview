import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmedView } from "@/components/purchase";

export const metadata: Metadata = { title: "Confirmed", description: "Order confirmation." };

export default function ConfirmedPage() {
  return (
    <Suspense fallback={<div className="wrap page"><div className="skeleton" /></div>}>
      <ConfirmedView />
    </Suspense>
  );
}
