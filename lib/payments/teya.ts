/**
 * Teya (SaltPay / Borgun hosted checkout) adapter.
 * No secrets live in the repo. When merchant credentials exist, `createTeyaPayment`
 * should redirect to the hosted page and this file is the only place that reads them.
 */
export type TeyaConfig = {
  configured: boolean;
  gatewayUrl: string;
  merchantId: string | null;
};

export function teyaConfig(): TeyaConfig {
  const merchantId = process.env.TEYA_MERCHANT_ID ?? null;
  const secret = process.env.TEYA_SECRET_KEY ?? null;
  return {
    configured: Boolean(merchantId && secret),
    gatewayUrl: process.env.TEYA_GATEWAY_URL ?? "https://gateway.borgun.is",
    merchantId,
  };
}

export async function createTeyaPayment(): Promise<never> {
  const config = teyaConfig();
  if (!config.configured) {
    throw new Error(
      "Teya is not configured. Set TEYA_MERCHANT_ID and TEYA_SECRET_KEY to switch PAYMENT_PROVIDER=teya.",
    );
  }
  throw new Error("Teya hosted checkout is stubbed. Point createTeyaPayment at the hosted gateway.");
}
