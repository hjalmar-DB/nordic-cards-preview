"use client";

import { useSyncExternalStore } from "react";

const caches = new Map<string, { raw: string; value: unknown }>();

function subscribe(key: string, onChange: () => void) {
  const handler = (event: Event) => {
    if (event instanceof CustomEvent && event.detail !== key) return;
    onChange();
  };
  window.addEventListener("nc-local", handler);
  return () => window.removeEventListener("nc-local", handler);
}

function readCached<T>(key: string, revive: (raw: string | null) => T): T {
  const raw = window.localStorage.getItem(key) ?? "";
  const cached = caches.get(key);
  if (cached && cached.raw === raw) return cached.value as T;
  const value = revive(raw || null);
  caches.set(key, { raw, value });
  return value;
}

export function writeLocal(key: string, value: unknown) {
  const raw = JSON.stringify(value);
  window.localStorage.setItem(key, raw);
  caches.set(key, { raw, value });
  window.dispatchEvent(new CustomEvent("nc-local", { detail: key }));
}

export function useLocalJson<T>(key: string, fallback: T, revive: (raw: string | null) => T): T {
  return useSyncExternalStore(
    (onChange) => subscribe(key, onChange),
    () => readCached(key, revive),
    () => fallback,
  );
}
