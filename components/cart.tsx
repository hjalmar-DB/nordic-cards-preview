"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import type { StockStatus } from "@/lib/stock";

export type CartInput = {
  id: string;
  slug: string;
  title: string;
  priceISK: number;
  image: string;
  alt: string;
  max: number;
  stock: StockStatus;
};

export type CartLine = CartInput & { qty: number };

type CartValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (item: CartInput, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  announce: string;
};

const STORAGE = "nc-cart";
const EMPTY: CartLine[] = [];
let cache: { raw: string; lines: CartLine[] } = { raw: "", lines: EMPTY };

function parseLines(raw: string): CartLine[] {
  if (!raw) return EMPTY;
  try {
    const parsed = JSON.parse(raw) as CartLine[];
    if (!Array.isArray(parsed)) return EMPTY;
    const lines = parsed.filter((line) => line && line.id && line.qty > 0);
    return lines.length ? lines : EMPTY;
  } catch {
    return EMPTY;
  }
}

function readCart(): CartLine[] {
  const raw = window.localStorage.getItem(STORAGE) ?? "";
  if (cache.raw === raw) return cache.lines;
  const lines = parseLines(raw);
  cache = { raw, lines };
  return lines;
}

function writeCart(lines: CartLine[]) {
  const raw = JSON.stringify(lines);
  window.localStorage.setItem(STORAGE, raw);
  cache = { raw, lines };
  window.dispatchEvent(new Event("nc-cart"));
}

function subscribe(onChange: () => void) {
  window.addEventListener("nc-cart", onChange);
  return () => window.removeEventListener("nc-cart", onChange);
}

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(subscribe, readCart, () => EMPTY);
  const [open, setOpen] = useState(false);
  const [announce, setAnnounce] = useState("");

  const value = useMemo<CartValue>(() => {
    const count = lines.reduce((sum, line) => sum + line.qty, 0);
    const subtotal = lines.reduce((sum, line) => sum + line.qty * line.priceISK, 0);
    return {
      lines,
      count,
      subtotal,
      open,
      setOpen,
      announce,
      add: (item, qty = 1) => {
        if (item.max < 1 || item.stock === "out_of_stock") return;
        const current = readCart();
        const existing = current.find((line) => line.id === item.id);
        const next = existing
          ? current.map((line) =>
              line.id === item.id ? { ...line, qty: Math.min(item.max, line.qty + qty) } : line,
            )
          : [...current, { ...item, qty: Math.min(qty, item.max) }];
        writeCart(next);
        setAnnounce(`${item.title} added to cart`);
        setOpen(true);
      },
      setQty: (id, qty) => {
        writeCart(
          readCart().flatMap((line) => {
            if (line.id !== id) return [line];
            if (qty <= 0) return [];
            return [{ ...line, qty: Math.min(line.max, qty) }];
          }),
        );
      },
      remove: (id) => writeCart(readCart().filter((line) => line.id !== id)),
      clear: () => writeCart([]),
    };
  }, [lines, open, announce]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </CartContext.Provider>
  );
}

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
