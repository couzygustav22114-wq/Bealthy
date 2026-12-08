"use client";

/**
 * Tiny typed localStorage store used in DEMO MODE (no Supabase configured).
 * Every key is namespaced with "bealthy:" so "Delete all my data" can wipe it.
 * Production: replace the store functions in this folder with Supabase queries (docs/INTEGRATIONS.md).
 */
import { useCallback, useSyncExternalStore } from "react";

const NS = "bealthy:";
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function emit() {
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e.key || e.key.startsWith(NS)) emit();
  });
}

export function readKey<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(NS + key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return (hit.value as T) ?? fallback;
  let value: T = fallback;
  if (raw != null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

export function writeKey<T>(key: string, value: T) {
  window.localStorage.setItem(NS + key, JSON.stringify(value));
  emit();
}

export function clearAll() {
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith(NS))
    .forEach((k) => window.localStorage.removeItem(k));
  cache.clear();
  emit();
}

export function exportAll(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith(NS))
    .forEach((k) => {
      try {
        out[k.slice(NS.length)] = JSON.parse(window.localStorage.getItem(k) ?? "null");
      } catch {
        /* ignore */
      }
    });
  return out;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** React hook: [value, setValue]. Server render always returns the fallback. */
export function useLocal<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void, boolean] {
  const value = useSyncExternalStore(
    subscribe,
    () => readKey(key, fallback),
    () => fallback,
  );
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      const prev = readKey(key, fallback);
      const next = typeof v === "function" ? (v as (p: T) => T)(prev) : v;
      writeKey(key, next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set, hydrated];
}
