import { connection } from "next/server";
import { ReleaseTicker } from "@/components/release-ticker";
import { calendar } from "@/lib/catalog";

export async function LiveCalendar() {
  await connection();
  return <ReleaseTicker items={calendar(new Date())} />;
}
