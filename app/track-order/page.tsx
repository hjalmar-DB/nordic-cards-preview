import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackForm } from "@/components/purchase";

export const metadata: Metadata = { title: "Track order", description: "Look up an order by number and email." };

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="wrap page"><div className="skeleton" /></div>}>
      <TrackForm />
    </Suspense>
  );
}
