export type CardCheck =
  | { ok: true; last4: string; brand: string }
  | { ok: false; message: string };

export function luhnOk(digits: string): boolean {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = digits.charCodeAt(i) - 48;
    if (n < 0 || n > 9) return false;
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0 && digits.length >= 13;
}

export function cardBrand(digits: string): string {
  if (digits.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return "Mastercard";
  if (digits.startsWith("3")) return "Amex";
  return "Card";
}

/**
 * Demo gateway checks. 4242… succeeds. 4000…0002 declines.
 * Real PANs should never be entered — the payment page says so.
 */
export function checkCard(input: {
  number: string;
  expiry: string;
  cvc: string;
  name: string;
}): CardCheck {
  const digits = input.number.replace(/\s+/g, "");
  if (!input.name.trim()) return { ok: false, message: "Name on card is required." };
  if (!luhnOk(digits)) return { ok: false, message: "Check the card number." };
  if (digits === "4000000000000002") {
    return { ok: false, message: "The demo gateway declined this card." };
  }
  const expiry = input.expiry.trim();
  const match = expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!match) return { ok: false, message: "Use expiry as MM/YY." };
  const month = Number(match[1]);
  if (month < 1 || month > 12) return { ok: false, message: "That expiry month is not valid." };
  const cvc = input.cvc.trim();
  if (!/^\d{3,4}$/.test(cvc)) return { ok: false, message: "CVC should be 3 or 4 digits." };
  return { ok: true, last4: digits.slice(-4), brand: cardBrand(digits) };
}
