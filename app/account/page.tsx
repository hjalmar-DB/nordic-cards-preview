import type { Metadata } from "next";
import { AccountPanel } from "@/components/purchase";

export const metadata: Metadata = { title: "Account", description: "Orders and profile on this device." };

export default function AccountPage() {
  return <AccountPanel />;
}
